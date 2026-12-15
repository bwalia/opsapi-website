// The article collections that get the blog sidebar and an archive, each with its
// own base path. Items gain `href` and `kind` so sidebar links work across collections.
import { POSTS } from './blog';
import { TECHNOTES } from './technotes';

function collection(key, label, singular, base, items) {
    return {
        key, label, singular, base,
        items: items.map((p) => ({ ...p, kind: singular, href: `${base}/${p.slug}/` })),
    };
}

export const BLOG = collection('blog', 'Blog', 'Blog', '/blog', POSTS);
export const TECHNOTES_COLLECTION = collection('technotes', 'Technotes', 'Technote', '/technotes', TECHNOTES);

export const COLLECTIONS = { blog: BLOG, technotes: TECHNOTES_COLLECTION };

// Everything a related-links list may point to: posts from every collection.
export const ALL_ARTICLES = [...BLOG.items, ...TECHNOTES_COLLECTION.items];

// Site pages offered as related links when one of their keywords matches a post's tags
// or title words. Configuration, not content: every href is a real page on opsapi.org.
export const RELATED_SITE_PAGES = [
    { href: '/architecture/', title: 'Architecture', keywords: ['architecture', 'lua', 'openresty', 'lapis', 'middleware', 'postgres', 'multi-tenancy'] },
    { href: '/features/', title: 'Features', keywords: ['modules', 'plugins', 'webhooks', 'integrations', 'rbac', 'platform', 'extensibility'] },
    { href: '/demo/', title: 'Live demo', keywords: ['demo', 'sso', 'saml', 'identity', 'sign'] },
    { href: '/ai-tax-filing/', title: 'AI tax filing', keywords: ['hmrc', 'mtd', 'tax'] },
];
