from pymongo import MongoClient
import json
import os

# Support auth via environment variables (for docker compose credentials)
host = os.getenv('MONGO_HOST')
port = os.getenv('MONGO_PORT')
user = os.getenv('MONGO_INITDB_ROOT_USERNAME') or os.getenv('MONGO_USER')
password = os.getenv('MONGO_INITDB_ROOT_PASSWORD') or os.getenv('MONGO_PASS')

if not (host and port and user and password):
    print("ERROR: seed_mongo requires MONGO_HOST, MONGO_PORT, MONGO_INITDB_ROOT_USERNAME and MONGO_INITDB_ROOT_PASSWORD environment variables to be set.")
    print("Example: MONGO_HOST=mongo MONGO_PORT=27017 MONGO_INITDB_ROOT_USERNAME=root MONGO_INITDB_ROOT_PASSWORD=example python scripts/seed_mongo.py")
    raise SystemExit(1)

uri = f"mongodb://{user}:{password}@{host}:{port}/?authSource=admin"
client = MongoClient(uri)
db = client[os.getenv('MONGO_DB', 'bigdata')]
collection = db['products']

try:
    collection.drop()
except Exception as e:
    print("Warning: could not drop collection (maybe auth):", e)

print("Seeding data into MongoDB...")

with open("data/products.jsonl", "r", encoding="utf-8") as f:
    batch = []
    for line in f:
        record = json.loads(line)
        batch.append(record)
        if len(batch) == 1000:
            collection.insert_many(batch)
            batch = []

    if batch:
        collection.insert_many(batch)

print("Data seeding completed.")