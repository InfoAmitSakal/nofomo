import { useState, useMemo } from "react";
import { ChevronDown, ChevronRight, Layers, KeyRound, ArrowUpDown, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { LinkWithSubcategories } from "@/types/link";
import BrandLogo from "@/components/BrandLogo";

interface DashboardSidebarProps {
  links: LinkWithSubcategories[];
  selectedCategory: string;
  selectedSubcategory: string;
  onCategoryChange: (category: string) => void;
  onSubcategoryChange: (subcategory: string) => void;
  onOpenReorderModal: () => void;
  onSignOut: () => void;
  onOpenAgentAccess?: () => void;
  isCollapsed?: boolean;
}

interface CategoryWithSubs {
  name: string;
  subcategories: string[];
  count: number;
}

const DashboardSidebar = ({
  links,
  selectedCategory,
  selectedSubcategory,
  onCategoryChange,
  onSubcategoryChange,
  onOpenReorderModal,
  onSignOut,
  onOpenAgentAccess,
  isCollapsed = false,
}: DashboardSidebarProps) => {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  // Build category structure with subcategories
  const categoriesWithSubs = useMemo<CategoryWithSubs[]>(() => {
    const categoryMap = new Map<string, { subcategories: Set<string>; count: number }>();
    
    links.forEach((link) => {
      if (!categoryMap.has(link.main_category)) {
        categoryMap.set(link.main_category, { subcategories: new Set(), count: 0 });
      }
      const cat = categoryMap.get(link.main_category);
      if (!cat) return;
      cat.count++;
      link.subcategories.forEach((sub) => cat.subcategories.add(sub));
    });

    return Array.from(categoryMap.entries()).map(([name, data]) => ({
      name,
      subcategories: Array.from(data.subcategories).sort(),
      count: data.count,
    }));
  }, [links]);

  const totalLinks = links.length;

  const toggleCategory = (categoryName: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(categoryName)) {
        next.delete(categoryName);
      } else {
        next.add(categoryName);
      }
      return next;
    });
  };

  const handleCategoryClick = (categoryName: string) => {
    onCategoryChange(categoryName);
    onSubcategoryChange("all");
  };

  const handleSubcategoryClick = (subcategory: string) => {
    onSubcategoryChange(subcategory);
  };

  if (isCollapsed) {
    return (
      <aside className="w-16 bg-sidebar/90 backdrop-blur-2xl border-r border-sidebar-border/70 flex flex-col h-full">
        <div className="p-4 flex justify-center">
          <BrandLogo icon className="h-8 w-8" />
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-64 bg-sidebar/90 backdrop-blur-2xl border-r border-sidebar-border/70 flex flex-col h-full">
      {/* Navigation Header */}
      <div className="px-4 pt-4 pb-2">
        <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.06em] px-2">
          Categories
        </h2>
      </div>

      {/* Scrollable Navigation */}
      <ScrollArea className="flex-1">
        <nav className="px-2.5 pb-3 space-y-0.5">
          {/* All Categories */}
          <button
            onClick={() => handleCategoryClick("all")}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 rounded-xl text-[14px] font-medium transition-all",
              selectedCategory === "all"
                ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                : "text-sidebar-foreground hover:bg-sheet-input/70"
            )}
          >
            <span className="flex items-center gap-2.5">
              <Layers className="h-4 w-4" />
              All Categories
            </span>
            <span className={cn(
              "text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums",
              selectedCategory === "all"
                ? "bg-brand-accent text-brand-foreground"
                : "bg-sheet-input text-muted-foreground"
            )}>
              {totalLinks}
            </span>
          </button>

          {/* Category List with Subcategories */}
          {categoriesWithSubs.map((category) => (
            <div key={category.name}>
              <Collapsible
                open={expandedCategories.has(category.name)}
                onOpenChange={() => toggleCategory(category.name)}
              >
                <div className="flex items-center gap-0.5">
                  <button
                    onClick={() => handleCategoryClick(category.name)}
                    className={cn(
                      "flex-1 min-w-0 flex items-center justify-between px-3 py-2 rounded-xl text-[14px] font-medium transition-all",
                      selectedCategory === category.name && selectedSubcategory === "all"
                        ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                        : "text-sidebar-foreground hover:bg-sheet-input/70"
                    )}
                  >
                    <span className="truncate pr-2">{category.name}</span>
                    <span className={cn(
                      "text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums shrink-0",
                      selectedCategory === category.name && selectedSubcategory === "all"
                        ? "bg-brand-accent text-brand-foreground"
                        : "bg-sheet-input text-muted-foreground"
                    )}>
                      {category.count}
                    </span>
                  </button>
                  {category.subcategories.length > 0 ? (
                    <CollapsibleTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 rounded-full text-muted-foreground hover:text-foreground hover:bg-sheet-input/80 flex-shrink-0"
                      >
                        {expandedCategories.has(category.name) ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                      </Button>
                    </CollapsibleTrigger>
                  ) : (
                    <div className="h-7 w-7 flex-shrink-0" />
                  )}
                </div>
                <CollapsibleContent>
                  <div className="ml-4 mt-0.5 mb-1 space-y-0.5 border-l border-sidebar-border/80 pl-2.5">
                    {category.subcategories.map((sub) => (
                      <button
                        key={sub}
                        onClick={() => {
                          onCategoryChange(category.name);
                          handleSubcategoryClick(sub);
                        }}
                        className={cn(
                          "w-full text-left px-3 py-1.5 rounded-lg text-[13px] transition-colors truncate",
                          selectedCategory === category.name && selectedSubcategory === sub
                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                            : "text-muted-foreground hover:bg-sheet-input/70 hover:text-foreground"
                        )}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </div>
          ))}
        </nav>
      </ScrollArea>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-sidebar-border/70 space-y-1">
        {onOpenAgentAccess && <Button variant="ghost" size="sm" onClick={onOpenAgentAccess} className="w-full justify-start rounded-xl h-9 text-[13px] font-medium text-sidebar-foreground hover:bg-sheet-input/80">
          <KeyRound className="h-4 w-4 mr-2.5 text-muted-foreground" />
          Agent Access
        </Button>}
        <Button
          variant="ghost"
          size="sm"
          onClick={onOpenReorderModal}
          className="w-full justify-start rounded-xl h-9 text-[13px] font-medium text-sidebar-foreground hover:bg-sheet-input/80"
        >
          <ArrowUpDown className="h-4 w-4 mr-2.5 text-muted-foreground" />
          Reorder Categories
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onSignOut}
          className="w-full justify-start rounded-xl h-9 text-[13px] font-medium text-sidebar-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4 mr-2.5 text-muted-foreground" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
};

export default DashboardSidebar;
