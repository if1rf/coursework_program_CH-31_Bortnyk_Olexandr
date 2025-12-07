import http from 'k6/http';
import { check, sleep } from 'k6';

export function randomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

export function getJSON(url) {
    const res = http.get(url);
    check(res, { 'status 200': r => r.status === 200 });
    return res.json();
}
