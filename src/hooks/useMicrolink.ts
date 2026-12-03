
import { useState } from 'react';

interface MicrolinkData {
  title?: string;
  description?: string;
  image?: {
    url: string;
  };
  url: string;
}

interface MicrolinkResponse {
  status: string;
  data: MicrolinkData;
}

export const useMicrolink = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMicrolinkData = async (url: string): Promise<{ title: string; description: string; image: string | null } | null> => {
    setIsLoading(true);
    setError(null);

    try {
      // Validate URL format
      new URL(url);
      
      const microlinkUrl = `https://api.microlink.io/?url=${encodeURIComponent(url)}`;
      const response = await fetch(microlinkUrl);
      
      if (!response.ok) {
        throw new Error('Failed to fetch data from Microlink');
      }

      const result: MicrolinkResponse = await response.json();
      
      if (result.status === 'success' && result.data) {
        const data = result.data;
        return {
          title: data.title || `Website: ${new URL(url).hostname}`,
          description: data.description || `Content from ${url}`,
          image: data.image?.url || null
        };
      }
      
      throw new Error('No data returned from Microlink');
    } catch (err) {
      console.error('Microlink API error:', err);
      setError('Failed to fetch website data');
      
      // Return fallback data
      const domain = new URL(url).hostname;
      return {
        title: `Website: ${domain}`,
        description: `Content from ${url}`,
        image: null
      };
    } finally {
      setIsLoading(false);
    }
  };

  return { fetchMicrolinkData, isLoading, error };
};
