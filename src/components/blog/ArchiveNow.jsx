'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { currentPeriods, formatMonth, weekLabel } from '@/lib/blog-archive';

// "This week" and "This month". The site is a static export, so the build fills in
// the values for its own date and the browser recomputes them for today.
export default function ArchiveNow({ dates, archiveBase, initial }) {
    const [now, setNow] = useState(initial);
    useEffect(() => {
        setNow(currentPeriods(dates.map((date) => ({ date })), new Date()));
    }, [dates]);

    const { week, month } = now;
    const weekText = weekLabel(week.start);
    const monthText = formatMonth(month.year, month.month);
    const count = (n) => <span className="sb-count" aria-label={`${n} ${n === 1 ? 'post' : 'posts'}`}>{n}</span>;
    return (
        <dl className="sb-now">
            <div className="sb-row">
                <dt>This week</dt>
                <dd>
                    {week.count ? <Link href={`${archiveBase}week/${week.start}/`} className="sb-link">{weekText}</Link> : <span className="sb-plain">{weekText}</span>}
                    {count(week.count)}
                </dd>
            </div>
            <div className="sb-row">
                <dt>This month</dt>
                <dd>
                    {month.count ? <Link href={`${archiveBase}${month.year}/${month.mm}/`} className="sb-link">{monthText}</Link> : <span className="sb-plain">{monthText}</span>}
                    {count(month.count)}
                </dd>
            </div>
        </dl>
    );
}
