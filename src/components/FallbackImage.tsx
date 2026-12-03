
import { useState, useEffect, useMemo } from "react";

interface FallbackImageProps {
  src: string | null | undefined;
  alt?: string;
  className?: string;
  maxRetries?: number;
}

/**
 * Generates a random Unsplash tech image URL with a unique seed
 */
const getUnsplashTechImage = (seed: string | number) => {
  // Using picsum.photos as a reliable fallback with tech-style images
  // Adding seed for consistency per-card but variety across cards
  return `https://picsum.photos/seed/${seed}/800/450`;
};

/**
 * Tries to load `src` up to `maxRetries`. If it fails, shows a random tech image from Unsplash.
 */
const FallbackImage = ({
  src,
  alt = "",
  className = "",
  maxRetries = 2,
}: FallbackImageProps) => {
  // Generate a stable random seed based on the original src or alt
  const imageSeed = useMemo(() => {
    const base = src || alt || Math.random().toString();
    return base.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  }, [src, alt]);

  const unsplashFallback = useMemo(() => getUnsplashTechImage(imageSeed), [imageSeed]);
  
  const [currentSrc, setCurrentSrc] = useState(src || unsplashFallback);
  const [attempt, setAttempt] = useState(0);
  const [usedFallback, setUsedFallback] = useState(!src);

  useEffect(() => {
    if (src) {
      setCurrentSrc(src);
      setAttempt(0);
      setUsedFallback(false);
    } else {
      setCurrentSrc(unsplashFallback);
      setUsedFallback(true);
    }
  }, [src, unsplashFallback]);

  const onError = () => {
    if (usedFallback) return; // Already using fallback, don't retry further

    if (attempt < maxRetries) {
      // Retry with cache-busting
      setAttempt((a) => a + 1);
      setCurrentSrc(src + (src?.includes("?") ? "&" : "?") + `retry=${attempt + 1}`);
    } else {
      // All retries failed, use Unsplash fallback
      setCurrentSrc(unsplashFallback);
      setUsedFallback(true);
    }
  };

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      onError={onError}
      draggable={false}
      loading="lazy"
    />
  );
};

export default FallbackImage;
