import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    stages: [
        { duration: '10s', target: 20 },
        { duration: '20s', target: 50 },
        { duration: '10s', target: 0 },
    ],
};

export default function () {

    // 1. save a session for a test user
    const userId = 'test-user-1';
    const save = http.post("http://api:3000/session/save",
        JSON.stringify({ userId, data: { loggedIn: true } }),
        { headers: { 'Content-Type': 'application/json' } }
    );

    check(save, { 'session saved': r => r.status === 200 });

    // 2. read the session back
    const session = http.get(`http://api:3000/session/${userId}`);
    check(session, { 'session read': r => r.status === 200 });

    // 3. отримати каталог
    const catalog = http.get("http://api:3000/catalog");
    check(catalog, { 'catalog ok': r => r.status === 200 });

    sleep(0.5);
}
