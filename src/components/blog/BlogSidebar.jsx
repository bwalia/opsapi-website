import Link from 'next/link';
import { ALL_ARTICLES, RELATED_SITE_PAGES } from '@/content/collections';
import {
    buildArchiveTree, currentPeriods, formatDay, recentWeeks, relatedPages, relatedPosts, weekLabel,
} from '@/lib/blog-archive';
import TableOfContents from './TableOfContents';
import ArchiveTree from './ArchiveTree';
import ArchiveNow from './ArchiveNow';

const countBadge = (n) => <span className="sb-count" aria-label={`${n} ${n === 1 ? 'post' : 'posts'}`}>{n}</span>;

// Right-hand sidebar on every article page: On this page, archive, recent weeks,
// full archive link, related links. Everything comes from the collection's own posts.
export default function BlogSidebar({ collection, item, toc }) {
    const posts = collection.items;
    const archiveBase = `${collection.base}/archive/`;
    const tree = buildArchiveTree(posts);
    const weeks = recentWeeks(posts, 4);
    const current = { ...item, href: `${collection.base}/${item.slug}/` };
    const related = relatedPosts(current, ALL_ARTICLES, 5);
    const pages = relatedPages(current, RELATED_SITE_PAGES, 3);
    const p = collection.key;

    return (
        <aside className="blog-sidebar" aria-label={`${collection.label} sidebar`}>
            {toc.length >= 2 ? (
                <nav className="sb-section sb-section--toc" aria-labelledby={`${p}-sb-toc`}>
                    <h2 className="sb-title" id={`${p}-sb-toc`}>On this page</h2>
                    <TableOfContents items={toc} idPrefix={`${p}-sb-toc`} />
                </nav>
            ) : null}

            <nav className="sb-section" aria-labelledby={`${p}-sb-archive`}>
                <h2 className="sb-title" id={`${p}-sb-archive`}>{collection.label} archive</h2>
                <ArchiveNow dates={posts.map((x) => x.date)} archiveBase={archiveBase} initial={currentPeriods(posts)} />
                <ArchiveTree tree={tree} archiveBase={archiveBase} openYear={Number(item.date.slice(0, 4))} idPrefix={`${p}-sb-tree`} />
            </nav>

            {weeks.length ? (
                <nav className="sb-section" aria-labelledby={`${p}-sb-weeks`}>
                    <h2 className="sb-title" id={`${p}-sb-weeks`}>Recent weeks</h2>
                    <ul className="sb-list">
                        {weeks.map((w) => (
                            <li key={w.start} className="sb-row">
                                <Link href={`${archiveBase}week/${w.start}/`} className="sb-link">{weekLabel(w.start)}</Link>
                                {countBadge(w.count)}
                            </li>
                        ))}
                    </ul>
                </nav>
            ) : null}

            <div className="sb-section">
                <Link href={archiveBase} className="sb-full">View full archive <span aria-hidden="true">→</span></Link>
            </div>

            {related.length || pages.length ? (
                <nav className="sb-section" aria-labelledby={`${p}-sb-related`}>
                    <h2 className="sb-title" id={`${p}-sb-related`}>Related</h2>
                    <ul className="sb-related">
                        {related.map((r) => (
                            <li key={r.href}>
                                <Link href={r.href}>{r.title}</Link>
                                <span className="sb-meta">{r.kind} · {formatDay(r.date)}</span>
                            </li>
                        ))}
                        {pages.map((pg) => (
                            <li key={pg.href}>
                                <Link href={pg.href}>{pg.title}</Link>
                                <span className="sb-meta">Page</span>
                            </li>
                        ))}
                    </ul>
                </nav>
            ) : null}
        </aside>
    );
}
