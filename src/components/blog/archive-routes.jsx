// The archive pages of one collection, as route pieces (static params, metadata, page).
// Each route file under <base>/archive/ is a three-line wrapper around these.
import Link from 'next/link';
import {
    allWeeks, buildArchiveTree, filterPosts, formatDay, formatMonth, monthName, paginate, recentWeeks, weekLabel,
} from '@/lib/blog-archive';

export const PAGE_SIZE = 10;

const countBadge = (n) => <span className="sb-count" aria-label={`${n} ${n === 1 ? 'post' : 'posts'}`}>{n}</span>;

function describe(collection, view, params) {
    const base = `${collection.base}/archive/`;
    const name = collection.label;
    if (view === 'year') return { title: `${name} from ${params.year}`, path: `${base}${params.year}/`, filter: { year: params.year } };
    if (view === 'month') {
        return {
            title: `${name} from ${formatMonth(Number(params.year), Number(params.month))}`,
            path: `${base}${params.year}/${params.month}/`,
            filter: { year: params.year, month: params.month },
        };
    }
    if (view === 'week') return { title: `${name}, week of ${formatDay(params.week)}`, path: `${base}week/${params.week}/`, filter: { week: params.week } };
    const page = Number(params.n || 1);
    return { title: page > 1 ? `${name} archive, page ${page}` : `${name} archive`, path: page > 1 ? `${base}page/${page}/` : base, filter: {}, page };
}

export function archiveRoute(collection, view) {
    const posts = collection.items;
    const tree = buildArchiveTree(posts);

    function generateStaticParams() {
        if (view === 'year') return tree.map((y) => ({ year: String(y.year) }));
        if (view === 'month') return tree.flatMap((y) => y.months.map((m) => ({ year: String(y.year), month: m.mm })));
        if (view === 'week') return allWeeks(posts).map((w) => ({ week: w.start }));
        if (view === 'page') {
            // Page 1 lives at /archive/; /archive/page/1/ is kept so this list is never empty.
            const { pages } = paginate(posts, 1, PAGE_SIZE);
            return Array.from({ length: pages }, (_, i) => ({ n: String(i + 1) }));
        }
        return [];
    }

    async function generateMetadata({ params }) {
        const d = describe(collection, view, (await params) || {});
        const canonical = view === 'page' && d.page === 1 ? `${collection.base}/archive/` : d.path;
        return {
            title: d.title,
            description: `Every ${collection.singular.toLowerCase()} post on opsapi.org, newest first${d.filter.year || d.filter.week ? ', filtered by date' : ''}.`,
            alternates: { canonical },
        };
    }

    async function Page({ params }) {
        const p = (await params) || {};
        const d = describe(collection, view, p);
        const list = filterPosts(posts, d.filter);
        const { items, pages, page } = view === 'page' || view === 'all' ? paginate(list, d.page || 1, PAGE_SIZE) : { items: list, pages: 1, page: 1 };
        const base = `${collection.base}/archive/`;
        const selYear = d.filter.year ? Number(d.filter.year) : null;
        const yearNode = selYear ? tree.find((y) => y.year === selYear) : null;
        const weeks = recentWeeks(posts, 4);
        const pageHref = (n) => (n === 1 ? base : `${base}page/${n}/`);

        return (
            <>
                <section className="band hero" style={{ paddingBlock: 'clamp(2.5rem, 2rem + 4vw, 4.5rem)' }}>
                    <div className="container-x">
                        <p className="eyebrow"><Link href={`${collection.base}/`} style={{ color: 'inherit' }}>{collection.label}</Link> / Archive</p>
                        <h1 className="display-x">{d.title}</h1>
                        <p className="lead-x">{list.length} {list.length === 1 ? 'post' : 'posts'}{pages > 1 ? `, page ${page} of ${pages}` : ''}.</p>
                    </div>
                </section>
                <section className="section archive-x">
                    <div className="container-x">
                        <nav className="archive-filters" aria-label="Filter the archive">
                            <div className="archive-filters__row">
                                <span className="archive-filters__label">Year</span>
                                <ul>
                                    <li><Link href={base} className="chip-x" aria-current={!d.filter.year && !d.filter.week ? 'page' : undefined}>All {countBadge(posts.length)}</Link></li>
                                    {tree.map((y) => (
                                        <li key={y.year}><Link href={`${base}${y.year}/`} className="chip-x" aria-current={selYear === y.year && !d.filter.month ? 'page' : undefined}>{y.year} {countBadge(y.count)}</Link></li>
                                    ))}
                                </ul>
                            </div>
                            {yearNode ? (
                                <div className="archive-filters__row">
                                    <span className="archive-filters__label">Month</span>
                                    <ul>
                                        {yearNode.months.map((m) => (
                                            <li key={m.mm}><Link href={`${base}${yearNode.year}/${m.mm}/`} className="chip-x" aria-current={d.filter.month === m.mm ? 'page' : undefined}>{monthName(m.month)} {countBadge(m.count)}</Link></li>
                                        ))}
                                    </ul>
                                </div>
                            ) : null}
                            <div className="archive-filters__row">
                                <span className="archive-filters__label">Week</span>
                                <ul>
                                    {weeks.map((w) => (
                                        <li key={w.start}><Link href={`${base}week/${w.start}/`} className="chip-x" aria-current={d.filter.week === w.start ? 'page' : undefined}>{weekLabel(w.start)} {countBadge(w.count)}</Link></li>
                                    ))}
                                </ul>
                            </div>
                        </nav>

                        <ol className="archive-list">
                            {items.map((it) => (
                                <li key={it.href}>
                                    <time dateTime={it.date} className="archive-list__date">{formatDay(it.date)}</time>
                                    <div>
                                        <h2 className="archive-list__title"><Link href={it.href}>{it.title}</Link></h2>
                                        {it.summary ? <p>{it.summary}</p> : null}
                                        <div>{(it.tags || []).map((t) => <span key={t} className="tag">{t}</span>)}</div>
                                    </div>
                                </li>
                            ))}
                        </ol>

                        {pages > 1 ? (
                            <nav className="archive-pager" aria-label="Archive pages">
                                <ul>
                                    {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                                        <li key={n}><Link href={pageHref(n)} className="chip-x" aria-current={n === page ? 'page' : undefined}>
                                            <span className="visually-hidden">Page </span>{n}
                                        </Link></li>
                                    ))}
                                </ul>
                            </nav>
                        ) : null}
                    </div>
                </section>
            </>
        );
    }

    return { generateStaticParams, generateMetadata, Page };
}
