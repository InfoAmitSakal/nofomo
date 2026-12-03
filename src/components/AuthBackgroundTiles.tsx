import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Preview {
  url: string;
  title: string;
  image_url: string;
}

// Fallback set if the DB call returns nothing (e.g. offline / unauthenticated edge cases)
const FALLBACK: Preview[] = [
  { url: "https://fantasy.co/", title: "Fantasy", image_url: "https://www.datocms-assets.com/157026/1753982207-intelligent-experiences-fantasy.jpg" },
  { url: "https://clay.global/", title: "Clay", image_url: "https://cdn.sanity.io/images/r115idoc/production/c8746a71f35bb26acd725fb9eb7e7299b671f2db-1200x600.jpg?q=75&fit=clip&auto=format" },
  { url: "https://awwwards.com", title: "Awwwards", image_url: "https://assets.awwwards.com/assets/images/pages/about-certificates/awwwards.jpg" },
  { url: "https://www.metalab.com/", title: "Metalab", image_url: "https://cdn.sanity.io/images/nuxb3jim/production-july-2025/650536c56eff4fa74f4db66048d36451b2343616-1600x900.png?w=1200&h=630&q=80&fm=webp&fit=clip" },
];

export const AuthBackgroundTiles = () => {
  const [tiles, setTiles] = useState<Preview[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase.rpc("get_public_link_previews", { _limit: 80 });
      if (!cancelled) {
        const list = (!error && data && data.length > 0 ? data : FALLBACK) as Preview[];
        // Repeat to fill grid generously
        const repeated: Preview[] = [];
        while (repeated.length < 90) repeated.push(...list);
        setTiles(repeated.slice(0, 90));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // 6 rows x 15 tiles
  const rows = 6;
  const perRow = 15;
  const rowsArr = Array.from({ length: rows }, (_, i) => tiles.slice(i * perRow, (i + 1) * perRow));

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      {/* Tilted tile mosaic */}
      <div
        className="absolute inset-0 flex flex-col gap-3"
        style={{
          transform: "rotate(-12deg) scale(1.6) translateY(-4%)",
          transformOrigin: "center",
        }}
      >
        {rowsArr.map((row, ri) => (
          <div
            key={ri}
            className="flex gap-3 shrink-0"
            style={{ transform: `translateX(${ri % 2 === 0 ? "-4%" : "-12%"})` }}
          >
            {row.map((t, i) => (
              <div
                key={`${ri}-${i}-${t.url}`}
                className="relative shrink-0 w-[220px] h-[124px] rounded-md overflow-hidden bg-neutral-900 ring-1 ring-white/5"
              >
                {t.image_url && (
                  <img
                    src={t.image_url}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = "none";
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Dark vignette / overlay for legibility */}
      <div className="absolute inset-0 bg-black/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/40 to-black/20" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 80%)",
        }}
      />
    </div>
  );
};

export default AuthBackgroundTiles;
