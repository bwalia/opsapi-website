'use client';

import { useEffect, useRef, useState } from 'react';

// "On this page": links to the article's H2/H3 (ids are added on the server, so the
// links work without JS). With JS: smooth scroll, the hash updates, and the section
// in view is marked with aria-current.
export default function TableOfContents({ items, idPrefix = 'toc' }) {
    const [active, setActive] = useState(items[0]?.id);
    // After a click, keep the clicked item marked until that scroll has finished.
    const lock = useRef(null);

    useEffect(() => {
        const headings = items.map((i) => document.getElementById(i.id)).filter(Boolean);
        if (!headings.length || typeof IntersectionObserver === 'undefined') return undefined;
        const visible = new Map();
        const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        const observer = new IntersectionObserver((entries) => {
            for (const e of entries) visible.set(e.target.id, e.isIntersecting);
            if (lock.current) return;
            // At the very end the last headings can't reach the top band: mark the last one.
            if (atBottom()) { setActive(headings[headings.length - 1].id); return; }
            // The first heading in the top band wins; otherwise the last one scrolled past.
            const inView = headings.find((h) => visible.get(h.id));
            if (inView) { setActive(inView.id); return; }
            const passed = headings.filter((h) => h.getBoundingClientRect().top < 120);
            if (passed.length) setActive(passed[passed.length - 1].id);
        }, { rootMargin: '-80px 0px -60% 0px', threshold: 0 });
        headings.forEach((h) => observer.observe(h));
        return () => observer.disconnect();
    }, [items]);

    function onClick(e, id) {
        const el = document.getElementById(id);
        if (!el) return;
        e.preventDefault();
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        history.replaceState(null, '', `#${id}`);
        setActive(id);
        clearTimeout(lock.current);
        const release = () => { clearTimeout(lock.current); lock.current = null; window.removeEventListener('scrollend', release); };
        window.addEventListener('scrollend', release);
        lock.current = setTimeout(release, 1500);
        // Move focus for keyboard and screen-reader users without a second jump.
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
    }

    return (
        <ul className="sb-toc" id={`${idPrefix}-list`}>
            {items.map((i) => (
                <li key={i.id} className={i.level === 3 ? 'sb-toc__sub' : undefined}>
                    <a href={`#${i.id}`} onClick={(e) => onClick(e, i.id)}
                        aria-current={active === i.id ? 'true' : undefined}>{i.text}</a>
                </li>
            ))}
        </ul>
    );
}
