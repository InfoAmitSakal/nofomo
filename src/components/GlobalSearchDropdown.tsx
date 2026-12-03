import { useState, useEffect, useRef } from "react";
import { Search, Folder, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { LinkWithSubcategories } from "@/types/link";
import { cn } from "@/lib/utils";

interface GlobalSearchDropdownProps {
  links: LinkWithSubcategories[];
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onSelectResult: (link: LinkWithSubcategories) => void;
}

const GlobalSearchDropdown = ({
  links,
  searchTerm,
  onSearchChange,
  onSelectResult,
}: GlobalSearchDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter all links regardless of category
  const searchResults = searchTerm.trim()
    ? links.filter((link) => {
        const term = searchTerm.toLowerCase();
        return (
          link.title.toLowerCase().includes(term) ||
          (link.description && link.description.toLowerCase().includes(term)) ||
          link.main_category.toLowerCase().includes(term) ||
          link.subcategories.some((sub) => sub.toLowerCase().includes(term))
        );
      })
    : [];

  // Limit results for performance
  const displayedResults = searchResults.slice(0, 10);

  useEffect(() => {
    if (searchTerm.trim() && displayedResults.length > 0) {
      setIsOpen(true);
      setHighlightedIndex(0);
    } else {
      setIsOpen(false);
    }
  }, [searchTerm, displayedResults.length]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < displayedResults.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case "Enter":
        e.preventDefault();
        if (displayedResults[highlightedIndex]) {
          handleSelect(displayedResults[highlightedIndex]);
        }
        break;
      case "Escape":
        setIsOpen(false);
        inputRef.current?.blur();
        break;
    }
  };

  const handleSelect = (link: LinkWithSubcategories) => {
    onSelectResult(link);
    setIsOpen(false);
    onSearchChange("");
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/80" />
        <Input
          ref={inputRef}
          type="search"
          placeholder="Search all links..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (searchTerm.trim() && displayedResults.length > 0) {
              setIsOpen(true);
            }
          }}
          className="h-9 pl-10 pr-4 rounded-full bg-sheet-input/90 border border-transparent text-[14px] placeholder:text-muted-foreground/75 focus-visible:bg-card focus-visible:border-border/80 focus-visible:ring-2 focus-visible:ring-brand/25 focus-visible:ring-offset-0 transition-all"
        />
      </div>

      {/* Dropdown Results */}
      {isOpen && displayedResults.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-popover/95 backdrop-blur-2xl border border-border/60 rounded-2xl shadow-2xl z-50 max-h-[400px] overflow-y-auto">
            <div className="p-1.5 space-y-0.5">
              {displayedResults.map((link, index) => (
                <button
                  key={link.id}
                  onClick={() => handleSelect(link)}
                  className={cn(
                    "w-full flex items-start gap-3 p-2.5 rounded-xl text-left transition-colors",
                    index === highlightedIndex
                      ? "bg-sheet-input text-foreground"
                      : "hover:bg-sheet-input/60"
                  )}
                >
                  {/* Link Image or Icon */}
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-sheet-input border border-border/40 flex items-center justify-center overflow-hidden">
                    {link.image_url ? (
                      <img
                        src={link.image_url}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          e.currentTarget.nextElementSibling?.classList.remove("hidden");
                        }}
                      />
                    ) : null}
                    <ExternalLink
                      className={cn(
                        "h-4 w-4 text-muted-foreground",
                        link.image_url && "hidden"
                      )}
                    />
                  </div>

                  {/* Link Details */}
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-medium text-foreground truncate">
                      {link.title}
                    </div>
                    {link.description && (
                      <div className="text-[12px] text-muted-foreground truncate mt-0.5">
                        {link.description}
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 mt-1">
                      <Folder className="h-3 w-3 text-brand-accent" />
                      <span className="text-[11px] text-brand-accent font-medium">
                        {link.main_category}
                      </span>
                      {link.subcategories.length > 0 && (
                        <span className="text-[11px] text-muted-foreground">
                          · {link.subcategories.slice(0, 2).join(", ")}
                          {link.subcategories.length > 2 && ` +${link.subcategories.length - 2}`}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {searchResults.length > 10 && (
              <div className="px-4 py-2 text-[12px] text-muted-foreground text-center border-t border-border/50">
                Showing 10 of {searchResults.length} results
              </div>
            )}
          
        </div>
      )}
    </div>
  );
};

export default GlobalSearchDropdown;
