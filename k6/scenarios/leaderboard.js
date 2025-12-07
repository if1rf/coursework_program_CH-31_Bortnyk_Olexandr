import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    vus: 20,
    duration: '20s',
};

export default function () {
    const res = http.get("http://api:3000/leaderboard");

    check(res, { 'status ok': r => r.status === 200 });

    sleep(0.2);
}
