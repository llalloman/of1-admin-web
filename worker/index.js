export default {
  async fetch(request, env) {
    const incoming = new URL(request.url);
    if (!incoming.pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    const target = new URL(incoming.pathname + incoming.search, env.BACKEND_URL);
    const upstreamRequest = new Request(target, request);
    upstreamRequest.headers.delete('host');
    return fetch(upstreamRequest);
  },
};