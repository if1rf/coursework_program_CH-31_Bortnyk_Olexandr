import http from 'k6/http';
import { check, sleep } from 'k6';
import { randomItem } from '../helpers.js';

export const options = {
    vus: 50,
    duration: '30s',
};

const PRODUCTS = Array.from({ length: 100 }, (_, i) => i + 1);

export default function () {
    const id = randomItem(PRODUCTS);
    const res = http.get(`http://api:3000/catalog/${id}?cache=true`);

    check(res, { 'status 200': r => r.status === 200 });

    sleep(0.3);
}
