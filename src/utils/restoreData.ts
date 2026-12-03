import { supabase } from "@/integrations/supabase/client";
import { Link } from "@/types/link";

export const createSampleLinks = (userId: string): Omit<Link, 'id' | 'created_at' | 'display_order'>[] => [
  // AI Tools
  {
    url: "https://chat.openai.com",
    title: "ChatGPT",
    description: "AI-powered conversational assistant",
    image_url: "https://chat.openai.com/favicon.ico",
    main_category: "Ai",
    user_id: userId
  },
  {
    url: "https://claude.ai",
    title: "Claude",
    description: "AI assistant by Anthropic",
    image_url: "https://claude.ai/favicon.ico",
    main_category: "Ai",
    user_id: userId
  },
  {
    url: "https://midjourney.com",
    title: "Midjourney",
    description: "AI art generation platform",
    image_url: "https://midjourney.com/favicon.ico",
    main_category: "Ai",
    user_id: userId
  },
  {
    url: "https://runway.ml",
    title: "Runway",
    description: "AI tools for creatives",
    image_url: "https://runway.ml/favicon.ico",
    main_category: "Ai",
    user_id: userId
  },

  // Website Examples
  {
    url: "https://onepagelove.com",
    title: "One Page Love",
    description: "One page website gallery",
    image_url: "https://onepagelove.com/favicon.ico",
    main_category: "Website Examples",
    user_id: userId
  },
  {
    url: "https://siteinspire.com",
    title: "SiteInspire",
    description: "Web design inspiration showcase",
    image_url: "https://siteinspire.com/favicon.ico",
    main_category: "Website Examples",
    user_id: userId
  },
  {
    url: "https://designspiration.com",
    title: "Designspiration",
    description: "Visual inspiration and creative ideas",
    image_url: "https://designspiration.com/favicon.ico",
    main_category: "Website Examples",
    user_id: userId
  },

  // Website Inspiration
  {
    url: "https://awwwards.com",
    title: "Awwwards",
    description: "Website design inspiration and awards",
    image_url: "https://assets.awwwards.com/awards/images/2014/09/awwwards-favicon.png",
    main_category: "Website Inspiration",
    user_id: userId
  },
  {
    url: "https://cssnectar.com",
    title: "CSS Nectar",
    description: "Web design inspiration showcase",
    image_url: "https://cssnectar.com/favicon.ico",
    main_category: "Website Inspiration",
    user_id: userId
  },
  {
    url: "https://thefwa.com",
    title: "The FWA",
    description: "Cutting edge web experiences",
    image_url: "https://thefwa.com/favicon.ico",
    main_category: "Website Inspiration",
    user_id: userId
  },

  // Icons
  {
    url: "https://lucide.dev",
    title: "Lucide",
    description: "Beautiful & consistent icon toolkit",
    image_url: "https://lucide.dev/favicon.ico",
    main_category: "Icons",
    user_id: userId
  },
  {
    url: "https://heroicons.com",
    title: "Heroicons",
    description: "Beautiful hand-crafted SVG icons",
    image_url: "https://heroicons.com/favicon.ico",
    main_category: "Icons",
    user_id: userId
  },
  {
    url: "https://feathericons.com",
    title: "Feather Icons",
    description: "Simply beautiful open source icons",
    image_url: "https://feathericons.com/favicon.ico",
    main_category: "Icons",
    user_id: userId
  },
  {
    url: "https://phosphoricons.com",
    title: "Phosphor Icons",
    description: "Flexible icon family for interfaces",
    image_url: "https://phosphoricons.com/favicon.ico",
    main_category: "Icons",
    user_id: userId
  },

  // Fonts
  {
    url: "https://fonts.google.com",
    title: "Google Fonts",
    description: "Making the web more beautiful with open source fonts",
    image_url: "https://fonts.gstatic.com/s/i/googlematerialicons/font_download/v15/24px.svg",
    main_category: "Fonts",
    user_id: userId
  },
  {
    url: "https://fonts.adobe.com",
    title: "Adobe Fonts",
    description: "Premium fonts for creative projects",
    image_url: "https://fonts.adobe.com/favicon.ico",
    main_category: "Fonts",
    user_id: userId
  },
  {
    url: "https://www.fontsquirrel.com",
    title: "Font Squirrel",
    description: "Free fonts for commercial use",
    image_url: "https://www.fontsquirrel.com/favicon.ico",
    main_category: "Fonts",
    user_id: userId
  },
  {
    url: "https://fontpair.co",
    title: "Font Pair",
    description: "Font pairing made simple",
    image_url: "https://fontpair.co/favicon.ico",
    main_category: "Fonts",
    user_id: userId
  },

  // Design Tools
  {
    url: "https://figma.com",
    title: "Figma",
    description: "The collaborative interface design tool",
    image_url: "https://static.figma.com/app/icon/1/favicon.png",
    main_category: "Design Tools",
    user_id: userId
  },
  {
    url: "https://sketch.com",
    title: "Sketch",
    description: "Design toolkit built for Mac",
    image_url: "https://www.sketch.com/images/pages/press/sketch-press-kit/app-icons/sketch-mac-icon@2x.png",
    main_category: "Design Tools",
    user_id: userId
  },
  {
    url: "https://www.adobe.com/products/xd.html",
    title: "Adobe XD",
    description: "UI/UX design and prototyping tool",
    image_url: "https://www.adobe.com/favicon.ico",
    main_category: "Design Tools",
    user_id: userId
  },
  {
    url: "https://framer.com",
    title: "Framer",
    description: "Interactive design and prototyping",
    image_url: "https://framer.com/favicon.ico",
    main_category: "Design Tools",
    user_id: userId
  },

  // UX/UI
  {
    url: "https://www.nngroup.com",
    title: "Nielsen Norman Group",
    description: "UX research and consulting",
    image_url: "https://www.nngroup.com/favicon.ico",
    main_category: "UX/UI",
    user_id: userId
  },
  {
    url: "https://uxplanet.org",
    title: "UX Planet",
    description: "UX design articles and insights",
    image_url: "https://uxplanet.org/favicon.ico",
    main_category: "UX/UI",
    user_id: userId
  },
  {
    url: "https://www.smashingmagazine.com",
    title: "Smashing Magazine",
    description: "Web design and development resource",
    image_url: "https://www.smashingmagazine.com/favicon.ico",
    main_category: "UX/UI",
    user_id: userId
  },
  {
    url: "https://material.io",
    title: "Material Design",
    description: "Google's design system",
    image_url: "https://material.io/favicon.ico",
    main_category: "UX/UI",
    user_id: userId
  },

  // Landing Pages
  {
    url: "https://land-book.com",
    title: "Land-book",
    description: "Landing page design gallery",
    image_url: "https://land-book.com/favicon.ico",
    main_category: "Landing Pages",
    user_id: userId
  },
  {
    url: "https://www.lapa.ninja",
    title: "Lapa Ninja",
    description: "Landing page inspiration",
    image_url: "https://www.lapa.ninja/favicon.ico",
    main_category: "Landing Pages",
    user_id: userId
  },
  {
    url: "https://saaspages.xyz",
    title: "SaaS Pages",
    description: "SaaS landing page collection",
    image_url: "https://saaspages.xyz/favicon.ico",
    main_category: "Landing Pages",
    user_id: userId
  },
  {
    url: "https://mobbin.design",
    title: "Mobbin",
    description: "Mobile & web UI patterns",
    image_url: "https://mobbin.design/favicon.ico",
    main_category: "Landing Pages",
    user_id: userId
  }
];

export const sampleSubcategories = [
  // AI
  { link_title: "ChatGPT", subcategories: ["Conversational AI", "Text Generation"] },
  { link_title: "Claude", subcategories: ["AI Assistant", "Text Analysis"] },
  { link_title: "Midjourney", subcategories: ["AI Art", "Image Generation"] },
  { link_title: "Runway", subcategories: ["Video AI", "Creative Tools"] },

  // Website Examples
  { link_title: "One Page Love", subcategories: ["Single Page", "Portfolio"] },
  { link_title: "SiteInspire", subcategories: ["Web Gallery", "Creative"] },
  { link_title: "Designspiration", subcategories: ["Visual Design", "Creative"] },

  // Website Inspiration
  { link_title: "Awwwards", subcategories: ["Awards", "Web Design"] },
  { link_title: "CSS Nectar", subcategories: ["CSS", "Web Design"] },
  { link_title: "The FWA", subcategories: ["Digital Awards", "Interactive"] },

  // Icons
  { link_title: "Lucide", subcategories: ["SVG Icons", "React"] },
  { link_title: "Heroicons", subcategories: ["Tailwind", "SVG"] },
  { link_title: "Feather Icons", subcategories: ["Minimalist", "Open Source"] },
  { link_title: "Phosphor Icons", subcategories: ["Icon Family", "Flexible"] },

  // Fonts
  { link_title: "Google Fonts", subcategories: ["Typography", "Web Fonts"] },
  { link_title: "Adobe Fonts", subcategories: ["Premium", "Creative Cloud"] },
  { link_title: "Font Squirrel", subcategories: ["Free Fonts", "Commercial Use"] },
  { link_title: "Font Pair", subcategories: ["Typography", "Font Pairing"] },

  // Design Tools
  { link_title: "Figma", subcategories: ["UI Design", "Prototyping", "Collaboration"] },
  { link_title: "Sketch", subcategories: ["UI Design", "Mac"] },
  { link_title: "Adobe XD", subcategories: ["Prototyping", "UI/UX"] },
  { link_title: "Framer", subcategories: ["Interactive Design", "Prototyping"] },

  // UX/UI
  { link_title: "Nielsen Norman Group", subcategories: ["UX Research", "Usability"] },
  { link_title: "UX Planet", subcategories: ["UX Articles", "Design Insights"] },
  { link_title: "Smashing Magazine", subcategories: ["Web Design", "Development"] },
  { link_title: "Material Design", subcategories: ["Design System", "Google"] },

  // Landing Pages
  { link_title: "Land-book", subcategories: ["Landing Pages", "Design Gallery"] },
  { link_title: "Lapa Ninja", subcategories: ["Page Inspiration", "Conversion"] },
  { link_title: "SaaS Pages", subcategories: ["SaaS", "B2B"] },
  { link_title: "Mobbin", subcategories: ["UI Patterns", "Mobile Design"] }
];

export const restoreSampleData = async (userId: string) => {
  try {
    const sampleLinks = createSampleLinks(userId);
    
    // Insert sample links
    const { data: insertedLinks, error: linksError } = await supabase
      .from('links')
      .insert(sampleLinks)
      .select();

    if (linksError) {
      console.error('Error inserting links:', linksError);
      throw linksError;
    }

    // Insert subcategories for each link
    if (insertedLinks) {
      for (const link of insertedLinks) {
        const subcategoryData = sampleSubcategories.find(s => s.link_title === link.title);
        if (subcategoryData) {
          const subcategoryInserts = subcategoryData.subcategories.map(subcategory => ({
            link_id: link.id,
            subcategory: subcategory
          }));

          await supabase
            .from('link_subcategories')
            .insert(subcategoryInserts);
        }
      }
    }

    return { success: true, message: 'Sample data restored successfully' };
  } catch (error) {
    console.error('Error during data restoration:', error);
    return { success: false, error };
  }
};