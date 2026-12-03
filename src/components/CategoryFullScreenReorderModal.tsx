
import React, { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";
import FullScreenModal from "./FullScreenModal";
import { Button } from "@/components/ui/button";

interface CategoryFullScreenReorderModalProps {
  isOpen: boolean;
  categories: string[];
  onClose: () => void;
  onSaveOrder: (newOrder: string[]) => void;
}

/**
 * Full screen modal with drag-and-drop category reordering.
 */
const CategoryFullScreenReorderModal: React.FC<CategoryFullScreenReorderModalProps> = ({
  isOpen,
  categories,
  onClose,
  onSaveOrder,
}) => {
  const [categoryOrder, setCategoryOrder] = useState<string[]>(categories);

  // Sync categoryOrder state with prop on open/categories change
  useEffect(() => {
    if (isOpen) setCategoryOrder(categories);
  }, [isOpen, categories]);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const newOrder = [...categoryOrder];
    const [removed] = newOrder.splice(result.source.index, 1);
    newOrder.splice(result.destination.index, 0, removed);
    setCategoryOrder(newOrder);
  };

  const handleSave = () => {
    onSaveOrder(categoryOrder);
    onClose();
  };

  return (
    <FullScreenModal isOpen={isOpen} onClose={onClose} title="Reorder Categories">
      <div className="flex flex-col">
        <p className="text-[12px] text-muted-foreground px-2 mb-3">
          Drag categories to change their order in your sidebar.
        </p>
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="categoryList">
            {(provided) => (
              <ul
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="space-y-2"
              >
                {categoryOrder.map((cat, idx) => (
                  <Draggable key={cat} draggableId={cat} index={idx}>
                    {(prov, snapshot) => (
                      <li
                        ref={prov.innerRef}
                        {...prov.draggableProps}
                        {...prov.dragHandleProps}
                        className={`flex items-center justify-between border border-border/55 px-4 py-3 rounded-2xl bg-sheet-group transition-all duration-150 ${
                          snapshot.isDragging
                            ? "ring-2 ring-brand/40 shadow-xl scale-[1.01]"
                            : "shadow-sm hover:border-border"
                        }`}
                      >
                        <span className="text-[14px] font-medium text-foreground">{cat}</span>
                        <span className="text-muted-foreground cursor-move">
                          <svg width="20" height="20" fill="none"><rect width="20" height="20" fill="none"/><path d="M7.75 8.5a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm6 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM7.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm6 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" fill="currentColor"/></svg>
                        </span>
                      </li>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </ul>
            )}
          </Droppable>
        </DragDropContext>
        <div className="mt-6 pt-4 border-t border-border/50 flex justify-end gap-2.5">
          <Button variant="ghost" onClick={onClose} className="rounded-full bg-sheet-input hover:bg-muted text-foreground px-5 h-10 text-[14px] font-medium">
            Cancel
          </Button>
          <Button onClick={handleSave} className="rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-6 h-10 text-[14px] font-medium shadow-sm">
            Save Order
          </Button>
        </div>
      </div>
    </FullScreenModal>
  );
};

export default CategoryFullScreenReorderModal;
