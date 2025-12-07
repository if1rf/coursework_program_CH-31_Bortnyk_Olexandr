import time
import csv
import random
import redis
import os
import json

os.makedirs("results/redis", exist_ok=True) # Ensure results directory exists

r = redis.Redis(host="localhost", port=6379, decode_responses=True) # Connect to Redis

def measure_latency(operation_name, func, iterations):  # Measure latency of a function
    latencies = []

    for _ in range(iterations):
        start = time.time()
        func()
        end = time.time()
        latencies.append((end - start) * 1000)  # ms

    return sum(latencies) / len(latencies)

def random_product_key():   # Generate a random product key
    pid = random.randint(1, 50000)
    return f"product:{pid}"

def test_read():    # Test read operation
    r.hgetall(random_product_key())

def test_write():   # Test write operation
    pid = random.randint(50001, 60000)
    r.hset(f"product:{pid}", mapping={
        "id": pid,
        "name": f"New Product {pid}",
        "price": random.uniform(10, 500),
    })

def test_update():  # Test update operation
    pid = random.randint(1, 50000)
    r.hset(f"product:{pid}", "stock", random.randint(0, 200))

def test_delete():  # Test delete operation
    pid = random.randint(60001, 61000)
    r.delete(f"product:{pid}")

results = [
    ["operation", "latency_ms"],
    ["read", measure_latency("read", test_read, 1000)],
    ["write", measure_latency("write", test_write, 500)],
    ["update", measure_latency("update", test_update, 500)],
    ["delete", measure_latency("delete", test_delete, 200)],
]

csv_path = "results/redis/benchmark.csv"    # Path to save results
with open(csv_path, "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerows(results)

print("Redis benchmark complete.")
print("Saved:", csv_path)
