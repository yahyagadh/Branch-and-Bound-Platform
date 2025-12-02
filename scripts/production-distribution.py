import cvxpy as cp
import numpy as np
import itertools
import time

# ------------------- USER INPUT -------------------
print("📦 Production & Distribution – Branch & Bound")
print("------------------------------------------------")

num_factories = int(input("Enter number of factories: "))
num_warehouses = int(input("Enter number of warehouses: "))
num_products = int(input("Enter number of products: "))

# Factory capacities
capacity = []
for i in range(num_factories):
    c = float(input(f"Capacity of Factory {i+1}: "))
    capacity.append(c)
capacity = np.array(capacity)

# Fixed cost for opening factories
fixed_cost = []
for i in range(num_factories):
    fc = float(input(f"Fixed cost for Factory {i+1}: "))
    fixed_cost.append(fc)
fixed_cost = np.array(fixed_cost)

# Warehouse demands
demand = np.zeros((num_warehouses, num_products))
for j in range(num_warehouses):
    for p in range(num_products):
        demand[j, p] = float(input(f"Demand of Product {p+1} at Warehouse {j+1}: "))

# Transportation costs: Factory → Warehouse
transport_cost = np.zeros((num_factories, num_warehouses))
for i in range(num_factories):
    for j in range(num_warehouses):
        transport_cost[i, j] = float(input(f"Transport cost per unit from Factory {i+1} to Warehouse {j+1}: "))

# Production cost per unit (linear + quadratic term)
print("Production cost function: cost = a*quantity + b*quantity^2")
a = float(input("Enter coefficient a: "))
b = float(input("Enter coefficient b: "))

def production_cost(x):
    return a*x + b*x**2

# ------------------- BRANCH & BOUND -------------------
best_total_cost = float('inf')
best_solution = None

start_time = time.time()

# Branch: open/close factories (binary)
for open_combo in itertools.product([0,1], repeat=num_factories):
    open_combo = np.array(open_combo)
    if sum(open_combo) == 0:
        continue

    # LP relaxation
    X = cp.Variable((num_factories, num_products))
    obj = cp.sum(cp.multiply(open_combo, fixed_cost)) + cp.sum(production_cost(X))
    
    # Transportation cost simplified: each unit shipped from factory to warehouse
    for i in range(num_factories):
        for j in range(num_warehouses):
            obj += cp.sum(X[i,:]) * transport_cost[i,j]

    constraints = []
    # Factory capacities
    for i in range(num_factories):
        constraints.append(cp.sum(X[i,:]) <= capacity[i]*open_combo[i])
        constraints.append(X[i,:] >= 0)
    # Warehouse demands
    for j in range(num_warehouses):
        for p in range(num_products):
            constraints.append(cp.sum([X[i,p] for i in range(num_factories)]) >= demand[j,p])
    
    problem = cp.Problem(cp.Minimize(obj), constraints)
    try:
        problem.solve(solver=cp.SCS)
    except:
        continue
    
    if problem.value is None or problem.value >= best_total_cost:
        continue

    # Round production to nearest integer (small instance)
    X_int = np.ceil(X.value)
    
    # Check constraints
    valid = True
    for i in range(num_factories):
        if np.sum(X_int[i,:]) > capacity[i]*open_combo[i]:
            valid = False
            break
    for j in range(num_warehouses):
        for p in range(num_products):
            if np.sum([X_int[i,p] for i in range(num_factories)]) < demand[j,p]:
                valid = False
                break
    if not valid:
        continue

    # Compute total cost
    total_cost = np.sum(open_combo*fixed_cost) + np.sum(production_cost(X_int))
    for i in range(num_factories):
        for j in range(num_warehouses):
            total_cost += np.sum(X_int[i,:]) * transport_cost[i,j]

    if total_cost < best_total_cost:
        best_total_cost = total_cost
        best_solution = (open_combo.copy(), X_int.copy())

end_time = time.time()

# ------------------- RESULTS -------------------
print("\n========= BEST SOLUTION =========")
print("Factories open:", best_solution[0])
print("Production (Factory x Product):\n", best_solution[1])
print("Total Cost:", best_total_cost)
print("Execution Time:", round(end_time - start_time, 6), "seconds")
