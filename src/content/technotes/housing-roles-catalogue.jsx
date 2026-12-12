import Figure, { Markers, Box, Table } from '@/components/Figure';

export const meta = {
    slug: 'housing-roles-catalogue',
    title: 'Twelve roles from one file: role-based access in Major Housing AI',
    summary:
        'How the social housing module gives each member of staff their own menu, start page and figures, keeps the contact centre out of the resident record, and tests every login against the same catalogue the access pack is printed from.',
    date: '2026-12-11',
    tags: ['rbac', 'housing', 'ai', 'testing'],
    audience: 'developers and product owners',
    readMinutes: 8,
};

function OneSource() {
    return (
        <svg viewBox="0 0 940 330" role="img" aria-labelledby="hrc-src-t">
            <title id="hrc-src-t">The role catalogue feeds the seed, the rights test, the access pack, the API and the dashboard tests</title>
            <Markers />
            <Box x={20} y={128} w={210} h={74} title="lib/housing/roles.lua" lines={['roles, rights, logins,', 'landing pages, touch points']} variant="accent" />

            <line x1="230" y1="165" x2="318" y2="40" className="dg-line--accent" markerEnd="url(#ah-acc)" />
            <line x1="230" y1="165" x2="318" y2="120" className="dg-line--accent" markerEnd="url(#ah-acc)" />
            <line x1="230" y1="165" x2="318" y2="200" className="dg-line--accent" markerEnd="url(#ah-acc)" />
            <line x1="230" y1="165" x2="318" y2="282" className="dg-line--accent" markerEnd="url(#ah-acc)" />

            <Box x={320} y={14} w={250} h={54} title="Seed" lines={['one login per person, real rights']} />
            <Box x={320} y={94} w={250} h={54} title="API: GET /me" lines={['role, start page, views']} />
            <Box x={320} y={174} w={250} h={54} title="Access pack PDF" lines={['every role and touch point']} />
            <Box x={320} y={256} w={250} h={54} title="mha-roles.json" lines={['the catalogue as JSON']} variant="violet" />

            <line x1="570" y1="283" x2="638" y2="200" className="dg-line" markerEnd="url(#ah)" />
            <line x1="570" y1="283" x2="638" y2="283" className="dg-line" markerEnd="url(#ah)" />
            <Box x={640} y={170} w={290} h={60} title="API sweep" lines={['20 logins x 15 touch points']} />
            <Box x={640} y={254} w={290} h={60} title="Dashboard tests" lines={['menu, refused page, start page']} />
            <Box x={640} y={60} w={290} h={70} title="Rights test" lines={['every route against', 'every role, no route without a right']} />
            <line x1="570" y1="41" x2="638" y2="90" className="dg-line" markerEnd="url(#ah)" />
        </svg>
    );
}

export default function Body() {
    return (
        <>
            <p>
                Major Housing AI is OpsAPI&apos;s social housing module: a landlord&apos;s homes, tenancies, rent and
                Universal Credit schedules, repairs, safety checks, contact centre and governance. A housing association
                has very different people using one system. The chief executive wants to know where the business is;
                a contact centre adviser takes calls and should never browse a resident&apos;s file; the compliance
                officer chases gas and fire checks but shouldn&apos;t be the one signing them off. This note explains
                how the module gives each of them their own view, and how we make sure it stays that way.
            </p>

            <h2>Rights split by what people actually do</h2>
            <p>
                OpsAPI permissions are <code>module.action</code> per workspace, with <code>manage</code> meaning
                everything. A single <code>housing</code> module was too coarse, so the rights are split into ten:
                <code>housing</code>, <code>housing_residents</code> (the resident record), <code>housing_contact</code>{' '}
                (calls, inbox, caller check), <code>housing_cases</code>, <code>housing_repairs</code>,{' '}
                <code>housing_compliance</code>, <code>housing_income</code>, <code>housing_governance</code>,{' '}
                <code>housing_reports</code> and <code>housing_admin</code>. Every staff route declares the one right
                it needs. A few rules fall out of that directly:
            </p>
            <ul>
                <li>An adviser has the contact centre but not the resident record, so they can log a call, check a caller and raise a repair without opening anyone&apos;s file.</li>
                <li>The compliance officer books checks and records results; signing off a certificate needs <code>housing_compliance</code> manage, which only the head of compliance has.</li>
                <li>Posting a rent journal needs a second person with finance rights: whoever prepared it is refused.</li>
                <li>Resident and contractor portal logins get <code>403 HOUSING_PORTAL_ONLY</code> on every staff route.</li>
            </ul>

            <h2>One catalogue, read by everything</h2>
            <p>
                The twelve staff roles live in a single Lua file, with each role&apos;s rights, start page, Business
                Health view, the invented demo logins and the touch points (pages and portals) a person can use. The
                seed, the API, the printed access pack and the tests all read it, so they can&apos;t disagree.
            </p>
            <Figure caption="The catalogue is also written out as JSON for the tests that don't run in Lua; a test fails if that copy is out of date." minWidth={760}>
                <OneSource />
            </Figure>

            <h2>What each role sees</h2>
            <p>
                <code>GET /api/v2/housing/me</code> returns the person&apos;s role, start page and the Business Health
                views they may open. The dashboard menu shows only pages their rights open. A page outside the role
                says so, names their manager, and offers a link to their own start page, rather than failing with a
                screen of errors.
            </p>
            <Table
                head={['Role', 'Starts on', 'Business Health']}
                rows={[
                    ['Chief Executive, Director of Operations, Finance Director', 'Business Health', 'the whole business'],
                    ['Governance and Company Secretary', 'Governance', 'the whole business'],
                    ['Head of Compliance', 'Compliance reports', 'the whole business'],
                    ['Compliance Officer', 'Compliance reports', 'compliance'],
                    ['Income Officer', 'Income', 'finance'],
                    ['Finance Manager', 'Income', 'the whole business'],
                    ['Repairs Coordinator', 'Work orders', 'repairs'],
                    ['Customer Service Lead', 'Contact centre', 'repairs and contact'],
                    ['Contact Centre Adviser', 'Contact centre', 'contact'],
                    ['Housing Officer', 'Tasks', 'none (works their own patch)'],
                ]}
            />

            <h2>Business Health: AI that only words the facts</h2>
            <p>
                Leaders start on a Business Health page: a tile per measure (rent collected, arrears, repairs on time,
                safety checks in date, complaints, damp and mould cases, empty homes) with red, amber or green against a target, a
                12-week trend, and a short briefing. The figures come from a weekly snapshot table; the demo&apos;s
                earlier weeks are invented and labelled as demo history.
            </p>
            <p>
                The briefing is written by the model, but the model never calculates anything. Plain rules first decide
                the facts: what moved, by how much, what is off target. The model is asked to put those into
                sentences, and a guard then drops any sentence containing a number or a link that isn&apos;t in the
                facts. If the model is unavailable, the rules&apos; own wording is shown instead. A view opens with{' '}
                <code>housing_reports</code> read, or for someone&apos;s own area when they can work in it and read
                every measure in it.
            </p>

            <h2>Compliance reports</h2>
            <p>
                The compliance officer starts on a reports page: position by stream (gas, electrical, fire, water,
                asbestos, lifts and the rest), overdue and failed checks with the next step for each, remedial actions
                by age and severity, what falls due in the next 13 weeks, certificates waiting for review, by building
                with higher-risk buildings first, and contractor performance. Each report downloads as CSV or a branded
                PDF, and a board pack puts the position, remedials and AI summary in one PDF. Every download is written
                to the audit log with its filters.
            </p>

            <h2>Testing every login, not a sample</h2>
            <Table
                head={['Test', 'What it proves']}
                rows={[
                    ['Rights test (pure Lua)', 'Every staff route needs a right; a new route without one fails the build. Each role reaches, and is refused, what the catalogue promises.'],
                    ['API sweep (real stack, 1,700 seeded homes)', 'All 20 demo logins sign in; /me matches the catalogue; each of 15 touch points answers 200 exactly where the catalogue says and 403 everywhere else.'],
                    ['Dashboard tests (Cypress)', 'One test per role, generated from the catalogue: which menu items show, the refused-page message and the start-page link.'],
                    ['Docs', 'The role-by-rights and route-by-right tables are generated from the code, and the test run fails if they are stale.'],
                ]}
            />
            <p>
                Adding a role is one entry in the catalogue. The seed creates its login, the access pack prints it,
                and the sweep and the dashboard tests cover it without anyone writing a new test.
            </p>

            <h2>Try it</h2>
            <p>
                The demo at <a href="https://mha-ai.fictionally.org">mha-ai.fictionally.org</a> runs the module with
                an invented association; every person, home and figure in it is made up. Its Demo page lists every
                login with what it can use, and &ldquo;Sign in as&rdquo; is an ordinary sign-in: no token is ever
                issued on someone else&apos;s behalf.
            </p>
        </>
    );
}
