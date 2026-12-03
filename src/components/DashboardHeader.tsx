import { Plus, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import GlobalSearchDropdown from "@/components/GlobalSearchDropdown";
import { LinkWithSubcategories } from "@/types/link";
import BrandLogo from "@/components/BrandLogo";
interface DashboardHeaderProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onAddLink: () => void;
  onToggleSidebar?: () => void;
  showMenuButton?: boolean;
  links?: LinkWithSubcategories[];
  onSelectSearchResult?: (link: LinkWithSubcategories) => void;
}
const DashboardHeader = ({
  searchTerm,
  onSearchChange,
  onAddLink,
  onToggleSidebar,
  showMenuButton = false,
  links = [],
  onSelectSearchResult
}: DashboardHeaderProps) => {
  const handleSelectResult = (link: LinkWithSubcategories) => {
    if (onSelectSearchResult) {
      onSelectSearchResult(link);
    }
  };
  return <header className="bg-background/80 backdrop-blur-2xl border-b border-border/60 sticky top-0 z-40">
      {/* Main row */}
      <div className="h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Logo */}
        <div className="flex items-center gap-2.5">
          {showMenuButton && <Button variant="ghost" size="icon" onClick={onToggleSidebar} className="lg:hidden h-9 w-9 rounded-full hover:bg-sheet-input">
              <Menu className="h-5 w-5" />
            </Button>}
          <h1 className="flex items-center">
            <BrandLogo className="h-10 w-32 sm:h-11 sm:w-40" />
          </h1>
        </div>

        {/* Center: Global Search Bar - Hidden on mobile */}
        <div className="hidden sm:flex flex-1 max-w-lg mx-4">
          <GlobalSearchDropdown links={links} searchTerm={searchTerm} onSearchChange={onSearchChange} onSelectResult={handleSelectResult} />
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5">
          <Button onClick={onAddLink} size="sm" className="h-9 gap-1.5 rounded-full px-3.5 sm:px-4 bg-brand hover:bg-brand/90 text-brand-foreground shadow-sm font-medium transition-all">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Link</span>
          </Button>
          <ThemeToggle />
        </div>
      </div>

      {/* Mobile search row */}
      <div className="sm:hidden px-4 pb-3 pt-0.5">
        <GlobalSearchDropdown links={links} searchTerm={searchTerm} onSearchChange={onSearchChange} onSelectResult={handleSelectResult} />
      </div>
    </header>;
};
export default DashboardHeader;