import random
import time
import csv
from pymongo import MongoClient
import os

os.makedirs('results/mongo', exist_ok=True)

host = os.getenv('MONGO_HOST')
port = os.getenv('MONGO_PORT')
user = os.getenv('MONGO_INITDB_ROOT_USERNAME') or os.getenv('MONGO_USER')
password = os.getenv('MONGO_INITDB_ROOT_PASSWORD') or os.getenv('MONGO_PASS')

if not (host and port and user and password):
    print("ERROR: mongo_bench requires MONGO_HOST, MONGO_PORT, MONGO_INITDB_ROOT_USERNAME and MONGO_INITDB_ROOT_PASSWORD environment variables to be set.")
    print("Example: MONGO_HOST=mongo MONGO_PORT=27017 MONGO_INITDB_ROOT_USERNAME=root MONGO_INITDB_ROOT_PASSWORD=example python bench/mongo_bench.py")
    raise SystemExit(1)

uri = f"mongodb://{user}:{password}@{host}:{port}/?authSource=admin"
client = MongoClient(uri)
db = client['benchmark_db']
collection = db['benchmark_collection']

def measure_latency(operation_name, func, iterations):
    latencies = []
    for _ in range(iterations):
        start = time.time()
        func()
        end = time.time()
        latencies.append((end - start) * 1000)
    return sum(latencies) / len(latencies) if latencies else 0

def random_product_id():
    return random.randint(1, 5000000)

def test_read():
    pid = random_product_id()
    collection.find_one({"id": pid})

def test_write():
    pid = random.randint(50001, 60000)
    collection.insert_one({
        "id": pid,
        "name": f"New Product {pid}",
        "price": random.uniform(10, 500),
        "rating": random.uniform(1, 5),
        "categories": ["test"],
        "stock": random.randint(0, 100),
    })

def test_update():
    pid = random_product_id()
    collection.update_one({"id": pid}, {"$set": {"stock": random.randint(0, 200)}})

def test_delete():
    pid = random.randint(60001, 61000)
    collection.delete_one({"id": pid})

results = [
    ["operation", "latency_ms"],
    ["read", measure_latency("read", test_read, 1000)],
    ["write", measure_latency("write", test_write, 200)],
    ["update", measure_latency("update", test_update, 500)],
    ["delete", measure_latency("delete", test_delete, 200)],
]

csv_path = "results/mongo/benchmark.csv"
with open(csv_path, "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerows(results)

print("MongoDB benchmark complete.")
print("Saved:", csv_path)