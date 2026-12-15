'use client';

import Link from 'next/link';
import { useState } from 'react';
import { monthName } from '@/lib/blog-archive';

// Years (newest first) with their months. The year and month labels are links to the
// archive; the chevron button opens or closes the month list.
export default function ArchiveTree({ tree, archiveBase, openYear, idPrefix }) {
    const [open, setOpen] = useState(() => new Set(openYear ? [openYear] : []));
    const toggle = (y) => setOpen((prev) => {
        const next = new Set(prev);
        if (next.has(y)) next.delete(y); else next.add(y);
        return next;
    });

    return (
        <ul className="sb-tree">
            {tree.map(({ year, count, months }) => {
                const isOpen = open.has(year);
                const listId = `${idPrefix}-y${year}`;
                return (
                    <li key={year}>
                        <div className="sb-row">
                            <button type="button" className="sb-chevron" aria-expanded={isOpen} aria-controls={listId}
                                onClick={() => toggle(year)} aria-label={`${isOpen ? 'Hide' : 'Show'} months in ${year}`}>
                                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
                            </button>
                            <Link href={`${archiveBase}${year}/`} className="sb-link">{year}</Link>
                            <span className="sb-count" aria-label={`${count} ${count === 1 ? 'post' : 'posts'}`}>{count}</span>
                        </div>
                        <ul id={listId} className="sb-months" hidden={!isOpen}>
                            {months.map(({ month, mm, count: c }) => (
                                <li key={mm} className="sb-row">
                                    <Link href={`${archiveBase}${year}/${mm}/`} className="sb-link">{monthName(month)}</Link>
                                    <span className="sb-count" aria-label={`${c} ${c === 1 ? 'post' : 'posts'}`}>{c}</span>
                                </li>
                            ))}
                        </ul>
                    </li>
                );
            })}
        </ul>
    );
}
