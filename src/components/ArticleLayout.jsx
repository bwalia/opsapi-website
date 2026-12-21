import Link from 'next/link';
import { withHeadingIds } from '@/lib/article-headings';
import BlogSidebar from './blog/BlogSidebar';
import TableOfContents from './blog/TableOfContents';

function formatDate(iso) {
    return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

// One layout for every article in every collection (blog, technotes): header, body with
// heading ids added on the server, and the sidebar. New posts get all of it for free.
export default function ArticleLayout({ collection, item }) {
    const { tree, toc } = withHeadingIds(item.Body());
    const hasToc = toc.length >= 2;
    return (
        <article>
            <header className="article-head">
                <div className="container-x">
                    <p className="breadcrumb-x"><Link href={`${collection.base}/`}>{collection.label}</Link></p>
                    <h1 className="display-x" style={{ maxWidth: '22ch' }}>{item.title}</h1>
                    <p className="lead-x">{item.summary}</p>
                    <div className="article-meta">
                        <time dateTime={item.date}>{formatDate(item.date)}</time>
                        {item.readMinutes ? <span>{item.readMinutes} min read</span> : null}
                        {item.audience ? <span>For {item.audience}</span> : null}
                    </div>
                    <div style={{ marginTop: '0.75rem' }}>
                        {(item.tags || []).map((t) => <span key={t} className="tag">{t}</span>)}
                    </div>
                </div>
            </header>
            <div className="container-x article-body article-grid">
                <div className="article-main">
                    {hasToc ? (
                        <details className="toc-mobile">
                            <summary>On this page</summary>
                            <nav aria-label="On this page">
                                <TableOfContents items={toc} idPrefix={`${collection.key}-m-toc`} />
                            </nav>
                        </details>
                    ) : null}
                    <div className="prose">{tree}</div>
                </div>
                <BlogSidebar collection={collection} item={item} toc={toc} />
            </div>
        </article>
    );
}

export function ListCard({ href, item, kind }) {
    return (
        <Link href={href} className="card-x">
            <span className="card-x__meta">{kind} · {formatDate(item.date)}</span>
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
            <div>{(item.tags || []).slice(0, 4).map((t) => <span key={t} className="tag">{t}</span>)}</div>
            <span className="card-x__foot">Read →</span>
        </Link>
    );
}
