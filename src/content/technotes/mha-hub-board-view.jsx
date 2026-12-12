import Figure, { Markers, Box, Table } from '@/components/Figure';

export const meta = {
    slug: 'mha-hub-board-view',
    title: 'MHA Hub: a board view where every number opens its proof',
    summary:
        'How the social housing module answers "are our homes safe, legal and getting greener?" in under a minute, then lets anyone click a figure to see the rule, the source and the records behind it. Also: a certificate Gantt chart, Awaab’s Law deadline tracks, whole-package retrofit planning, and one AI service that keeps private data off the cloud.',
    date: '2026-12-12',
    tags: ['housing', 'compliance', 'ai', 'dashboards'],
    audience: 'product owners, board members and developers',
    readMinutes: 7,
};

function ProofChain() {
    return (
        <svg viewBox="0 44 940 112" role="img" aria-labelledby="hub-proof-t">
            <title id="hub-proof-t">A figure opens a drawer with three steps: the rule, the source and the records, which can be downloaded as CSV</title>
            <Markers />
            <Box x={10} y={64} w={170} h={72} title="A figure" lines={['e.g. 96.6% of', 'safety checks in date']} variant="accent" />
            <line x1="180" y1="100" x2="223" y2="100" className="dg-line--accent" markerEnd="url(#ah-acc)" />
            <Box x={225} y={64} w={200} h={72} title="1. The rule" lines={['what it means, the law', 'and the sum']} />
            <line x1="425" y1="100" x2="468" y2="100" className="dg-line" markerEnd="url(#ah)" />
            <Box x={470} y={64} w={200} h={72} title="2. The source" lines={['which system, how fresh']} />
            <line x1="670" y1="100" x2="713" y2="100" className="dg-line" markerEnd="url(#ah)" />
            <Box x={715} y={64} w={215} h={72} title="3. The records" lines={['each certificate or job,', 'searchable, CSV']} variant="violet" />
        </svg>
    );
}

function AiRouting() {
    return (
        <svg viewBox="0 0 940 230" role="img" aria-labelledby="hub-ai-t">
            <title id="hub-ai-t">One AI service tries the landlord&apos;s office model, then Azure, then a built-in writer; private requests skip Azure, and a guard checks every number</title>
            <Markers />
            <Box x={20} y={80} w={180} h={70} title="Major AI request" lines={['task, facts, prompt,', 'private or not']} variant="accent" />
            <line x1="200" y1="115" x2="268" y2="40" className="dg-line--accent" markerEnd="url(#ah-acc)" />
            <line x1="200" y1="115" x2="268" y2="115" className="dg-line--accent" markerEnd="url(#ah-acc)" />
            <line x1="200" y1="115" x2="268" y2="190" className="dg-line--accent" markerEnd="url(#ah-acc)" />
            <Box x={270} y={12} w={230} h={56} title="1. Office model" lines={['in the landlord’s own network']} />
            <Box x={270} y={87} w={230} h={56} title="2. Azure model" lines={['never for private requests']} />
            <Box x={270} y={162} w={230} h={56} title="3. Built-in writer" lines={['words the facts itself']} />
            <line x1="500" y1="40" x2="598" y2="105" className="dg-line" markerEnd="url(#ah)" />
            <line x1="500" y1="115" x2="598" y2="115" className="dg-line" markerEnd="url(#ah)" />
            <line x1="500" y1="190" x2="598" y2="125" className="dg-line" markerEnd="url(#ah)" />
            <Box x={600} y={80} w={320} h={70} title="Number guard" lines={['an answer with a number that is not', 'in the facts is dropped; next one tried']} variant="violet" />
        </svg>
    );
}

export default function Body() {
    return (
        <>
            <p>
                A housing association board has three questions: are our homes safe, are we getting greener, and are
                we looking after our tenants? The answers usually sit in a dozen systems and a fifty-page pack. MHA Hub
                is a set of dashboard pages in OpsAPI&apos;s social housing module that answers them on one screen, then
                lets anyone click a number to see exactly where it came from. It is built for the demo landlord, Major
                Housing Association, on invented data, with about 200 homes today and a switch to show 1,000 or 10,000.
            </p>

            <h2>Ten seconds, then the proof</h2>
            <p>
                The overview opens with four rings: safety checks in date, homes at EPC C or better, tenant
                satisfaction and open urgent cases. Under them, Major AI writes three sentences for the board, and a
                list called &ldquo;What needs you today&rdquo; ranks the work by risk to people first, then by legal
                deadline: a lift out of service in a tower block, a damp case about to miss its Awaab&apos;s Law
                deadline, homes without a valid gas certificate.
            </p>
            <p>
                Every figure on every screen is clickable. It opens a drawer that walks through the same three steps
                each time, so a board member, an auditor or a regulator can check a number without asking anyone.
            </p>
            <Figure caption="The proof drawer. Each figure carries its meaning, the rule or law behind it, the sum, the source and the records it was counted from." minWidth={760}>
                <ProofChain />
            </Figure>

            <h2>Charts that compliance teams actually use</h2>
            <Table
                head={['Chart', 'What it answers']}
                rows={[
                    ['Certificate horizon', 'A Gantt chart of each home’s certificates over 28 months: green while valid, amber in the last 30 days, hatched red where a home went without one, and a line for today. The number of home-days without a valid certificate is shown under it.'],
                    ['Awaab’s Law deadline track', 'For each open damp and mould case: investigate within 10 working days, written summary within 3, safety work started within 5, further work within 12 weeks. Each step is marked met, missed or upcoming against today.'],
                    ['Assurance strip', 'One small cell per safety check, grouped by block, so the whole portfolio fits in a few lines and the gaps stand out.'],
                    ['Risk heat map', 'Homes by likelihood and impact of harm, with the reasons for each home.'],
                    ['Decent Homes by block, TSMs year on year', 'The four parts of the Decent Homes Standard, and the Tenant Satisfaction Measures this year against last.'],
                ]}
            />
            <p>
                Colour is used only for state (in date, due soon, at risk), never for decoration, and every chart has
                a label that says what it shows in words.
            </p>

            <h2>Repairs with photos and signatures</h2>
            <p>
                The repairs page shows first-time fix, average days to fix and the on-time rate with their trends, a
                live board of open jobs by stage, and the jobs fixed in the last seven days with the contractor&apos;s
                photos and the tenant&apos;s signature. Supplier scorecards combine on-time, first-time fix and checks in
                date. When something serious fails, such as a lift, the page shows the timeline: when the sensor raised
                it, when Major AI called the contractor, and when the tenants who need assisted access were contacted.
            </p>

            <h2>Retrofit as whole packages</h2>
            <p>
                Ranking single measures by savings per pound always puts the cheapest one first, so a planner fills up
                with heating controls. MHA Hub plans one whole package per home instead: the cheapest set of measures
                that takes it to EPC C, or B if it is already C. Insulation goes first, so a heat pump is only offered
                with all the insulation the home can still take, and work already done is left out. Homes below C come
                first, then everything is ranked by the carbon and bills the package saves over its life for each pound
                spent. A budget slider shows the EPC spread each year to 2030, and says plainly when a home needs a
                whole-house survey rather than more money.
            </p>

            <h2>One AI service, three modes</h2>
            <p>
                The AI is called Major AI. It sits behind one service, so the landlord can run it on a model in its own
                office, on its Azure tenancy, or both. A request marked private never goes to Azure. Whatever model
                answers, a guard drops any reply containing a number that isn&apos;t in the facts it was given, and if no
                model is available a built-in writer puts the facts into sentences itself.
            </p>
            <Figure caption="The AI never calculates a figure. Rules work out the facts; the model only words them." minWidth={760}>
                <AiRouting />
            </Figure>
            <p>
                Each area has its own mode, shown on every screen: in Pilot the AI suggests, in CoPilot it drafts and a
                person approves, in AutoPilot it acts and records what it did. The repairs page lists every AutoPilot
                action with the rule it followed, and staff can keep or correct each one.
            </p>

            <h2>Reports, and a tenant app</h2>
            <p>
                The report builder mixes any of the sections into a branded board, ESG or regulator report with a
                Major AI summary on top, exports CSV or PDF, and has a tenant-safe view with no costs or private data.
                Each home has an evidence pack: every certificate for the home and its block, with the date, engineer,
                photos and signature, ready to print. The tenant app shows the same data from the tenant&apos;s side:
                their next safety check with a time to pick, their repairs, and a way to report a repair with a photo.
            </p>

            <h2>Shaped like Dynamics</h2>
            <p>
                The records are shaped like Microsoft Dataverse tables, as the landlord is moving to Dynamics 365, and
                read from a PostgreSQL cache. The housing module already publishes its data in that shape through a
                read-only OData feed, which is where live figures would come from. Every person, home and figure in
                the demo is invented.
            </p>
        </>
    );
}
