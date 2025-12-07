import pandas as pd
import matplotlib.pyplot as plt
import os

os.makedirs('results/graphs', exist_ok=True) # Ensure output directory exists

def plot_results(path, title, output): # Function to plot results from CSV
    df = pd.read_csv(path)
    plt.figure(figsize=(10, 5))
    plt.plot(df["operation"], df["latency_ms"])
    plt.title(title)
    plt.xlabel("Operation")
    plt.ylabel("Latency (ms)")
    plt.grid(True)
    plt.savefig(output)
    plt.close()

plot_results("results/mongo/read.csv", "Mongo Read Latency", "results/graphs/mongo_read.png") # Plot Mongo read latency
plot_results("results/redis/read.csv", "Redis Read Latency", "results/graphs/redis_read.png") # Plot Redis read latency

print("Gaphs have been generated and saved in results/graphs/") # Indicate completion