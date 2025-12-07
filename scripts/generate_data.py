import json
import random
import os

NUM_RECORD = 50000 # Number of records to generate

os.makedirs("data", exist_ok=True) # Create data directory if it doesn't exist

def generate_product(i):   # Function to generate a single product record
    return {
        "id": i,
        "name": f"Product {i}",
        "price": round(random.uniform(10.0, 500.0), 2),
        "rating": round(random.uniform(1.0, 5.0), 1),
        "categories": random.sample(
            ["Electronics", "Books", "Clothing", "Home", "Toys", "Sports", "Beauty"],
            k=2
        ),
        "stock": random.randint(0, 200),
        "description": f"This is a description for Product {i}."
    }

with open("data/products.jsonl", "w", encoding="utf-8") as f:
    for i in range(1, NUM_RECORD + 1):
        f.write(json.dumps(generate_product(i)) + "\n") # Write each product record as a JSON line
    
print(f"Generated {NUM_RECORD} product records in data/products.jsonl") # Confirmation message 