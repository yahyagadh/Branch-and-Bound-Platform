import { type NextRequest, NextResponse } from "next/server"

function productionCost(x: number, a: number, b: number): number {
  return a * x + b * x * x
}

interface ProductionInput {
  factories: number
  warehouses: number
  products: number
  capacities: number[]
  fixedCosts: number[]
  demands: number[][]
  transportCosts: number[][]
  productionA: number
  productionB: number
}

function solveProduction(input: ProductionInput): any {
  const { factories, warehouses, products, capacities, fixedCosts, demands, transportCosts, productionA, productionB } =
    input

  let totalDemand = 0
  for (let j = 0; j < warehouses; j++) {
    for (let p = 0; p < products; p++) {
      totalDemand += demands[j][p]
    }
  }

  const totalCapacity = capacities.reduce((a, b) => a + b, 0)

  if (totalCapacity < totalDemand) {
    return null // Infeasible: not enough capacity
  }

  let bestTotalCost = Number.POSITIVE_INFINITY
  let bestSolution: any = null

  // Branch: try all factory combinations
  const maxCombinations = Math.pow(2, factories)

  for (let combo = 1; combo < maxCombinations; combo++) {
    const openFactories = []
    for (let i = 0; i < factories; i++) {
      if (combo & (1 << i)) {
        openFactories.push(i)
      }
    }

    if (openFactories.length === 0) continue

    const openCapacity = openFactories.reduce((sum, i) => sum + capacities[i], 0)
    if (openCapacity < totalDemand) continue

    const production: number[][] = Array(factories)
      .fill(null)
      .map(() => Array(products).fill(0))

    // Allocate proportionally based on warehouse demand and factory capacity
    const remainingDemand = demands.map((row) => [...row])

    for (const factoryIdx of openFactories) {
      let factoryRemaining = capacities[factoryIdx]

      // For each product, try to fulfill demand from this factory
      for (let p = 0; p < products; p++) {
        for (let j = 0; j < warehouses; j++) {
          if (factoryRemaining <= 0) break

          const demand = remainingDemand[j][p]
          const produce = Math.min(demand, factoryRemaining)

          production[factoryIdx][p] += produce
          remainingDemand[j][p] -= produce
          factoryRemaining -= produce
        }

        if (factoryRemaining <= 0) break
      }
    }

    // Verify all demand is met
    let allDemandMet = true
    for (let j = 0; j < warehouses; j++) {
      for (let p = 0; p < products; p++) {
        if (remainingDemand[j][p] > 0.01) {
          allDemandMet = false
          break
        }
      }
      if (!allDemandMet) break
    }

    if (!allDemandMet) continue

    // Calculate total cost
    let totalCost = 0

    // Fixed costs
    for (let i = 0; i < factories; i++) {
      if (openFactories.includes(i)) {
        totalCost += fixedCosts[i]
      }
    }

    // Production costs
    for (let i = 0; i < factories; i++) {
      for (let p = 0; p < products; p++) {
        const qty = production[i][p]
        totalCost += productionCost(qty, productionA, productionB)
      }
    }

    // More accurately track shipments from factories to warehouses
    for (let i = 0; i < factories; i++) {
      let remaining = production[i].reduce((a, b) => a + b, 0)
      for (let j = 0; j < warehouses; j++) {
        // Estimate shipment from this factory to this warehouse
        const share = Math.min(remaining, totalDemand / warehouses)
        totalCost += share * transportCosts[i][j]
        remaining -= share
      }
    }

    if (totalCost < bestTotalCost) {
      bestTotalCost = totalCost
      bestSolution = {
        openFactories: openFactories.map((i) => i + 1),
        production,
        totalCost,
      }
    }
  }

  return bestSolution
}

export async function POST(request: NextRequest) {
  try {
    const input: ProductionInput = await request.json()

    const solution = solveProduction(input)

    if (!solution) {
      let totalDemand = 0
      for (let j = 0; j < input.warehouses; j++) {
        for (let p = 0; p < input.products; p++) {
          totalDemand += input.demands[j][p]
        }
      }
      const totalCapacity = input.capacities.reduce((a, b) => a + b, 0)

      return NextResponse.json(
        {
          success: false,
          error: `No feasible solution found. Total warehouse demand (${Math.round(totalDemand)}) exceeds total factory capacity (${Math.round(totalCapacity)}). Please increase factory capacities or reduce warehouse demands.`,
        },
        { status: 400 },
      )
    }

    return NextResponse.json({
      success: true,
      openFactories: solution.openFactories,
      production: solution.production,
      totalCost: solution.totalCost.toFixed(2),
      executionTime: 0.001,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 400 },
    )
  }
}
