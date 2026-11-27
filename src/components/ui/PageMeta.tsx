import React, { useEffect } from 'react';

interface PageMetaProps {
  title: string;
  description: string;
  noIndex?: boolean;
  structuredData?: Record<string, unknown> | null;
}

export const PageMeta: React.FC<PageMetaProps> = ({
  title,
  description,
  noIndex = false,
  structuredData = null,
}) => {
  useEffect(() => {
    document.title = title;

    const ensureMeta = (name: string, content: string, isProp = false) => {
      const attr = isProp ? 'property' : 'name';
      let el = document.querySelector(`meta[${attr}="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    ensureMeta('description', description);
    ensureMeta('og:title', title, true);
    ensureMeta('og:description', description, true);
    ensureMeta('robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    // Canonical link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', window.location.href.split('#')[0]);

    // Structured data JSON-LD
    const scriptId = 'solis-structured-data';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) {
      existingScript.remove();
    }
    if (structuredData) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }

    return () => {
      const s = document.getElementById(scriptId);
      if (s) s.remove();
    };
  }, [title, description, noIndex, structuredData]);

  return null;
};
