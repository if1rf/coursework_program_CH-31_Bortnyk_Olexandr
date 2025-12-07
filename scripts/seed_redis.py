import redis
import json
import os

REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", "6379"))

r = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, decode_responses=True)

print("Seeding Redis...")

# `generate_data.py` writes JSON Lines to `data/products.jsonl`.
data_path = os.path.join("data", "products.jsonl")
if not os.path.exists(data_path):
    # fallback to legacy file name
    data_path = os.path.join("data", "products.json")

with open(data_path, "r", encoding="utf-8") as f:
    for line in f:
        line = line.strip()
        if not line:
            continue
        try:
            record = json.loads(line)
        except Exception:
            # skip malformed lines
            continue

        pid = record.get("id")
        if pid is None:
            continue

        key = f"product:{pid}"
        mapping = {}
        for k, v in record.items():
            if isinstance(v, (dict, list)):
                mapping[k] = json.dumps(v, ensure_ascii=False)
            else:
                mapping[k] = str(v)

        r.hset(key, mapping=mapping)

print("Seeding completed.")