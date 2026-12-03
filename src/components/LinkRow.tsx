
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, ExternalLink, Tag, Calendar } from "lucide-react";
import { LinkWithSubcategories } from "@/types/link";

interface LinkRowProps {
  link: LinkWithSubcategories;
  onEdit: (link: LinkWithSubcategories) => void;
  onDelete: (id: string) => void;
}

const LinkRow = ({ link, onEdit, onDelete }: LinkRowProps) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getCategoryColor = (category: string) => {
    const colors = {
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
    
    if (!colors[category as keyof typeof colors]) {
      let hash = 0;
      for (let i = 0; i < category.length; i++) {
        hash = category.charCodeAt(i) + ((hash << 5) - hash);
      }
      const hue = Math.abs(hash) % 360;
      return `hsl(${hue}, 70%, 50%)`;
    }
    
    return colors[category as keyof typeof colors];
  };

  const getColorWithOpacity = (color: string, opacity: number) => {
    if (color.startsWith('#')) {
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    }
    
    if (color.startsWith('hsl')) {
      const values = color.match(/\d+/g);
      if (values && values.length >= 3) {
        return `hsla(${values[0]}, ${values[1]}%, ${values[2]}%, ${opacity})`;
      }
    }
    
    return color;
  };

  const mainCategoryColor = getCategoryColor(link.main_category);

  return (
    <div className="group hover:shadow-lg transition-all duration-200 bg-card border border-border hover:border-primary/20 rounded-lg p-4 flex items-center gap-4">
      {/* Image preview */}
      {link.image_url && (
        <div className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden">
          <img 
            src={link.image_url} 
            alt={link.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            style={{ imageRendering: 'auto' }}
            onError={(e) => {
              e.currentTarget.parentElement!.style.display = 'none';
            }}
          />
        </div>
      )}
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-foreground truncate">
              {link.title}
            </h3>
            <a 
              href={link.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:text-primary/80 transition-colors text-sm flex items-center gap-1 truncate"
            >
              <ExternalLink className="h-3 w-3" />
              {link.url}
            </a>
          </div>
        </div>
        
        {link.description && (
          <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
            {link.description}
          </p>
        )}
        
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-1">
            <Badge 
              variant="default" 
              className="text-xs text-white border-0"
              style={{ backgroundColor: mainCategoryColor }}
            >
              <Tag className="h-3 w-3 mr-1" />
              {link.main_category}
            </Badge>
            {link.subcategories.map((subcategory) => (
              <Badge 
                key={subcategory}
                variant="secondary" 
                className="text-xs text-white border-0"
                style={{ backgroundColor: getColorWithOpacity(mainCategoryColor, 0.8) }}
              >
                {subcategory}
              </Badge>
            ))}
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center text-xs text-muted-foreground">
              <Calendar className="h-3 w-3 mr-1" />
              {formatDate(link.created_at)}
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onEdit(link)}
              className="p-2"
            >
              <Pencil className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LinkRow;
