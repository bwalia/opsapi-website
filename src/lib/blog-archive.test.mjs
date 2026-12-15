// node --test src/lib  (npm test)
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
    weekStart, buildArchiveTree, recentWeeks, allWeeks, currentPeriods, filterPosts, paginate,
    relatedPosts, relatedPages, slugify, createSlugger, formatDay, formatMonth, weekLabel,
} from './blog-archive.js';
import { withHeadingIds } from './article-headings.js';

const P = (slug, date, tags = [], title = slug) => ({ slug, date, tags, title, href: `/blog/${slug}/` });

test('weekStart: weeks start on Monday (UTC)', () => {
    assert.equal(weekStart('2026-12-14'), '2026-12-14'); // Monday
    assert.equal(weekStart('2026-12-20'), '2026-12-14'); // Sunday belongs to the week before
    assert.equal(weekStart('2026-12-15'), '2026-12-14');
    assert.equal(weekStart('2027-01-01'), '2026-12-28'); // across a year
    assert.equal(weekStart('2024-03-03'), '2024-02-26'); // across a leap February
    assert.equal(weekStart(new Date(Date.UTC(2026, 11, 16, 23, 59))), '2026-12-14');
});

test('labels are always day-month-year', () => {
    assert.equal(formatDay('2026-12-14'), '14 Dec 2026');
    assert.equal(weekLabel('2026-12-14'), 'Week of 14 Dec 2026');
    assert.equal(formatMonth(2026, 12), 'December 2026');
});

const posts = [
    P('a', '2026-12-12'), P('b', '2026-12-11'), P('c', '2026-10-29'), P('d', '2026-10-28'),
    P('e', '2026-10-28'), P('f', '2025-01-05'),
];

test('buildArchiveTree counts years and months, newest first, only with posts', () => {
    const tree = buildArchiveTree(posts);
    assert.deepEqual(tree, [
        { year: 2026, count: 5, months: [{ month: 12, mm: '12', count: 2 }, { month: 10, mm: '10', count: 3 }] },
        { year: 2025, count: 1, months: [{ month: 1, mm: '01', count: 1 }] },
    ]);
    assert.equal(tree.reduce((s, y) => s + y.count, 0), posts.length);
});

test('recentWeeks returns the last n weeks that have posts', () => {
    assert.deepEqual(recentWeeks(posts, 4), [
        { start: '2026-12-07', count: 2 }, { start: '2026-10-26', count: 3 }, { start: '2024-12-30', count: 1 },
    ]);
    assert.equal(recentWeeks(posts, 1).length, 1);
    assert.equal(allWeeks(posts).reduce((s, w) => s + w.count, 0), posts.length);
});

test('currentPeriods counts this week and month', () => {
    const now = currentPeriods(posts, new Date(Date.UTC(2026, 11, 13)));
    assert.deepEqual(now.week, { start: '2026-12-07', count: 2 });
    assert.deepEqual(now.month, { year: 2026, month: 12, mm: '12', count: 2 });
    const empty = currentPeriods(posts, new Date(Date.UTC(2026, 11, 15)));
    assert.equal(empty.week.count, 0);
});

test('filterPosts and paginate', () => {
    assert.deepEqual(filterPosts(posts, { year: '2026', month: '10' }).map((p) => p.slug), ['c', 'd', 'e']);
    assert.deepEqual(filterPosts(posts, { week: '2026-12-07' }).map((p) => p.slug), ['a', 'b']);
    assert.equal(filterPosts(posts, {}).length, 6);
    const pg = paginate(posts, 2, 4);
    assert.equal(pg.pages, 2);
    assert.equal(pg.items.length, 2);
    assert.equal(paginate([], 1, 10).pages, 1);
});

test('relatedPosts scores tags x3 and title words x1, excludes current, drops zero', () => {
    const cur = P('cur', '2026-10-28', ['sso', 'security'], 'Single sign-on for every app');
    const list = [
        cur,
        P('tag2', '2026-01-01', ['sso', 'security'], 'Unrelated words'), // 6
        P('tag1-old', '2025-01-01', ['sso'], 'Something'), // 3
        P('tag1-new', '2026-05-01', ['security'], 'Other'), // 3, newer wins tie
        P('word', '2026-06-01', ['x'], 'Sign-on details'), // 1: shares the title word "sign"
        P('none', '2026-12-01', ['kubernetes'], 'Helm charts'),
    ];
    const r = relatedPosts(cur, list, 5).map((p) => p.slug);
    assert.deepEqual(r, ['tag2', 'tag1-new', 'tag1-old', 'word']);
    assert.ok(!r.includes('cur') && !r.includes('none'));
    assert.deepEqual(relatedPosts(P('lonely', '2026-01-01', ['zzz'], 'Qqq'), list), []);
});

test('relatedPages matches keywords against tags and title words only', () => {
    const map = [{ href: '/demo/', title: 'Demo', keywords: ['sso', 'demo'] }, { href: '/tax/', title: 'Tax', keywords: ['hmrc'] }];
    assert.deepEqual(relatedPages({ title: 'Try the demo', tags: ['sso'] }, map).map((p) => p.href), ['/demo/']);
    assert.deepEqual(relatedPages({ title: 'Nothing here', tags: [] }, map), []);
});

test('slugify and de-duplication', () => {
    assert.equal(slugify('The CMS “website update” webhook'), 'the-cms-website-update-webhook');
    assert.equal(slugify("1. Keep real people out of view"), '1-keep-real-people-out-of-view');
    assert.equal(slugify('Café & crème'), 'cafe-creme');
    assert.equal(slugify('!!!'), 'section');
    const s = createSlugger(['taken']);
    assert.deepEqual(['Try it', 'Try it', 'Try it', 'Taken'].map(s), ['try-it', 'try-it-2', 'try-it-3', 'taken-2']);
});

test('withHeadingIds adds ids to h2/h3, keeps existing ids, builds the toc', () => {
    const tree = h(Fragment, null,
        h('p', null, 'Intro'),
        h('h2', null, 'Try it'),
        h('div', null, h('h3', null, 'Using ', h('code', null, 'curl'))),
        h('h2', { id: 'custom' }, 'Kept'),
        h('figure', { id: 'try-it-2' }),
        h('h2', null, 'Try it'),
        h('h4', null, 'Not in toc'));
    const { tree: out, toc } = withHeadingIds(tree);
    assert.deepEqual(toc, [
        { id: 'try-it', text: 'Try it', level: 2 },
        { id: 'using-curl', text: 'Using curl', level: 3 },
        { id: 'custom', text: 'Kept', level: 2 },
        { id: 'try-it-3', text: 'Try it', level: 2 },
    ]);
    const html = renderToStaticMarkup(out);
    assert.match(html, /<h2 id="try-it">Try it<\/h2>/);
    assert.match(html, /<h3 id="using-curl">Using <code>curl<\/code><\/h3>/);
    assert.match(html, /<h2 id="try-it-3">/);
    assert.match(html, /<h4>Not in toc<\/h4>/);
});
