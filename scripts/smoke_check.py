import os
import redis
from pymongo import MongoClient

# Use reasonable defaults for smoke (localhost) but prefer env vars
MONGO_HOST = os.getenv('MONGO_HOST', 'localhost')
MONGO_PORT = int(os.getenv('MONGO_PORT', '27017'))
MONGO_USER = os.getenv('MONGO_INITDB_ROOT_USERNAME')
MONGO_PASS = os.getenv('MONGO_INITDB_ROOT_PASSWORD')
MONGO_DB = os.getenv('MONGO_DB', 'bigdata')

REDIS_HOST = os.getenv('REDIS_HOST', 'localhost')
REDIS_PORT = int(os.getenv('REDIS_PORT', '6379'))

print('Running smoke checks...')

# Mongo connection
try:
    if MONGO_USER and MONGO_PASS:
        mongo_uri = f"mongodb://{MONGO_USER}:{MONGO_PASS}@{MONGO_HOST}:{MONGO_PORT}/?authSource=admin"
    else:
        mongo_uri = f"mongodb://{MONGO_HOST}:{MONGO_PORT}/"
    mclient = MongoClient(mongo_uri)
    db = mclient[MONGO_DB]
    products_count = db.products.count_documents({})
    print(f"MongoDB: products collection has {products_count} documents (db: {MONGO_DB})")
except Exception as e:
    print('Mongo check failed:', e)

# Redis connection
try:
    r = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, decode_responses=True)
    keys = r.keys('product:*')
    print(f"Redis: found {len(keys)} product keys (sample: {keys[:5]})")
except Exception as e:
    print('Redis check failed:', e)

print('Smoke check finished.')
