import http from 'node:http';
import https from 'node:https';

const backendUrl = process.env.BACKEND_URL;
if (!backendUrl) {
  throw new Error('BACKEND_URL no configurada');
}

const backend = new URL(backendUrl);
if (!['http:', 'https:'].includes(backend.protocol)) {
  throw new Error('BACKEND_URL debe usar HTTP o HTTPS');
}

const backendAuth = process.env.BACKEND_AUTH ??
  (backend.protocol === 'https:' ? 'cloud-run' : 'none');
if (!['cloud-run', 'none'].includes(backendAuth)) {
  throw new Error('BACKEND_AUTH debe ser cloud-run o none');
}

const transport = backend.protocol === 'https:' ? https : http;
const port = Number(process.env.PROXY_PORT ?? 8081);
let cachedToken = '';
let tokenExpires = 0;

async function getIdentityToken() {
  if (backendAuth === 'none') return '';
  if (cachedToken && Date.now() < tokenExpires) return cachedToken;

  const metadataUrl = new URL(
    'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity'
  );
  metadataUrl.searchParams.set('audience', backend.origin);

  const response = await fetch(metadataUrl, {
    headers: { 'Metadata-Flavor': 'Google' },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    throw new Error(`Error obteniendo identidad: ${response.status}`);
  }

  cachedToken = await response.text();
  tokenExpires = Date.now() + 45 * 60 * 1000;
  return cachedToken;
}

const server = http.createServer(async (req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('ok');
    return;
  }

  if (!req.url?.startsWith('/api/')) {
    res.writeHead(404);
    res.end();
    return;
  }

  try {
    const token = await getIdentityToken();
    const target = new URL(req.url, backend);
    const headers = { ...req.headers, host: backend.host };
    delete headers.connection;
    delete headers['proxy-authorization'];
    delete headers['transfer-encoding'];
    delete headers['x-serverless-authorization'];
    if (token) headers['x-serverless-authorization'] = `Bearer ${token}`;

    const upstream = transport.request(target, {
      method: req.method,
      headers,
      timeout: 240000,
    }, upstreamResponse => {
      const responseHeaders = { ...upstreamResponse.headers };
      delete responseHeaders.connection;
      delete responseHeaders['transfer-encoding'];
      res.writeHead(upstreamResponse.statusCode ?? 502, responseHeaders);
      upstreamResponse.pipe(res);
    });

    upstream.on('timeout', () => upstream.destroy(new Error('Tiempo de espera agotado')));
    upstream.on('error', error => {
      console.error('Error comunicando con Django:', error.message);
      if (!res.headersSent) {
        res.writeHead(502);
        res.end('Error comunicando con Django');
      } else {
        res.destroy();
      }
    });

    req.pipe(upstream);
  } catch (error) {
    console.error('Error de proxy:', error.message);
    res.writeHead(502);
    res.end('No se pudo autenticar la solicitud');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Proxy API escuchando en 127.0.0.1:${port}`);
});
