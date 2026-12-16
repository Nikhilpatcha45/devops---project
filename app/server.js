const http = require('node:http');
const os = require('node:os');

const VERSION = process.env.APP_VERSION || 'v1';
let requests = 0;

const IGNORED_ASSET_PATHS = new Set([
    '/favicon.ico',
    '/apple-touch-icon.png',
    '/apple-touch-icon-precomposed.png',
    '/robots.txt',
]);

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderLandingPage({ version, hostname, requestCount }) {
    const safeVersion = escapeHtml(version);
    const safeHost = escapeHtml(hostname);

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Hello DevOps! (${safeVersion})</title>
    <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%2338bdf8'/><path d='M10 17l4 4 8-10' stroke='white' stroke-width='3' fill='none' stroke-linecap='round' stroke-linejoin='round'/></svg>" />
    <style>
        :root {
            --bg: #0f172a;
            --card: #1e293b;
            --border: #334155;
            --text: #f8fafc;
            --muted: #94a3b8;
            --accent: #38bdf8;
            --ok: #22c55e;
        }
        * { box-sizing: border-box; }
        body {
            margin: 0;
            min-height: 100vh;
            display: grid;
            place-items: center;
            padding: 1.5rem;
            font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
            background: radial-gradient(circle at top, #1e293b 0%, var(--bg) 65%);
            color: var(--text);
        }
        main {
            width: 100%;
            max-width: 560px;
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 14px;
            padding: 2rem;
            box-shadow: 0 20px 45px rgba(0, 0, 0, 0.35);
        }
        .badge {
            display: inline-flex;
            align-items: center;
            gap: 0.45rem;
            padding: 0.25rem 0.7rem;
            border-radius: 999px;
            font-size: 0.8rem;
            font-weight: 600;
            background: rgba(34, 197, 94, 0.15);
            color: var(--ok);
            border: 1px solid rgba(34, 197, 94, 0.35);
        }
        .dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--ok);
        }
        h1 {
            margin: 1rem 0 0.4rem;
            font-size: 1.85rem;
            letter-spacing: -0.02em;
        }
        .subtitle {
            margin: 0 0 1.5rem;
            color: var(--muted);
            font-size: 0.95rem;
        }
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 0.85rem;
            margin-bottom: 1.5rem;
        }
        .stat {
            background: rgba(15, 23, 42, 0.65);
            border: 1px solid var(--border);
            border-radius: 10px;
            padding: 0.85rem 1rem;
        }
        .label {
            font-size: 0.75rem;
            text-transform: uppercase;
            letter-spacing: 0.06em;
            color: var(--muted);
            margin-bottom: 0.35rem;
        }
        .value {
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 0.95rem;
            word-break: break-all;
        }
        .links {
            display: flex;
            flex-wrap: wrap;
            gap: 0.75rem;
            padding-top: 1rem;
            border-top: 1px solid var(--border);
            font-size: 0.9rem;
        }
        a {
            color: var(--accent);
            text-decoration: none;
            padding: 0.35rem 0.75rem;
            border-radius: 8px;
            background: rgba(56, 189, 248, 0.1);
            border: 1px solid rgba(56, 189, 248, 0.25);
        }
        a:hover {
            background: rgba(56, 189, 248, 0.2);
        }
    </style>
</head>
<body>
    <main>
        <span class="badge"><span class="dot"></span>Service Online</span>
        <h1>Hello DevOps!</h1>
        <p class="subtitle">version=${safeVersion} &middot; host=${safeHost}</p>

        <section class="grid">
            <div class="stat">
                <div class="label">Version</div>
                <div class="value">${safeVersion}</div>
            </div>
            <div class="stat">
                <div class="label">Host</div>
                <div class="value">${safeHost}</div>
            </div>
            <div class="stat">
                <div class="label">Requests</div>
                <div class="value">${requestCount}</div>
            </div>
        </section>

        <nav class="links">
            <a href="/health">/health</a>
            <a href="/metrics">/metrics</a>
        </nav>
    </main>
</body>
</html>
`;
}

function handler(req, res) {
    if (req.url === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ status: 'ok' }));
    }

    if (req.url === '/metrics') {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        return res.end(`# TYPE app_requests_total counter
app_requests_total ${requests}
`);
    }

    if (IGNORED_ASSET_PATHS.has(req.url)) {
        res.writeHead(204);
        return res.end();
    }

    requests += 1;
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(
        renderLandingPage({
            version: VERSION,
            hostname: os.hostname(),
            requestCount: requests,
        })
    );
}

const server = http.createServer(handler);

if (require.main === module) {
    server.listen(3000, () => console.log('listening on port 3000'));
    process.on('SIGTERM', () => server.close(() => process.exit(0)));
}

module.exports = server;