import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Calendar } from "lucide-react";
import { LinkWithSubcategories } from "@/types/link";

interface LinkCardProps {
  link: LinkWithSubcategories;
  onEdit: (link: LinkWithSubcategories) => void;
  onDelete: (id: string) => void;
}

const LinkCard = ({ link, onEdit, onDelete }: LinkCardProps) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Design': '#3B82F6',
      'Development': '#10B981',
      'Resources': '#F59E0B',
      'Tools': '#8B5CF6',
      'Inspiration': '#EF4444',
      'Learning': '#06B6D4',
      'UI/UX': '#EC4899',
      'Frontend': '#84CC16',
      'Backend': '#F97316',
      'Marketing': '#6366F1',
    };
    
    if (!colors[category]) {
      let hash = 0;
      for (let i = 0; i < category.length; i++) {
        hash = category.charCodeAt(i) + ((hash << 5) - hash);
      }
      const hue = Math.abs(hash) % 360;
      return `hsl(${hue}, 70%, 50%)`;
    }
    
    return colors[category];
  };

  const getFaviconUrl = (url: string) => {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?sz=128&domain=${domain}`;
    } catch {
      return null;
    }
  };

  const getHostname = (url: string) => {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't navigate if clicking on the edit button
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    window.open(link.url, '_blank', 'noopener,noreferrer');
  };

  const mainCategoryColor = getCategoryColor(link.main_category);
  const faviconUrl = getFaviconUrl(link.url);

  return (
    <div 
      onClick={handleCardClick}
      className="group cursor-pointer bg-card border border-border/60 rounded-[20px] p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_-12px_rgba(0,0,0,0.14)] hover:-translate-y-[1px] hover:border-border transition-all duration-200 flex items-start gap-3.5 h-full"
    >
      {/* Favicon */}
      <div className="flex-shrink-0 w-12 h-12 rounded-[14px] overflow-hidden bg-sheet-input border border-border/40 flex items-center justify-center">
        {faviconUrl ? (
          <img 
            src={faviconUrl} 
            alt={`${link.title} favicon`}
            className="w-8 h-8 object-contain"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement!.innerHTML = `<span class="text-lg font-semibold text-muted-foreground">${link.title.charAt(0).toUpperCase()}</span>`;
            }}
          />
        ) : (
          <span className="text-lg font-semibold text-muted-foreground">
            {link.title.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
      
      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
        <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground line-clamp-1">
              {link.title}
            </h3>
            <p className="text-[12px] text-muted-foreground line-clamp-1 mt-0.5">
              {getHostname(link.url)}
            </p>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(link);
            }}
            aria-label="Edit link"
            className="h-7 w-7 rounded-full bg-sheet-input/90 hover:bg-muted text-muted-foreground hover:text-foreground opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-all flex-shrink-0"
          >
            <Pencil className="h-3 w-3" />
          </Button>
        </div>
        
        {link.description && (
          <p className="text-muted-foreground text-[13px] leading-snug mt-1.5 line-clamp-2">
            {link.description}
          </p>
        )}
        </div>
        
        {/* Tags and Date */}
        <div className="flex items-center justify-between mt-3 gap-2">
          <div className="flex flex-wrap gap-1 flex-1 min-w-0">
            <Badge 
              className="rounded-full text-[10px] font-medium px-2 py-0.5 border-0"
              style={{ backgroundColor: mainCategoryColor, color: 'white' }}
            >
              {link.main_category}
            </Badge>
            {link.subcategories.slice(0, 1).map((subcategory) => (
              <Badge 
                key={subcategory}
                variant="secondary" 
                className="rounded-full text-[10px] font-medium px-2 py-0.5 bg-sheet-input text-foreground/80 border-0"
              >
                {subcategory}
              </Badge>
            ))}
            {link.subcategories.length > 1 && (
              <Badge variant="outline" className="rounded-full text-[10px] px-2 py-0.5 border-border/70 text-muted-foreground">
                +{link.subcategories.length - 1}
              </Badge>
            )}
          </div>
          
          <div className="flex items-center text-[11px] text-muted-foreground/80 flex-shrink-0 tabular-nums">
            <Calendar className="h-2.5 w-2.5 mr-1" />
            {formatDate(link.created_at)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LinkCard;
