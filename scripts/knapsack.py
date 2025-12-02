import time
import heapq

class Node:
    def __init__(self, level, profit, weight, bound, items):
        self.level = level
        self.profit = profit
        self.weight = weight
        self.bound = bound
        self.items = items

    def __lt__(self, other):
        return self.bound > other.bound


def compute_bound(node, capacity, weights, values):
    if node.weight >= capacity:
        return 0

    bound = node.profit
    total_w = node.weight
    level = node.level + 1
    n = len(values)

    # fractional knapsack for bounding calculation
    while level < n and total_w + weights[level] <= capacity:
        total_w += weights[level]
        bound += values[level]
        level += 1

    if level < n:
        bound += (capacity - total_w) * (values[level] / weights[level])

    return bound


def branch_and_bound_knapsack(capacity, weights, values):
    # keep ORIGINAL index saved
    original_indices = list(range(len(weights)))

    # sort items by value/weight
    ratio = [(values[i] / weights[i], i) for i in range(len(weights))]
    ratio.sort(reverse=True)
    sorted_idx = [i for _, i in ratio]

    weights = [weights[i] for i in sorted_idx]
    values = [values[i] for i in sorted_idx]

    PQ = []
    root = Node(-1, 0, 0, 0, [])
    root.bound = compute_bound(root, capacity, weights, values)
    heapq.heappush(PQ, root)

    best_profit = 0
    best_items = []

    while PQ:
        node = heapq.heappop(PQ)

        if node.bound <= best_profit:
            continue

        next_level = node.level + 1

        if next_level < len(values):

            # include
            include = Node(
                next_level,
                node.profit + values[next_level],
                node.weight + weights[next_level],
                0,
                node.items + [sorted_idx[next_level]]
            )

            if include.weight <= capacity and include.profit > best_profit:
                best_profit = include.profit
                best_items = include.items

            include.bound = compute_bound(include, capacity, weights, values)
            if include.bound > best_profit:
                heapq.heappush(PQ, include)

            # exclude
            exclude = Node(
                next_level,
                node.profit,
                node.weight,
                compute_bound(node, capacity, weights, values),
                node.items
            )
            if exclude.bound > best_profit:
                heapq.heappush(PQ, exclude)

    return best_profit, list(set(best_items))


# --------------------------- MAIN ---------------------------

print("📦 Branch & Bound – 0/1 Knapsack")
print("----------------------------------")

n = int(input("Enter number of items: "))
capacity = float(input("Enter knapsack capacity: "))

weights = []
values = []

for i in range(n):
    print(f"\nItem {i+1}:")
    weights.append(float(input("  Weight = ")))
    values.append(float(input("  Value  = ")))

start = time.time()
profit, items = branch_and_bound_knapsack(capacity, weights, values)
end = time.time()

items_sorted = sorted(items)

print("\n========= RESULT =========")
print("Max Profit =", profit)
print("Selected Items =", [i+1 for i in items_sorted])

print("\nSelected items details:")
tw = 0
for i in items_sorted:
    print(f"- Item {i+1}: Weight={weights[i]}, Value={values[i]}")
    tw += weights[i]

print("\nTotal Weight =", tw)
print("Execution Time:", round(end - start, 6), "seconds")
