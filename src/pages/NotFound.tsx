import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-sm w-full rounded-[24px] bg-card border border-border/60 shadow-sm p-8 text-center">
        <h1 className="text-4xl font-bold tracking-[-0.03em] text-foreground mb-2">404</h1>
        <p className="text-[15px] text-muted-foreground mb-6">This page could not be found.</p>
        <a
          href="/"
          className="inline-flex items-center justify-center rounded-full bg-brand hover:bg-brand/90 text-brand-foreground px-6 h-10 text-[14px] font-medium shadow-sm transition-colors"
        >
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
