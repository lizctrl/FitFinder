import { createServer } from 'node:http';
import handler from './workout.mjs';

const port = Number(process.env.AI_PORT || 8787);
createServer((req, res) => {
  if (req.url !== '/api/workout') { res.statusCode = 404; res.end(); return; }
  handler(req, res).catch(() => { if (!res.headersSent) res.writeHead(500); res.end(); });
}).listen(port, '127.0.0.1', () => console.info(`FitFinder AI gateway http://127.0.0.1:${port}`));
