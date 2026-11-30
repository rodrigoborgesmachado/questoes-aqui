import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://www.questoesaqui.com';
const SITE_NAME = 'Questões Aqui';

const getDescriptionTag = () => document.querySelector('meta[name="description"]');

const defaultTitle = document.querySelector('title')?.dataset.default ?? document.title;
const defaultDescription = getDescriptionTag()?.dataset.default ?? getDescriptionTag()?.getAttribute('content');
document.querySelectorAll('[data-prerender]').forEach((element) => element.remove());

const Seo = ({ title, description, canonicalPath, jsonLd }) => {
    const { pathname } = useLocation();
    const jsonLdText = jsonLd ? JSON.stringify(jsonLd) : '';

    useEffect(() => {
        const descriptionTag = getDescriptionTag();
        const canonical = document.createElement('link');
        const jsonLdScript = document.createElement('script');

        document.title = title ? `${title} | ${SITE_NAME}` : defaultTitle;
        if (descriptionTag && description) {
            descriptionTag.setAttribute('content', description);
        }
        canonical.rel = 'canonical';
        canonical.href = `${SITE_URL}${canonicalPath || (pathname === '/' ? '/' : pathname.replace(/\/+$/, ''))}`;
        document.head.appendChild(canonical);
        if (jsonLdText) {
            jsonLdScript.type = 'application/ld+json';
            jsonLdScript.text = jsonLdText;
            document.head.appendChild(jsonLdScript);
        }

        return () => {
            document.title = defaultTitle;
            descriptionTag?.setAttribute('content', defaultDescription);
            canonical.remove();
            jsonLdScript.remove();
        };
    }, [title, description, canonicalPath, pathname, jsonLdText]);

    return null;
};

export default Seo;
