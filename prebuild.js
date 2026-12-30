const fs = require('fs');

const token = process.env['TRAVELPAYOUTS_TOKEN'] || '';

const content = `export const environment = {
  production: true,
  travelpayouts: { token: '${token}' },
  amadeus: { clientId: '', clientSecret: '', baseUrl: 'https://test.api.amadeus.com' },
  openTripMap: { apiKey: '', baseUrl: 'https://api.opentripmap.com/0.1/en' },
  overpass: { baseUrl: 'https://overpass-api.de/api/interpreter' },
  nominatim: { baseUrl: 'https://nominatim.openstreetmap.org' },
  wikipedia: { baseUrl: 'https://vi.wikipedia.org/api/rest_v1' },
};
`;

fs.mkdirSync('src/environments', { recursive: true });
fs.writeFileSync('src/environments/environment.ts', content);
fs.writeFileSync('src/environments/environment.prod.ts', content);
console.log('environment.ts generated.');
