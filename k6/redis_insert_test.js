import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 30,
  duration: '20s',
};

export default function () {
  // leaderboard update (writes into Redis via API)
  const userId = `user-${Math.floor(Math.random() * 1000000)}`;
  const score = Math.floor(Math.random() * 10000);
  const res1 = http.post('http://localhost:3000/leaderboard/update', JSON.stringify({ userId, score }), { headers: { 'Content-Type': 'application/json' } });
  check(res1, { 'leaderboard updated': r => r.status === 200 });

  // session save (writes into Redis)
  const sessionRes = http.post('http://localhost:3000/session/save', JSON.stringify({ userId, data: { active: true, seen: Date.now() } }), { headers: { 'Content-Type': 'application/json' } });
  check(sessionRes, { 'session saved': r => r.status === 200 });

  sleep(0.05);
}