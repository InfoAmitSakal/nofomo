
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Menu } from "lucide-react";

interface CategoryReorderMenuProps {
  categories: string[];
  onReorder: (newOrder: string[]) => void;
}

const CategoryReorderMenu = ({ categories, onReorder }: CategoryReorderMenuProps) => {
  const [open, setOpen] = useState(false);
  const [reorderList, setReorderList] = useState<string[]>(categories);

  // If categories change, sync local state
  if (
    categories.length !== reorderList.length ||
    categories.some((c, i) => reorderList[i] !== c)
  ) {
    setReorderList(categories);
  }

  const moveUp = (idx: number) => {
    if (idx === 0) return;
    const next = [...reorderList];
    [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
    setReorderList(next);
  };

  const moveDown = (idx: number) => {
    if (idx === reorderList.length - 1) return;
    const next = [...reorderList];
    [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
    setReorderList(next);
  };

  const handleSave = () => {
    setOpen(false);
    onReorder(reorderList);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-1">
          <Menu className="h-4 w-4" />
          Reorder Categories
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64">
        <div className="text-sm font-semibold mb-2">Reorder categories</div>
        <div className="max-h-60 overflow-y-auto flex flex-col gap-1 mb-2">
          {reorderList.map((cat, idx) => (
            <div key={cat} className="flex items-center justify-between py-0.5 px-2 rounded bg-muted text-sm">
              <span className="truncate">{cat}</span>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => moveUp(idx)}
                  disabled={idx === 0}
                >
                  <span className="sr-only">Up</span>
                  <svg className="w-3 h-3" viewBox="0 0 16 16" fill="none"><path d="M4 10l4-4 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => moveDown(idx)}
                  disabled={idx === reorderList.length - 1}
                >
                  <span className="sr-only">Down</span>
                  <svg className="w-3 h-3" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </Button>
              </div>
            </div>
          ))}
        </div>
        <Button
          variant="default"
          onClick={handleSave}
          className="w-full"
          size="sm"
        >
          Save Order
        </Button>
      </PopoverContent>
    </Popover>
  );
};

export default CategoryReorderMenu;
