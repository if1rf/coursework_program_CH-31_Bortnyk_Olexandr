import http from 'k6/http';
import { check, sleep } from 'k6';
import { uuidv4 } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';

export const options = {
  vus: 20,
  duration: '20s',
};

export default function () {
  const id = Math.floor(Math.random() * 1e9);
  const payload = JSON.stringify({
    id,
    name: `product-${id}`,
    price: Math.round(Math.random() * 10000) / 100,
    category: 'k6-insert',
    created_at: new Date().toISOString(),
  });

  const res = http.post('http://127.0.0.1:3000/catalog', payload, { headers: { 'Content-Type': 'application/json' } });
  check(res, {
    'inserted or accepted': (r) => r.status === 201 || r.status === 200,
  });
  sleep(0.05);
}