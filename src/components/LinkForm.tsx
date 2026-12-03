
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { Link, LinkWithSubcategories } from "@/types/link";
import { Trash2, Globe, X, Plus, Loader2 } from "lucide-react";
import { useMicrolink } from "@/hooks/useMicrolink";
import FallbackImage from "./FallbackImage";
import { useAuth } from "@/contexts/AuthContext";

const DRAFT_STORAGE_KEY = "nofomo_add_link_draft";

interface LinkDraft {
  isOpen: boolean;
  formData: { url: string; title: string; description: string; main_category: string; image_url: string };
  subcategories: string[];
  newSubcategory: string;
}

const EMPTY_FORM = { url: "", title: "", description: "", main_category: "", image_url: "" };

const readDraft = (): LinkDraft | null => {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LinkDraft>;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      isOpen: Boolean(parsed.isOpen),
      formData: { ...EMPTY_FORM, ...(parsed.formData || {}) },
      subcategories: Array.isArray(parsed.subcategories) ? parsed.subcategories : [],
      newSubcategory: typeof parsed.newSubcategory === "string" ? parsed.newSubcategory : "",
    };
  } catch {
    return null;
  }
};

export const hasOpenLinkFormDraft = () => Boolean(readDraft()?.isOpen);

export const clearLinkFormDraft = () => {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
};

interface LinkFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (linkData: Omit<Link, "id" | "created_at" | "display_order">, subcategories: string[]) => void;
  onDelete?: (id: string) => void;
  editingLink?: LinkWithSubcategories | null;
  existingCategories?: string[];
  existingSubcategories?: string[];
}

const validateUrl = (url: string) => {
  try {
    const urlObj = new URL(url.trim());
    return urlObj.protocol === "http:" || urlObj.protocol === "https:";
  } catch {
    return false;
  }
};

const getFaviconUrl = (url: string) => {
  try {
    const urlObj = new URL(url.trim());
    if (urlObj.protocol !== "http:" && urlObj.protocol !== "https:") return null;
    return `https://www.google.com/s2/favicons?sz=128&domain=${urlObj.hostname}`;
  } catch {
    return null;
  }
};

const LinkForm = ({ isOpen, onClose, onSubmit, onDelete, editingLink, existingCategories = [], existingSubcategories = [] }: LinkFormProps) => {
  const { user } = useAuth();
  const initialDraft = !editingLink && isOpen ? readDraft() : null;
  const [formData, setFormData] = useState(() => initialDraft?.formData ?? EMPTY_FORM);
  const [subcategories, setSubcategories] = useState<string[]>(() => initialDraft?.subcategories ?? []);
  const [newSubcategory, setNewSubcategory] = useState(() => initialDraft?.newSubcategory ?? "");
  const [isAutoFetching, setIsAutoFetching] = useState(false);
  const [faviconFailed, setFaviconFailed] = useState(false);
  const isHydratedRef = useRef(false);
  const { fetchMicrolinkData, isLoading: isMicrolinkLoading } = useMicrolink();

  useEffect(() => {
    if (!isOpen) {
      isHydratedRef.current = false;
      return;
    }
    if (editingLink) {
      setFormData({
        url: editingLink.url,
        title: editingLink.title,
        description: editingLink.description || "",
        main_category: editingLink.main_category,
        image_url: editingLink.image_url || "",
      });
      setSubcategories(editingLink.subcategories || []);
      setNewSubcategory("");
    } else {
      const draft = readDraft();
      if (draft) {
        setFormData(draft.formData);
        setSubcategories(draft.subcategories);
        setNewSubcategory(draft.newSubcategory);
      } else {
        setFormData(EMPTY_FORM);
        setSubcategories([]);
        setNewSubcategory("");
      }
    }
    setIsAutoFetching(false);
    setFaviconFailed(false);
    isHydratedRef.current = true;
  }, [editingLink, isOpen]);

  useEffect(() => {
    if (!isOpen || editingLink || !isHydratedRef.current) return;
    try {
      const draft: LinkDraft = { isOpen: true, formData, subcategories, newSubcategory };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [isOpen, editingLink, formData, subcategories, newSubcategory]);

  const handleClose = () => {
    if (!editingLink) {
      clearLinkFormDraft();
      setFormData(EMPTY_FORM);
      setSubcategories([]);
      setNewSubcategory("");
    }
    onClose();
  };

  const handleUrlChange = async (url: string) => {
    setFormData((prev) => ({ ...prev, url }));
    setFaviconFailed(false);

    if (validateUrl(url) && !editingLink && !isAutoFetching) {
      setIsAutoFetching(true);
      try {
        const metadata = await fetchMicrolinkData(url.trim());
        if (metadata) {
          setFormData((prev) => ({
            ...prev,
            title: prev.title || metadata.title,
            description: prev.description || metadata.description,
            image_url: prev.image_url || metadata.image || "",
          }));
        }
      } catch (error) {
        console.log("Failed to auto-fetch metadata:", error);
      } finally {
        setIsAutoFetching(false);
      }
    }
  };

  const handleFetchMetadata = async () => {
    if (!validateUrl(formData.url)) {
      toast({ title: "Invalid URL", description: "Enter a valid link starting with http:// or https://", variant: "destructive" });
      return;
    }
    try {
      const metadata = await fetchMicrolinkData(formData.url.trim());
      if (metadata) {
        setFormData((prev) => ({
          ...prev,
          title: metadata.title || prev.title,
          description: metadata.description || prev.description,
          image_url: metadata.image || prev.image_url,
        }));
        toast({ title: "Details fetched", description: "Link metadata updated" });
      }
    } catch {
      toast({ title: "Couldn't fetch details", description: "Try filling in the fields manually", variant: "destructive" });
    }
  };

  const addSubcategory = (subcategory: string) => {
    const trimmed = subcategory.trim();
    if (trimmed && !subcategories.includes(trimmed)) {
      setSubcategories((prev) => [...prev, trimmed]);
      setNewSubcategory("");
    }
  };

  const removeSubcategory = (subcategory: string) => {
    setSubcategories((prev) => prev.filter((sub) => sub !== subcategory));
  };

  const handleDelete = () => {
    if (editingLink && onDelete) {
      onDelete(editingLink.id);
      handleClose();
    }
  };

  const handleSubmit = () => {
    const trimmedUrl = formData.url.trim();
    const trimmedTitle = formData.title.trim();
    const trimmedCategory = formData.main_category.trim();

    if (!trimmedUrl || !trimmedTitle || !trimmedCategory) {
      toast({ title: "Missing required fields", description: "URL, title, and main category are required", variant: "destructive" });
      return;
    }
    if (!validateUrl(trimmedUrl)) {
      toast({ title: "Invalid URL", description: "Enter a valid link starting with http:// or https://", variant: "destructive" });
      return;
    }
    if (!user) {
      toast({ title: "Sign in required", description: "You must be logged in to save links", variant: "destructive" });
      return;
    }

    onSubmit(
      {
        ...formData,
        url: trimmedUrl,
        title: trimmedTitle,
        main_category: trimmedCategory,
        description: formData.description.trim(),
        image_url: formData.image_url || undefined,
        user_id: user.id,
      },
      subcategories
    );
    clearLinkFormDraft();
    setFormData(EMPTY_FORM);
    setSubcategories([]);
    setNewSubcategory("");
    onClose();
  };

  const isFetching = isMicrolinkLoading || isAutoFetching;
  const faviconUrl = getFaviconUrl(formData.url);
  const availableSubcategories = existingSubcategories.filter((sub) => !subcategories.includes(sub));
  const isSelectedExistingCategory = existingCategories.includes(formData.main_category);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleClose(); }}>
      <DialogContent
        hideCloseButton
        overlayClassName="bg-foreground/30 dark:bg-background/70 backdrop-blur-md"
        onFocusOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
        className="apple-sheet-font fixed inset-x-0 bottom-0 top-auto left-0 translate-x-0 translate-y-0 sm:inset-auto sm:left-[50%] sm:top-[50%] sm:translate-x-[-50%] sm:translate-y-[-50%] w-full max-w-none sm:max-w-[500px] max-h-[92dvh] sm:max-h-[86vh] rounded-t-[26px] sm:rounded-[24px] p-0 gap-0 overflow-hidden flex flex-col border border-border/60 bg-sheet-surface shadow-2xl data-[state=open]:slide-in-from-bottom-6 data-[state=closed]:slide-out-to-bottom-6 data-[state=open]:slide-in-from-left-0 data-[state=open]:slide-in-from-top-0 data-[state=closed]:slide-out-to-left-0 data-[state=closed]:slide-out-to-top-0 sm:data-[state=open]:slide-in-from-left-1/2 sm:data-[state=open]:slide-in-from-top-[48%] sm:data-[state=closed]:slide-out-to-left-1/2 sm:data-[state=closed]:slide-out-to-top-[48%]"
      >
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center bg-sheet-group/80 backdrop-blur-xl">
          <div className="h-1 w-9 rounded-full bg-muted-foreground/30" />
        </div>

        <div className="shrink-0 relative flex items-center justify-center px-5 py-3.5 bg-sheet-group/80 backdrop-blur-xl border-b border-border/50">
          <div className="text-center">
            <DialogTitle className="text-[16px] font-semibold tracking-[-0.015em] text-foreground">
              {editingLink ? "Edit Link" : "New Link"}
            </DialogTitle>
            <DialogDescription className="text-[12px] text-muted-foreground mt-0.5">
              {editingLink ? "Update details for this saved link" : "Save a link to your NoFOMO library"}
            </DialogDescription>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="absolute right-4 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-sheet-input hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-5">
          <section>
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground px-3 mb-1.5">
              Link
            </p>
            <div className="rounded-2xl bg-sheet-group border border-border/50 divide-y divide-border/50 overflow-hidden shadow-sm">
              <div className="flex items-center gap-3 px-3.5 py-2">
                <div className="h-8 w-8 rounded-xl bg-sheet-input flex items-center justify-center shrink-0 overflow-hidden">
                  {faviconUrl && !faviconFailed ? (
                    <img src={faviconUrl} alt="" className="h-5 w-5 object-contain" onError={() => setFaviconFailed(true)} />
                  ) : (
                    <Globe className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <Input
                  id="url"
                  type="url"
                  aria-label="URL"
                  placeholder="https://example.com"
                  value={formData.url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  className="flex-1 h-9 border-0 bg-transparent px-0 text-[15px] shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/70"
                />
                <button
                  type="button"
                  onClick={handleFetchMetadata}
                  disabled={isFetching || !validateUrl(formData.url)}
                  aria-label="Fetch page details"
                  className="h-8 px-3 rounded-full bg-sheet-input hover:bg-muted text-[12px] font-medium text-foreground disabled:opacity-40 transition-colors flex items-center gap-1.5 shrink-0"
                >
                  {isFetching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Fetch"}
                </button>
              </div>

              <div className="flex items-center gap-3 px-3.5 py-1.5">
                <label htmlFor="title" className="w-20 shrink-0 text-[13px] font-medium text-muted-foreground">
                  Title
                </label>
                <Input
                  id="title"
                  placeholder="Website title"
                  value={formData.title}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  maxLength={150}
                  className="flex-1 h-9 border-0 bg-transparent px-0 text-[15px] shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/70"
                />
              </div>

              <div className="px-3.5 py-2.5">
                <label htmlFor="description" className="block text-[12px] font-medium text-muted-foreground mb-1">
                  Description
                </label>
                <Textarea
                  id="description"
                  placeholder="Short note about this link (optional)"
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  maxLength={500}
                  className="min-h-[68px] resize-none border-0 bg-transparent p-0 text-[14px] leading-relaxed shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/70"
                />
              </div>
            </div>
          </section>

          {formData.image_url && (
            <section>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground px-3 mb-1.5">
                Preview
              </p>
              <div className="rounded-2xl overflow-hidden border border-border/50 bg-sheet-group shadow-sm">
                <FallbackImage src={formData.image_url} alt="Link preview" className="w-full h-36 object-cover" />
              </div>
            </section>
          )}

          <section>
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground px-3 mb-1.5">
              Organization
            </p>
            <div className="rounded-2xl bg-sheet-group border border-border/50 divide-y divide-border/50 overflow-hidden shadow-sm">
              <div className="flex items-center gap-3 px-3.5 py-1.5">
                <span className="w-20 shrink-0 text-[13px] font-medium text-muted-foreground">Category</span>
                <Select
                  value={isSelectedExistingCategory ? formData.main_category : ""}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, main_category: value }))}
                >
                  <SelectTrigger
                    aria-label="Choose category"
                    className="flex-1 h-9 border-0 bg-transparent px-0 text-[15px] shadow-none focus:ring-0 focus:ring-offset-0"
                  >
                    <SelectValue placeholder="Choose existing" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {existingCategories.map((category) => (
                      <SelectItem key={category} value={category} className="rounded-lg">
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-3 px-3.5 py-1.5">
                <label htmlFor="main_category" className="w-20 shrink-0 text-[13px] font-medium text-muted-foreground">
                  Or new
                </label>
                <Input
                  id="main_category"
                  placeholder="Type a category name"
                  value={formData.main_category}
                  onChange={(e) => setFormData((prev) => ({ ...prev, main_category: e.target.value }))}
                  maxLength={100}
                  className="flex-1 h-9 border-0 bg-transparent px-0 text-[15px] shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/70"
                />
              </div>

              <div className="px-3.5 py-3 space-y-2.5">
                <span className="block text-[12px] font-medium text-muted-foreground">Subcategories</span>
                {availableSubcategories.length > 0 && (
                  <Select value="" onValueChange={(value) => addSubcategory(value)}>
                    <SelectTrigger
                      aria-label="Add existing subcategory"
                      className="h-9 rounded-xl border-0 bg-sheet-input px-3 text-[14px] shadow-none focus:ring-0 focus:ring-offset-0"
                    >
                      <SelectValue placeholder="Add existing subcategory" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {availableSubcategories.map((subcategory) => (
                        <SelectItem key={subcategory} value={subcategory} className="rounded-lg">
                          {subcategory}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                <div className="flex items-center gap-2">
                  <Input
                    aria-label="New subcategory"
                    placeholder="Type a new subcategory"
                    value={newSubcategory}
                    onChange={(e) => setNewSubcategory(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSubcategory(newSubcategory);
                      }
                    }}
                    maxLength={100}
                    className="flex-1 h-9 rounded-xl border-0 bg-sheet-input px-3 text-[14px] shadow-none focus-visible:ring-1 focus-visible:ring-brand/40 focus-visible:ring-offset-0 placeholder:text-muted-foreground/70"
                  />
                  <button
                    type="button"
                    onClick={() => addSubcategory(newSubcategory)}
                    disabled={!newSubcategory.trim()}
                    aria-label="Add subcategory"
                    className="h-9 w-9 rounded-full bg-brand text-brand-foreground hover:opacity-90 disabled:opacity-35 transition-opacity flex items-center justify-center shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {subcategories.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {subcategories.map((subcategory) => (
                      <span
                        key={subcategory}
                        className="inline-flex items-center gap-1 rounded-full bg-sheet-input pl-3 pr-1.5 py-1 text-[13px] font-medium text-foreground"
                      >
                        {subcategory}
                        <button
                          type="button"
                          onClick={() => removeSubcategory(subcategory)}
                          aria-label={`Remove ${subcategory}`}
                          className="h-4 w-4 rounded-full hover:bg-muted-foreground/20 flex items-center justify-center transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        <div className="shrink-0 flex items-center justify-between gap-2 px-5 py-3.5 bg-sheet-group/85 backdrop-blur-xl border-t border-border/50">
          <div>
            {editingLink && onDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    className="rounded-full text-destructive hover:text-destructive hover:bg-destructive/10 px-3.5 h-10 text-[14px] font-medium gap-1.5"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-2xl apple-sheet-font">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this link?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone and will permanently remove "{editingLink.title}".
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="ghost"
              onClick={handleClose}
              className="rounded-full bg-sheet-input hover:bg-muted text-foreground px-5 h-10 text-[14px] font-medium"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              className="rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-6 h-10 text-[14px] font-medium shadow-sm"
            >
              {editingLink ? "Save Changes" : "Add Link"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LinkForm;
