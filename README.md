**Project:** Coursework Program
- **Description:** Small API + benchmarks demonstrating MongoDB and Redis usage for a product catalog, sessions and leaderboard.

**Quick Start (Docker)**
- Start services:
  - `docker compose up -d --build`
- Check logs:
  - `docker compose logs -f`

**API (local)**
- Build & run API (inside `api`):
  - `cd api`
  - `npm install`
  - `npm run build`
  - `npm start` (or `npm run dev` for development)

**Seeding data**
- Generate data (50k records):
  - `python scripts/generate_data.py`
- Seed MongoDB (requires environment variables):
  - `MONGO_HOST=mongo MONGO_PORT=27017 MONGO_INITDB_ROOT_USERNAME=root MONGO_INITDB_ROOT_PASSWORD=example MONGO_DB=bigdata python scripts/seed_mongo.py`
- Seed Redis:
  - `REDIS_HOST=redis REDIS_PORT=6379 python scripts/seed_redis.py`

Note: `seed_mongo.py` and `bench/mongo_bench.py` require Mongo credentials via environment variables for safety; they will exit if not set.

**Benchmarks**
- Mongo: `python bench/mongo_bench.py` (requires Mongo env vars)
- Redis: `python bench/redis_bench.py`

**Smoke check**
- Quick verification that seeds populated databases:
  - `python scripts/smoke_check.py`

**Recommendations**
- Add CI that runs `npm run build` and smoke checks.
- Remove any hard-coded credentials from scripts (already enforced for Mongo bench/seed).
