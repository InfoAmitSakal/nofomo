
import { ArrowUp, ArrowDown } from "lucide-react";
import { LinkWithSubcategories } from "@/types/link";
import LinkCard from "./LinkCard";
import LinkRow from "./LinkRow";
import { Button } from "@/components/ui/button";
import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";

interface CategorySectionProps {
  category: string;
  links: LinkWithSubcategories[];
  index: number;
  totalCategories: number;
  onEditLink: (link: LinkWithSubcategories) => void;
  onDeleteLink: (id: string) => void;
  view: "grid" | "list";
  onReorderLinks: (category: string, newOrder: LinkWithSubcategories[]) => void;
}

const CategorySection = ({
  category,
  links,
  index,
  totalCategories,
  onEditLink,
  onDeleteLink,
  view,
  onReorderLinks
}: CategorySectionProps) => {
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    
    const newLinks = Array.from(links);
    const [reorderedItem] = newLinks.splice(result.source.index, 1);
    newLinks.splice(result.destination.index, 0, reorderedItem);
    
    onReorderLinks(category, newLinks);
  };
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-foreground">{category}</h2>
      </div>
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId={`category-${category}`} direction={view === "grid" ? "horizontal" : "vertical"}>
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={view === "grid" 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" 
                : "space-y-3"
              }
            >
              {links.map((link, index) => (
                <Draggable key={link.id} draggableId={link.id} index={index}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className={snapshot.isDragging ? "z-50" : ""}
                    >
                      {view === "grid" ? (
                        <LinkCard
                          link={link}
                          onEdit={onEditLink}
                          onDelete={onDeleteLink}
                        />
                      ) : (
                        <LinkRow
                          link={link}
                          onEdit={onEditLink}
                          onDelete={onDeleteLink}
                        />
                      )}
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
};

export default CategorySection;
