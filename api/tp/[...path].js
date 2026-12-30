module.exports = async function handler(req, res) {
  const { path, ...queryParams } = req.query;
  const token = process.env.TRAVELPAYOUTS_TOKEN || '';

  const apiPath = Array.isArray(path) ? path.join('/') : path;
  const targetUrl = new URL(`https://api.travelpayouts.com/${apiPath}`);

  Object.entries(queryParams).forEach(([k, v]) => {
    targetUrl.searchParams.set(k, Array.isArray(v) ? v[0] : v);
  });
  targetUrl.searchParams.set('token', token);

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    const response = await fetch(targetUrl.toString(), {
      headers: { 'Accept': 'application/json' },
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    res.status(500).json({ error: 'Proxy error', detail: String(err) });
  }
};
