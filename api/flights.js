module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') { res.status(200).end(); return; }

  const { endpoint, ...queryParams } = req.query;
  const token = process.env.TRAVELPAYOUTS_TOKEN || '';

  const endpoints = {
    v3:     'https://api.travelpayouts.com/aviasales/v3/prices_for_dates',
    matrix: 'https://api.travelpayouts.com/v2/prices/month-matrix',
  };

  const targetBase = endpoints[endpoint];
  if (!targetBase) {
    res.status(400).json({ error: 'Unknown endpoint: ' + endpoint });
    return;
  }

  const targetUrl = new URL(targetBase);
  Object.entries(queryParams).forEach(([k, v]) => {
    targetUrl.searchParams.set(k, Array.isArray(v) ? v[0] : v);
  });
  targetUrl.searchParams.set('token', token);

  try {
    const response = await fetch(targetUrl.toString(), {
      headers: { Accept: 'application/json' },
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    res.status(500).json({ error: 'Proxy error', detail: String(err) });
  }
};
