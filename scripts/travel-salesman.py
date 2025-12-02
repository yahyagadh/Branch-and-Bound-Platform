import time
import math

INF = math.inf

def tsp_branch_and_bound(dist_matrix):
    n = len(dist_matrix)

    best_cost = INF
    best_tour = None

    visited = [False] * n

    def dfs(current_city, visited_count, current_cost, path):
        nonlocal best_cost, best_tour

        # If all cities visited → return to start
        if visited_count == n:
            total_cost = current_cost + dist_matrix[current_city][0]
            if total_cost < best_cost:
                best_cost = total_cost
                best_tour = path + [0]
            return

        # Bound: if current cost already exceeds best_cost → prune
        if current_cost >= best_cost:
            return

        for next_city in range(n):
            if not visited[next_city]:
                cost = dist_matrix[current_city][next_city]

                if cost == INF:
                    continue

                visited[next_city] = True
                dfs(next_city, visited_count + 1, current_cost + cost, path + [next_city])
                visited[next_city] = False


    # initial step
    visited[0] = True
    dfs(0, 1, 0, [0])

    return best_cost, best_tour


# --------------------------- MAIN -----------------------------

print("🚗 Traveling Salesman – Branch & Bound")
print("---------------------------------------")

n = int(input("Enter number of cities: "))

print("\nEnter the distance matrix:")
dist_matrix = []
for i in range(n):
    row = list(map(float, input(f"Row {i+1}: ").split()))
    dist_matrix.append(row)

start = time.time()
best_cost, best_path = tsp_branch_and_bound(dist_matrix)
end = time.time()

print("\n========= RESULT =========")

print("Optimal Tour Cost:", best_cost)
print("Optimal Tour Order:", " → ".join(str(c+1) for c in best_path))

print("\nExecution time:", round(end - start, 6), "seconds")
