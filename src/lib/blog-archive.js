// Pure helpers behind the blog sidebar and the archive pages. No React, no Next:
// unit-tested with `node --test` (see blog-archive.test.mjs).
//
// Posts carry an ISO date string (YYYY-MM-DD). Every date sum here is done in UTC so
// a build machine's timezone can't move a post into another week. Weeks start on Monday.

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const pad = (n) => String(n).padStart(2, '0');

// 'YYYY-MM-DD' (or a Date) -> Date at 00:00 UTC that day.
export function toUtcDate(value) {
    if (value instanceof Date) return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
    const [y, m, d] = String(value).slice(0, 10).split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d));
}

export function isoDay(date) {
    return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

// The Monday (UTC) of the week holding `value`, as 'YYYY-MM-DD'.
export function weekStart(value) {
    const d = toUtcDate(value);
    const offset = (d.getUTCDay() + 6) % 7; // Mon=0 ... Sun=6
    d.setUTCDate(d.getUTCDate() - offset);
    return isoDay(d);
}

export function monthName(month) { return MONTHS[month - 1]; }

// Day-month-year always, whatever the reader's locale: "14 Dec 2026".
export function formatDay(value) {
    const d = toUtcDate(value);
    return `${d.getUTCDate()} ${MONTHS_SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
export function formatMonth(year, month) { return `${MONTHS[month - 1]} ${year}`; }
export function weekLabel(start) { return `Week of ${formatDay(start)}`; }

function yearOf(p) { return Number(p.date.slice(0, 4)); }
function monthOf(p) { return Number(p.date.slice(5, 7)); }

export function sortNewestFirst(posts) {
    return [...posts].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

// [{ year, count, months: [{ month, mm, count }] }], years and months newest first,
// only the ones that have posts.
export function buildArchiveTree(posts) {
    const years = new Map();
    for (const p of posts) {
        const y = yearOf(p);
        const m = monthOf(p);
        if (!years.has(y)) years.set(y, new Map());
        const months = years.get(y);
        months.set(m, (months.get(m) || 0) + 1);
    }
    return [...years.entries()]
        .sort((a, b) => b[0] - a[0])
        .map(([year, months]) => {
            const list = [...months.entries()].sort((a, b) => b[0] - a[0]).map(([month, count]) => ({ month, mm: pad(month), count }));
            return { year, count: list.reduce((s, x) => s + x.count, 0), months: list };
        });
}

// Every Monday-start week that has posts, newest first: [{ start, count }].
export function allWeeks(posts) {
    const weeks = new Map();
    for (const p of posts) {
        const w = weekStart(p.date);
        weeks.set(w, (weeks.get(w) || 0) + 1);
    }
    return [...weeks.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([start, count]) => ({ start, count }));
}

// The last `n` weeks that actually have posts.
export function recentWeeks(posts, n = 4) {
    return allWeeks(posts).slice(0, n);
}

// Counts for "this week" and "this month" relative to `now`.
export function currentPeriods(posts, now = new Date()) {
    const week = weekStart(now);
    const year = now.getUTCFullYear();
    const month = now.getUTCMonth() + 1;
    const prefix = `${year}-${pad(month)}`;
    return {
        week: { start: week, count: posts.filter((p) => weekStart(p.date) === week).length },
        month: { year, month, mm: pad(month), count: posts.filter((p) => p.date.startsWith(prefix)).length },
    };
}

// Filter by { year, month, week } (any subset); result newest first.
export function filterPosts(posts, { year, month, week } = {}) {
    return sortNewestFirst(posts.filter((p) => {
        if (year && yearOf(p) !== Number(year)) return false;
        if (month && monthOf(p) !== Number(month)) return false;
        if (week && weekStart(p.date) !== week) return false;
        return true;
    }));
}

export function paginate(items, page, size) {
    const pages = Math.max(1, Math.ceil(items.length / size));
    const current = Math.min(Math.max(1, page), pages);
    return { pages, page: current, items: items.slice((current - 1) * size, current * size) };
}

// ---- Related links ----

const STOP = new Set(('a an and are as at be but by can do does for from has have how in into is it its of on one or our ' +
    'that the their them then there these they this to was we what when where which who why will with without you your ' +
    'not off out per than every each more most much many some any all also just only before after over under once same ' +
    'still stop stopped don doesn isn aren won own use using new get').split(/\s+/));

export function tokens(text) {
    return [...new Set(String(text || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
        .split(/[^a-z0-9]+/).filter((t) => t.length >= 3 && !STOP.has(t)))];
}

const tagSet = (p) => new Set((p.tags || []).map((t) => String(t).toLowerCase()));

// Score other posts against `current`: shared tags x3, shared title words x1; newest
// wins a tie. Posts that share nothing are dropped. `current` itself is excluded by
// `key` (defaults to href, then slug).
export function relatedPosts(current, candidates, n = 5, key = (p) => p.href || p.slug) {
    const myTags = tagSet(current);
    const myWords = new Set(tokens(current.title));
    const me = key(current);
    return candidates
        .filter((p) => key(p) !== me)
        .map((p) => {
            let score = 0;
            for (const t of tagSet(p)) if (myTags.has(t)) score += 3;
            for (const w of tokens(p.title)) if (myWords.has(w)) score += 1;
            return { post: p, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score || (a.post.date < b.post.date ? 1 : a.post.date > b.post.date ? -1 : 0))
        .slice(0, n)
        .map((x) => x.post);
}

// Site pages from a keyword map ([{ href, title, keywords: [] }]) whose keywords match
// the post's tags or title words. Most matches first; none -> [].
export function relatedPages(current, pageMap, n = 3) {
    const words = new Set([...tagSet(current), ...tokens(current.title), ...(current.tags || []).flatMap((t) => tokens(t))]);
    return pageMap
        .map((page) => ({ page, score: page.keywords.filter((k) => words.has(String(k).toLowerCase())).length }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, n)
        .map((x) => x.page);
}

// ---- Headings ----

export function slugify(text) {
    const s = String(text || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return s || 'section';
}

// Returns slug(text) that is unique within this slugger: "x", "x-2", "x-3" ...
// `taken` seeds ids already used on the page.
export function createSlugger(taken = []) {
    const used = new Set(taken);
    return function unique(text) {
        const base = slugify(text);
        let id = base;
        for (let i = 2; used.has(id); i += 1) id = `${base}-${i}`;
        used.add(id);
        return id;
    };
}
