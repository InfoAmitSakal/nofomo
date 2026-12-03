import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  Palette, 
  Code, 
  Smartphone, 
  Monitor, 
  Lightbulb, 
  Briefcase,
  Eye,
  Type,
  Image,
  Sparkles,
  Building,
  Mail,
  Wrench,
  Search,
  Layers,
  Bot,
  Box,
  Badge,
  Globe,
  Accessibility
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { ThemeToggle } from "@/components/ThemeToggle";

interface Category {
  name: string;
  count: number;
  icon: typeof Palette;
  color: string;
}

const categoryIcons: Record<string, { icon: typeof Palette; color: string }> = {
  "Design": { icon: Palette, color: "text-pink-500" },
  "Code": { icon: Code, color: "text-green-500" },
  "Tools": { icon: Wrench, color: "text-blue-500" },
  "Design Tool": { icon: Wrench, color: "text-blue-500" },
  "Resources": { icon: Building, color: "text-purple-500" },
  "Icons": { icon: Sparkles, color: "text-yellow-500" },
  "Fonts": { icon: Type, color: "text-red-500" },
  "Illustrations": { icon: Image, color: "text-indigo-500" },
  "Mobile App": { icon: Smartphone, color: "text-cyan-500" },
  "Website Examples": { icon: Monitor, color: "text-orange-500" },
  "Website Inspiration": { icon: Eye, color: "text-emerald-500" },
  "Design Inspirations": { icon: Lightbulb, color: "text-amber-500" },
  "Design Links - UI / UX": { icon: Layers, color: "text-teal-500" },
  "Design Systems": { icon: Layers, color: "text-slate-500" },
  "B2B Agency": { icon: Briefcase, color: "text-gray-500" },
  "Design Firm": { icon: Building, color: "text-stone-500" },
  "Branding / Design / Logos Blogs": { icon: Badge, color: "text-rose-500" },
  "Brand Guidelines": { icon: Badge, color: "text-violet-500" },
  "Emails & Newsletters Inspiration": { icon: Mail, color: "text-blue-600" },
  "UX Research and Methodology ": { icon: Search, color: "text-lime-500" },
  "Ai": { icon: Bot, color: "text-fuchsia-500" },
  "3D": { icon: Box, color: "text-sky-500" },
  "Museum": { icon: Building, color: "text-amber-600" },
  "Color Accessibility": { icon: Accessibility, color: "text-green-600" }
};

const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('links')
        .select('main_category')
        .order('main_category');

      if (error) throw error;

      // Count categories
      const categoryCount = data.reduce((acc, item) => {
        acc[item.main_category] = (acc[item.main_category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Create category objects with icons
      const categoryList = Object.entries(categoryCount).map(([name, count]) => {
        const iconData = categoryIcons[name] || { icon: Globe, color: "text-gray-500" };
        return {
          name,
          count,
          icon: iconData.icon,
          color: iconData.color
        };
      }).sort((a, b) => a.name.localeCompare(b.name));

      setCategories(categoryList);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCategoryClick = (categoryName: string) => {
    // Navigate back to home with category filter
    navigate(`/?category=${encodeURIComponent(categoryName)}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-9 w-9 border-2 border-border border-t-brand mx-auto"></div>
          <p className="mt-3 text-[13px] font-medium text-muted-foreground">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-background/80 backdrop-blur-2xl border-b border-border/60 sticky top-0 z-40">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/')}
                className="rounded-full bg-sheet-input/90 hover:bg-muted px-3.5 h-9 text-[13px] font-medium text-foreground"
              >
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                Back
              </Button>
              <h1 className="text-[19px] font-semibold tracking-[-0.015em] text-foreground">Categories</h1>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="mb-8 text-center">
          <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] text-foreground mb-2">
            Browse by Category
          </h2>
          <p className="text-[14px] text-muted-foreground max-w-xl mx-auto">
            Explore our collection of design resources organized by category. 
            Click on any category to view all related links and resources.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {categories.map((category) => {
            const IconComponent = category.icon;
            return (
              <Card
                key={category.name}
                className="group cursor-pointer rounded-[22px] bg-card border border-border/60 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_-12px_rgba(0,0,0,0.14)] hover:-translate-y-[2px] hover:border-border transition-all duration-200"
                onClick={() => handleCategoryClick(category.name)}
              >
                <CardContent className="p-6 text-center">
                  <div className="mb-4 flex justify-center">
                    <div className="h-14 w-14 rounded-[16px] bg-sheet-input border border-border/40 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <IconComponent className={`h-7 w-7 ${category.color}`} />
                    </div>
                  </div>
                  <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-foreground mb-1 group-hover:text-brand-accent transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-[13px] text-muted-foreground tabular-nums">
                    {category.count} {category.count === 1 ? 'link' : 'links'}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {categories.length === 0 && (
          <div className="max-w-md mx-auto mt-8 rounded-[24px] bg-card border border-border/60 shadow-sm text-center px-8 py-12">
            <div className="h-14 w-14 rounded-[18px] bg-sheet-input flex items-center justify-center mx-auto mb-4">
              <Globe className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="text-[17px] font-semibold text-foreground mb-1.5">
              No categories found
            </h3>
            <p className="text-[14px] text-muted-foreground">
              Add some links to see categories appear here.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Categories;