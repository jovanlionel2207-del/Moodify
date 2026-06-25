import csv, statistics
from collections import defaultdict

# ---------- ANALYSIS 1: Daylio_Abid.xls ----------
# Source: Kaggle (real Daylio app export, 940 entries)
# Purpose: Find which activities correlate with high mood

print("=" * 60)
print("ANALYSIS 1: Daylio Activity vs Mood")
print("=" * 60)

mood_map = {
    'happiest day': 5, 'over the moon ': 5, 'yolo': 5, 'blessed ': 5,
    'excited ': 4, 'focused ': 4, 'good': 4, 'Cool': 4, 'Chill': 4,
    'meh': 3, 'confused ': 3, 'wondering': 3, 'hungry ': 3, 'weak': 3,
    'worried ': 2, 'triggered ': 2, 'bad': 2, 'sad af': 2,
    'scared ': 2, 'angry': 2, 'awful': 1, 'sick': 1
}

with open("Daylio_Abid.xls", encoding='utf-8-sig') as f:
    rows = list(csv.DictReader(f))

all_activities = defaultdict(lambda: {'total':0,'mood_sum':0,'high':0,'low':0})
for r in rows:
    mood_score = mood_map.get(r['mood'].strip(), 3)
    acts = [a.strip().lower() for a in r['activities'].split('|') if a.strip()]
    for act in acts:
        all_activities[act]['total']    += 1
        all_activities[act]['mood_sum'] += mood_score
        if mood_score >= 4: all_activities[act]['high'] += 1
        if mood_score <= 2: all_activities[act]['low']  += 1

results = []
for act, d in all_activities.items():
    if d['total'] >= 20:
        avg_mood  = d['mood_sum'] / d['total']
        high_pct  = d['high'] / d['total'] * 100
        low_pct   = d['low']  / d['total'] * 100
        results.append((act, avg_mood, high_pct, low_pct, d['total']))

results.sort(key=lambda x: x[1], reverse=True)

print(f"\n{'Activity':<25} {'Avg Mood':>9} {'High Mood%':>10} {'Low Mood%':>10} {'Count':>6}")
print("-" * 65)
for act, avg, hi, lo, n in results:
    print(f"{act:<25} {avg:>9.2f} {hi:>9.1f}% {lo:>9.1f}% {n:>6}")

print("\n→ CONCLUSION: Top activities on high-mood days:")
print("  meditation (21.6%), good meal (22.2%), walk (20.2%),")
print("  power nap (20.0%), shower (20.4%), write diary (24.1%)")
print("  These are encoded into ACTIVITY_DATA in recommendation.js")

# 

# ---------- ANALYSIS 2: student_productivity_distraction_dataset ----------
# Source: Kaggle (synthetic, 20,000 entries)
# Purpose: Find productivity group thresholds for study hour rules

print("\n" + "=" * 60)
print("ANALYSIS 2: Student Productivity Groups")
print("=" * 60)

with open("student_productivity_distraction_dataset_20000.csv", encoding='utf-8-sig') as f:
    rows2 = list(csv.DictReader(f))

high = [r for r in rows2 if float(r['productivity_score']) >= 70]
mid  = [r for r in rows2 if 40 <= float(r['productivity_score']) < 70]
low  = [r for r in rows2 if float(r['productivity_score']) < 40]

for label, group in [("HIGH (productivity>=70)", high),
                     ("MID  (productivity 40-70)", mid),
                     ("LOW  (productivity<40)", low)]:
    print(f"\n{label}: n={len(group)}")
    print(f"  avg focus:       {statistics.mean(float(r['focus_score']) for r in group):.1f}")
    print(f"  avg sleep:       {statistics.mean(float(r['sleep_hours']) for r in group):.1f}h")
    print(f"  avg stress:      {statistics.mean(float(r['stress_level']) for r in group):.1f}")
    print(f"  avg study hours: {statistics.mean(float(r['study_hours_per_day']) for r in group):.1f}h")

print("\n→ CONCLUSION: Thresholds encoded into recommendation.js:")
print("  score >= 7 → HIGH group → recommend 3-4 hrs, 50min blocks")
print("  score >= 5 → MID  group → recommend 2-3 hrs, 35min blocks")
print("  score <  5 → LOW  group → recommend 1-1.5 hrs, 20min blocks")
print("  score <  5 → also triggers the 'want to study?' choice screen")