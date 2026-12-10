import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useCmsData } from '../context/CmsDataContext';
import { useLanguage } from '../context/useLanguage';

const SITE_ORIGIN = 'https://idtn.co.id';

export const usePageSeo = (pageKey: 'home' | 'about' | 'product' | 'client' | 'contact') => {
  const { pages } = useCmsData();
  const { lang } = useLanguage();
  const { pathname } = useLocation();

  useEffect(() => {
    const langKey = lang === 'en' ? 'en' : 'id';
    document.documentElement.lang = langKey;

    // Normalize canonical URL per route (strip trailing slash except root)
    const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    const setMetaTag = (attrName: string, attrVal: string, content: string) => {
      let meta = document.querySelector(`meta[${attrName}="${attrVal}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attrName, attrVal);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('name', 'twitter:url', canonicalUrl);

    const pageData = pages[pageKey];
    if (!pageData || !pageData.seo) return;

    const seo = pageData.seo[langKey];
    if (!seo) return;

    // 1. Update Title
    if (seo.title) {
      document.title = seo.title;
      setMetaTag('property', 'og:title', seo.title);
      setMetaTag('name', 'twitter:title', seo.title);
    }

    // 2. Update Meta Description & Keywords
    if (seo.description) {
      setMetaTag('name', 'description', seo.description);
      setMetaTag('property', 'og:description', seo.description);
      setMetaTag('name', 'twitter:description', seo.description);
    }

    if (seo.keywords) {
      setMetaTag('name', 'keywords', seo.keywords);
    }
  }, [pageKey, pages, lang, pathname]);
};
