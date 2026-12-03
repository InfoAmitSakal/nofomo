import { useState, useEffect, useRef } from "react";
import { Plus, Link as LinkIcon, ArrowUpDown } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Link, LinkWithSubcategories } from "@/types/link";
import LinkForm, { clearLinkFormDraft, hasOpenLinkFormDraft } from "@/components/LinkForm";
import LinkCard from "@/components/LinkCard";
import CategoryFullScreenReorderModal from "@/components/CategoryFullScreenReorderModal";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardHeader from "@/components/DashboardHeader";
import AgentAccessDialog from "@/components/AgentAccessDialog";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Index = () => {
  const { user, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [links, setLinks] = useState<LinkWithSubcategories[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterSubcategory, setFilterSubcategory] = useState("all");
  const [isFormOpen, setIsFormOpen] = useState(() => hasOpenLinkFormDraft());
  const [editingLink, setEditingLink] = useState<LinkWithSubcategories | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const hasLoadedRef = useRef(false);
  const [isReorderModalOpen, setIsReorderModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [agentAccessOpen, setAgentAccessOpen] = useState(false);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const userId = user?.id ?? null;

  useEffect(() => {
    if (!loading && !userId) {
      navigate('/auth');
    } else if (userId && !hasLoadedRef.current) {
      fetchLinks(true);
    }
  }, [userId, loading, navigate]);

  // Handle URL category parameter
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setFilterCategory(categoryParam);
    }
  }, [searchParams]);

  const fetchLinks = async (showSpinner = false) => {
    if (showSpinner && !hasLoadedRef.current) {
      setIsLoading(true);
    }
    try {
      const { data: linksData, error: linksError } = await supabase
        .from('links')
        .select('*')
        .order('display_order', { ascending: true })
        .order('main_category', { ascending: true })
        .order('created_at', { ascending: false });

      if (linksError) throw linksError;

      const { data: subcategoriesData, error: subcategoriesError } = await supabase
        .from('link_subcategories')
        .select('*')
        .order('subcategory', { ascending: true });

      if (subcategoriesError) throw subcategoriesError;

      const linksWithSubcategories: LinkWithSubcategories[] = (linksData || []).map(link => ({
        ...link,
        subcategories: (subcategoriesData || [])
          .filter(sub => sub.link_id === link.id)
          .map(sub => sub.subcategory)
      }));

      setLinks(linksWithSubcategories);
      hasLoadedRef.current = true;
    } catch (error) {
      console.error('Error fetching links:', error);
      toast({
        title: "Error",
        description: "Failed to fetch links",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddLink = async (linkData: Omit<Link, 'id' | 'created_at' | 'display_order'>, subcategories: string[]) => {
    try {
      const { data, error } = await supabase
        .from('links')
        .insert([linkData])
        .select()
        .single();

      if (error) throw error;

      if (subcategories.length > 0) {
        const subcategoryInserts = subcategories.map(subcategory => ({
          link_id: data.id,
          subcategory: subcategory.trim()
        }));

        const { error: subError } = await supabase
          .from('link_subcategories')
          .insert(subcategoryInserts);

        if (subError) throw subError;
      }

      await fetchLinks();
      toast({ title: "Success", description: "Link added successfully" });
    } catch (error) {
      console.error('Error adding link:', error);
      toast({ title: "Error", description: "Failed to add link", variant: "destructive" });
    }
  };

  const handleEditLink = async (linkData: Omit<Link, 'id' | 'created_at' | 'display_order'>, subcategories: string[]) => {
    if (!editingLink) return;

    try {
      const { error } = await supabase
        .from('links')
        .update(linkData)
        .eq('id', editingLink.id);

      if (error) throw error;

      await supabase
        .from('link_subcategories')
        .delete()
        .eq('link_id', editingLink.id);

      if (subcategories.length > 0) {
        const subcategoryInserts = subcategories.map(subcategory => ({
          link_id: editingLink.id,
          subcategory: subcategory.trim()
        }));

        const { error: subError } = await supabase
          .from('link_subcategories')
          .insert(subcategoryInserts);

        if (subError) throw subError;
      }

      await fetchLinks();
      setEditingLink(null);
      toast({ title: "Success", description: "Link updated successfully" });
    } catch (error) {
      console.error('Error updating link:', error);
      toast({ title: "Error", description: "Failed to update link", variant: "destructive" });
    }
  };

  const handleDeleteLink = async (id: string) => {
    try {
      const { error } = await supabase
        .from('links')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setLinks(links.filter(link => link.id !== id));
      toast({ title: "Success", description: "Link deleted successfully" });
    } catch (error) {
      console.error('Error deleting link:', error);
      toast({ title: "Error", description: "Failed to delete link", variant: "destructive" });
    }
  };

  const handleReorderCategories = async (newOrder: string[]) => {
    try {
      const updates: Link[] = [];

      newOrder.forEach((category, categoryIndex) => {
        const categoryLinks = links
          .filter(link => link.main_category === category)
          .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));

        categoryLinks.forEach((link, linkIndex) => {
          const newDisplayOrder = categoryIndex * 1000 + linkIndex;
          if (link.display_order !== newDisplayOrder) {
            updates.push({
              id: link.id,
              url: link.url,
              title: link.title,
              description: link.description,
              image_url: link.image_url,
              main_category: link.main_category,
              created_at: link.created_at,
              display_order: newDisplayOrder,
              user_id: link.user_id,
            });
          }
        });
      });

      if (updates.length > 0) {
        const { error } = await supabase
          .from('links')
          .upsert(updates);

        if (error) throw error;
      }

      await fetchLinks();
      toast({ title: "Success", description: "Categories reordered successfully" });
    } catch (error) {
      console.error("Error reordering categories:", error);
      toast({ title: "Error", description: "Failed to reorder categories", variant: "destructive" });
    }
  };

  const filteredLinks = links.filter(link => {
    const matchesSearch = 
      link.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (link.description && link.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = 
      filterCategory === "all" || link.main_category === filterCategory;
    
    const matchesSubcategory = 
      filterSubcategory === "all" || link.subcategories.includes(filterSubcategory);
    
    return matchesSearch && matchesCategory && matchesSubcategory;
  });

  const sortedLinks = [...filteredLinks].sort((a, b) => {
    const dateA = new Date(a.created_at).getTime();
    const dateB = new Date(b.created_at).getTime();
    
    if (sortOrder === 'newest') {
      return dateB - dateA;
    } else {
      return dateA - dateB;
    }
  });

  const allCategories = [...new Set(links.map(link => link.main_category))];
  const allSubcategories = [...new Set(links.flatMap(link => link.subcategories))].sort();

  const handleSignOut = async () => {
    clearLinkFormDraft();
    setIsFormOpen(false);
    setEditingLink(null);
    hasLoadedRef.current = false;
    await signOut();
    navigate('/auth');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-9 w-9 border-2 border-border border-t-brand mx-auto"></div>
          <p className="mt-3 text-[13px] font-medium text-muted-foreground">Loading library...</p>
        </div>
      </div>
    );
  }

  const handleSearchResultSelect = (link: LinkWithSubcategories) => {
    // Navigate to the link's category
    setFilterCategory(link.main_category);
    setFilterSubcategory("all");
    setSearchTerm("");
    
    // Scroll to and highlight the selected link after a brief delay
    setTimeout(() => {
      const element = document.getElementById(`link-card-${link.id}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        element.classList.add("ring-2", "ring-brand", "ring-offset-2", "ring-offset-background");
        setTimeout(() => {
          element.classList.remove("ring-2", "ring-brand", "ring-offset-2", "ring-offset-background");
        }, 2000);
      }
    }, 100);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <DashboardHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onAddLink={() => setIsFormOpen(true)}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        showMenuButton
        links={links}
        onSelectSearchResult={handleSearchResultSelect}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Mobile Sidebar Overlay */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-foreground/25 dark:bg-background/60 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <div
          className={cn(
            "fixed lg:static inset-y-0 left-0 z-50 transform transition-transform duration-200 lg:transform-none",
            isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          )}
        >
          <DashboardSidebar
            links={links}
            selectedCategory={filterCategory}
            selectedSubcategory={filterSubcategory}
            onCategoryChange={(cat) => {
              setFilterCategory(cat);
              setIsSidebarOpen(false);
            }}
            onSubcategoryChange={setFilterSubcategory}
            onOpenReorderModal={() => {
              setIsReorderModalOpen(true);
              setIsSidebarOpen(false);
            }}
            onSignOut={handleSignOut}
            onOpenAgentAccess={() => {
              setAgentAccessOpen(true);
              setIsSidebarOpen(false);
            }}
          />
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-5 sm:p-7 lg:p-9 max-w-[1600px] mx-auto">
            {/* Content Header */}
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.025em] text-foreground leading-tight">
                  {filterCategory === "all" ? "All Links" : filterCategory}
                  {filterSubcategory !== "all" && (
                    <span className="text-muted-foreground font-normal"> / {filterSubcategory}</span>
                  )}
                </h2>
                <p className="text-[13px] text-muted-foreground mt-1 tabular-nums">
                  {sortedLinks.length} {sortedLinks.length === 1 ? "link" : "links"}
                </p>
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-9 gap-2 rounded-full bg-card border border-border/60 shadow-sm hover:bg-sheet-input px-3.5 text-[13px] font-medium text-foreground">
                    <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="hidden sm:inline">
                      {sortOrder === 'newest' ? 'Newest first' : 'Oldest first'}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="rounded-2xl p-1.5 border-border/60 bg-popover/95 backdrop-blur-2xl shadow-xl min-w-[150px]">
                  <DropdownMenuItem 
                    onClick={() => setSortOrder('newest')}
                    className={cn("rounded-xl text-[13px] px-3 py-2 cursor-pointer", sortOrder === 'newest' && 'bg-sheet-input font-medium')}
                  >
                    Newest first
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => setSortOrder('oldest')}
                    className={cn("rounded-xl text-[13px] px-3 py-2 cursor-pointer", sortOrder === 'oldest' && 'bg-sheet-input font-medium')}
                  >
                    Oldest first
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Links Grid */}
            {sortedLinks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
                {sortedLinks.map((link) => (
                  <div key={link.id} id={`link-card-${link.id}`} className="transition-all duration-300 rounded-[20px]">
                    <LinkCard
                      link={link}
                      onEdit={(link) => {
                        setEditingLink(link);
                        setIsFormOpen(true);
                      }}
                      onDelete={handleDeleteLink}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="max-w-md mx-auto mt-10 rounded-[24px] bg-card border border-border/60 shadow-sm text-center px-8 py-12">
                <div className="h-14 w-14 rounded-[18px] bg-sheet-input flex items-center justify-center mx-auto mb-4">
                  <LinkIcon className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-foreground mb-1.5">No links found</h3>
                <p className="text-[14px] text-muted-foreground mb-6">
                  {searchTerm || filterCategory !== "all" || filterSubcategory !== "all"
                    ? "Try adjusting your search or filters"
                    : "Start building your collection"}
                </p>
                {!searchTerm && filterCategory === "all" && filterSubcategory === "all" && (
                  <Button onClick={() => setIsFormOpen(true)} className="rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-5 h-10 font-medium shadow-sm">
                    <Plus className="h-4 w-4 mr-1.5" />
                    Add Your First Link
                  </Button>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      <AgentAccessDialog open={agentAccessOpen} onOpenChange={setAgentAccessOpen} />
      <LinkForm
        isOpen={isFormOpen}
        onClose={() => {
          clearLinkFormDraft();
          setIsFormOpen(false);
          setEditingLink(null);
        }}
        onSubmit={editingLink ? handleEditLink : handleAddLink}
        onDelete={handleDeleteLink}
        editingLink={editingLink}
        existingCategories={allCategories}
        existingSubcategories={allSubcategories}
      />

      <CategoryFullScreenReorderModal
        isOpen={isReorderModalOpen}
        categories={allCategories}
        onClose={() => setIsReorderModalOpen(false)}
        onSaveOrder={handleReorderCategories}
      />
    </div>
  );
};

export default Index;
