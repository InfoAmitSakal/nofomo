
import React from "react";
import { X } from "lucide-react";

interface FullScreenModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

const FullScreenModal: React.FC<FullScreenModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-foreground/30 dark:bg-background/70 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4 animate-fade-in">
      <div className="apple-sheet-font relative bg-sheet-surface border border-border/60 rounded-t-[26px] sm:rounded-[24px] shadow-2xl w-full max-h-[90dvh] sm:w-[540px] sm:max-h-[85vh] overflow-hidden flex flex-col">
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center bg-sheet-group/80 backdrop-blur-xl">
          <div className="h-1 w-9 rounded-full bg-muted-foreground/30" />
        </div>
        <div className="shrink-0 relative flex items-center justify-center px-5 py-3.5 bg-sheet-group/80 backdrop-blur-xl border-b border-border/50">
          <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-foreground">{title}</h2>
          <button
            onClick={onClose}
            className="absolute right-4 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-sheet-input hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export default FullScreenModal;
