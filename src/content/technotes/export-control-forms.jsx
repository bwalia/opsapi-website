import Figure, { Markers, Box, Table } from '@/components/Figure';

export const meta = {
    slug: 'export-control-forms',
    title: 'Export-control forms for an AI hardware shop',
    summary:
        'Selling data-centre GPUs means KYC, end-use and headquarters certifications. How OpsAPI ships them as form templates, publishes them for the shop, keeps links from answering for the customer, and what happens when a supplier revises its form.',
    date: '2026-12-20',
    tags: ['forms', 'compliance', 'export control', 'shop'],
    audience: 'developers and compliance teams',
    readMinutes: 6,
};

function Flow() {
    return (
        <svg viewBox="0 0 920 300" role="img" aria-labelledby="ecf-flow-t">
            <title id="ecf-flow-t">A compliance template is copied into a published form once; the shop finds it through the public catalogue and search</title>
            <Markers />
            <Box x={20} y={40} w={200} h={90} title="Template" lines={['questions, declaration', 'country lists']} variant="accent" />
            <line x1="220" y1="85" x2="318" y2="85" className="dg-line--accent" markerEnd="url(#ah-acc)" />
            <text x="269" y="74" textAnchor="middle" className="dg-small">copied once</text>
            <Box x={320} y={40} w={220} h={90} title="Published form" lines={['in the shop workspace', 'own copy of the text']} />
            <line x1="540" y1="70" x2="668" y2="50" className="dg-line" markerEnd="url(#ah)" />
            <line x1="540" y1="100" x2="668" y2="150" className="dg-line" markerEnd="url(#ah)" />
            <Box x={670} y={14} w={230} h={72} title="Catalogue" lines={['GET …/forms/catalog/{slug}']} variant="violet" />
            <Box x={670} y={114} w={230} h={72} title="Search" lines={['GET …/forms/search/{slug}?q=']} variant="violet" />

            <Box x={320} y={196} w={220} h={84} title="Customer answers" lines={['yes/no: never from a link', 'details: from # in the link']} variant="amber" />
            <line x1="430" y1="130" x2="430" y2="194" className="dg-line" markerEnd="url(#ah)" />
            <Box x={20} y={196} w={200} h={84} title="Template revised" lines={['new forms: new text', 'existing: update by hand']} variant="red" />
            <line x1="120" y1="130" x2="120" y2="194" className="dg-line--red" markerEnd="url(#ah-red)" />
        </svg>
    );
}

export default function Body() {
    return (
        <>
            <p>
                Data-centre GPUs fall under US export controls. Before a distributor will ship, a reseller has to
                collect paperwork from the customer: who they are, where the hardware will go, what it will be used
                for, and where the company and its parents are headquartered. The OpsAPI forms module ships that
                paperwork as ready-made templates, so a workspace that runs the AI hardware shop has it from the first
                deploy.
            </p>

            <h2>1. Twelve templates, one short code each</h2>
            <p>
                The templates follow the certifications that GPU suppliers ask resellers for, plus the US Government's
                own BIS-711 statement by ultimate consignee and purchaser. Each has a short code (<code>NV100</code>,{' '}
                <code>USBIS711</code> and so on) that search understands.
            </p>
            <Table
                head={['Kind of form', 'What it asks']}
                rows={[
                    ['KYC and due diligence', 'The customer and its ultimate parent, the deployment, the data centre, the workload, documents'],
                    ['End-use and end-user certification', 'The target application, export-control questions, the end user, the installation country'],
                    ['Advanced computing and headquarters certification', 'No export to restricted destinations; where the company and its parents are headquartered'],
                    ['End-user questionnaire', 'For an export licence application: end user, end use, security, items'],
                    ['BIS-711 statement', 'The US form, signed by the ultimate consignee and purchaser'],
                    ['Data centre and cloud attestations', 'Where the systems run and how the site is secured; who uses GPUs offered as a service and how access is controlled'],
                    ['Reseller undertaking', 'Who the reseller supplies next, and an undertaking to pass the export rules on'],
                    ['US-headquartered end user', 'For deliveries to Brazil, Indonesia, Malaysia, Singapore or Thailand: the end user, or its ultimate parent, is headquartered in the US'],
                ]}
            />
            <p>
                The restricted-country lists sit in one table in the templates file. Forms that follow the same US
                rules read the same list, and a supplier whose form has its own list gets its own entry.
            </p>

            <h2>2. Only for workspaces that sell the hardware</h2>
            <p>
                The templates are marked for the shop. A workspace sees them only if its deployment includes the shop
                module and it has at least one shop product. Everyone else's template list stays free of export-control
                forms they would never use.
            </p>

            <h2>3. Published without anyone creating them</h2>
            <p>
                In the workspaces named by <code>FORMS_SEED_NAMESPACES</code>, a migration creates and publishes one
                form per template, and an hourly job does the same for a template added later. It never makes a
                second form from a template and never touches one that already exists, so a form that staff
                unpublished or archived stays that way. The shop reads the links from a public catalogue, and a public
                search finds a form by code, supplier or meaning:
            </p>
            <pre><code>{`GET /api/v2/public/forms/catalog/{namespace_slug}
GET /api/v2/public/forms/search/{namespace_slug}?q=headquarters`}</code></pre>
            <p>
                Search tries an exact code first, then semantic search when a NebulaDB index is configured (given
                1.5 seconds to answer), and always a keyword ranking, so it works without NebulaDB. Each result says
                which of the three found it.
            </p>
            <Figure caption="The form is a copy of the template, made once. Customers reach it through the catalogue or search.">
                <Flow />
            </Figure>

            <h2>4. A link can fill in details, never a declaration</h2>
            <p>
                The shop's AI sales engineer sends customers a link with what it already knows, such as the company
                name, after <code>#</code> in the address. The browser never sends that part to a server, and the
                page removes it once read. Every yes/no question in a compliance form is marked so that no link can
                answer it, in the address or after the <code>#</code>. Whether a customer's parent company is
                headquartered in a restricted country is something they answer themselves.
            </p>

            <h2>5. When a supplier revises its form</h2>
            <p>
                Suppliers revise these certifications when the rules change. On 30 November 2026 one supplier's
                headquarters certification added Brazil, Indonesia, Malaysia, Singapore and Thailand to its restricted
                destinations, after a BIS rule of 19 November. Updating the template took one change and a test that
                checks the new countries are listed. The template is only half of it, though: a form copies the
                template's questions when it is created, so forms made before the change keep the old wording.
            </p>
            <Table
                head={['Form', 'After the template changes']}
                rows={[
                    ['Created from the template afterwards', 'Has the new text'],
                    ['Already published in a workspace', 'Keeps the old text until staff edit and republish it, or replace it'],
                    ['Already answered', 'Each answer stays tied to the published version the customer saw'],
                ]}
            />
            <p>
                That keeps a published form stable while customers fill it in, and every answer tied to the text it
                was given against. It also means a template revision comes with a step for each workspace that
                already has the form.
            </p>
        </>
    );
}
