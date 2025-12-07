import json
import glob
import os
import pandas as pd
import matplotlib.pyplot as plt


def extract_metric(metrics, key, subkey=None):
    m = metrics.get(key, {})
    if subkey:
        return m.get(subkey)
    return m


def safe_get(m, *keys):
    cur = m
    for k in keys:
        if not isinstance(cur, dict):
            return None
        cur = cur.get(k)
        if cur is None:
            return None
    return cur


def parse_file(path):
    with open(path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    metrics = data.get('metrics', {})
    name = os.path.basename(path).replace('_summary.json', '')

    row = {
        'scenario': name,
        'http_reqs_count': safe_get(metrics, 'http_reqs', 'count'),
        'http_reqs_rate': safe_get(metrics, 'http_reqs', 'rate'),
        'iterations_count': safe_get(metrics, 'iterations', 'count'),
        'data_received_count': safe_get(metrics, 'data_received', 'count'),
        'data_sent_count': safe_get(metrics, 'data_sent', 'count'),
        'http_req_failed_fails': safe_get(metrics, 'http_req_failed', 'fails') or safe_get(metrics, 'http_req_failed', 'value'),
        'vus_max': safe_get(metrics, 'vus_max', 'value') or safe_get(metrics, 'vus', 'value'),
        'http_req_duration_avg_ms': None,
        'http_req_duration_med_ms': None,
        'http_req_duration_p95_ms': None,
        'http_req_duration_p99_ms': None,
    }

    # duration may be under http_req_duration or http_req_duration{expected_response:true}
    dur = metrics.get('http_req_duration') or metrics.get('http_req_duration{expected_response:true}')
    if dur:
        row['http_req_duration_avg_ms'] = dur.get('avg')
        # some summaries use 'med' for median
        row['http_req_duration_med_ms'] = dur.get('med') or dur.get('p(50)')
        row['http_req_duration_p95_ms'] = dur.get('p(95)')
        row['http_req_duration_p99_ms'] = dur.get('p(99)')

    return row


def main():
    os.makedirs('results/graphs', exist_ok=True)
    files = sorted(glob.glob('results/k6/*summary.json'))
    if not files:
        print('No k6 summary JSON files found in results/k6/')
        return

    rows = []
    for p in files:
        try:
            rows.append(parse_file(p))
        except Exception as e:
            print(f'Failed to parse {p}: {e}')

    df = pd.DataFrame(rows)
    df.to_csv('results/k6/summary_table.csv', index=False)
    print('Wrote results/k6/summary_table.csv')

    # Plotting
    numeric = ['http_req_duration_avg_ms', 'http_req_duration_p95_ms', 'http_req_duration_p99_ms']
    for col in numeric:
        if df[col].notna().sum() == 0:
            continue
        plt.figure(figsize=(8, 4))
        plt.bar(df['scenario'], df[col])
        plt.title(col)
        plt.ylabel('ms')
        plt.xlabel('scenario')
        plt.xticks(rotation=45, ha='right')
        plt.tight_layout()
        out = f'results/graphs/{col}.png'
        plt.savefig(out)
        plt.close()
        print(f'Wrote {out}')

    # throughput chart
    if df['http_reqs_rate'].notna().sum() > 0:
        plt.figure(figsize=(8, 4))
        plt.bar(df['scenario'], df['http_reqs_rate'])
        plt.title('http_reqs_rate')
        plt.ylabel('req/s')
        plt.xlabel('scenario')
        plt.xticks(rotation=45, ha='right')
        plt.tight_layout()
        out = 'results/graphs/http_reqs_rate.png'
        plt.savefig(out)
        plt.close()
        print(f'Wrote {out}')


if __name__ == '__main__':
    main()
