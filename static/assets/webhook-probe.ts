// Node 24+: node webhook-probe.ts. For an isolated container network, set HOST=0.0.0.0.
// One synthetic operation per route. Restart to reset. Production deduplication must be durable.
import { createServer } from 'node:http';

type Trial = { attempts: number; ledger: string[] };
const trials = new Map<string, Trial>([
  ['/before', { attempts: 0, ledger: [] }],
  ['/after', { attempts: 0, ledger: [] }],
]);

const host = process.env.HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? 8081);
const server = createServer(async (request, response) => {
  const route = request.url ?? '';
  const trial = trials.get(route);
  if (request.method !== 'POST' || !trial) {
    response.writeHead(404).end();
    return;
  }

  let body = '';
  request.setEncoding('utf8');
  try {
    for await (const chunk of request) {
      body += chunk;
      if (body.length > 256) throw new Error();
    }
    const message = JSON.parse(body);
    if (message?.operation !== 'demo-001' || message?.units !== 1) throw new Error();
  } catch {
    response.writeHead(400).end();
    return;
  }

  const key = 'demo-001';
  const attempt = ++trial.attempts;
  const disconnect = attempt === 1;
  let action = 'dropped before write';
  if (route === '/after' || !disconnect) {
    if (!trial.ledger.includes(key)) {
      trial.ledger.push(key);
      action = 'applied';
    } else {
      action = 'duplicate skipped';
    }
  }
  console.log(JSON.stringify({ timestamp: new Date().toISOString(), route, key, attempt, action, units: trial.ledger.length,
    response: disconnect ? 'no response' : 204 }));
  if (disconnect) response.destroy();
  else response.writeHead(204).end();
});

server.listen(port, host, () => {
  const address = server.address();
  if (address && typeof address !== 'string') console.log(`Listening on ${host}:${address.port}`);
});
