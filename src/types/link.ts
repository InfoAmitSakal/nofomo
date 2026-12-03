
export interface Link {
  id: string;
  url: string;
  title: string;
  description?: string;
  image_url?: string;
  main_category: string;
  created_at: string;
  display_order: number;
  user_id: string;
}

export interface LinkSubcategory {
  id: string;
  link_id: string;
  subcategory: string;
  created_at: string;
}

export interface LinkWithSubcategories extends Link {
  subcategories: string[];
}

export interface OpenGraphData {
  title?: string;
  description?: string;
  image?: string;
}
