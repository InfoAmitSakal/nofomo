
import { useState } from 'react';
import { OpenGraphData } from '@/types/link';

export const useOpenGraph = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOpenGraphData = async (url: string): Promise<OpenGraphData | null> => {
    setIsLoading(true);
    setError(null);

    try {
      // Validate URL format
      new URL(url);
      
      // Try multiple approaches for getting thumbnail and metadata
      const domain = new URL(url).hostname;
      
      // Primary approach: Use a URL preview service that extracts Open Graph data
      let thumbnailUrl = null;
      let title = `Website: ${domain}`;
      let description = `Content from ${url}`;

      try {
        // Use LinkPreview API for better Open Graph extraction
        const previewResponse = await fetch(`https://api.linkpreview.net/?key=demo&q=${encodeURIComponent(url)}`);
        if (previewResponse.ok) {
          const previewData = await previewResponse.json();
          title = previewData.title || title;
          description = previewData.description || description;
          thumbnailUrl = previewData.image || null;
        }
      } catch (previewError) {
        console.log('LinkPreview failed, trying screenshot approach');
      }

      // Fallback approach: Use screenshot service
      if (!thumbnailUrl) {
        try {
          // Use ScreenshotOne for reliable screenshots
          thumbnailUrl = `https://api.screenshotone.com/take?access_key=demo&url=${encodeURIComponent(url)}&thumbnail_width=400&thumbnail_height=250&format=png&block_cookie_banners=true&block_chats=true&delay=3&full_page=false&device_scale_factor=1`;
        } catch (screenshotError) {
          console.log('Screenshot service failed');
        }
      }

      // Final fallback: Generate a placeholder based on domain
      if (!thumbnailUrl) {
        thumbnailUrl = `https://api.dicebear.com/7.x/shapes/svg?seed=${encodeURIComponent(domain)}&backgroundColor=3b82f6&size=400`;
      }

      const mockData: OpenGraphData = {
        title,
        description,
        image: thumbnailUrl
      };

      // Simulate realistic API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setIsLoading(false);
      return mockData;
    } catch (err) {
      setError('Invalid URL or failed to fetch metadata');
      setIsLoading(false);
      return null;
    }
  };

  return { fetchOpenGraphData, isLoading, error };
};
