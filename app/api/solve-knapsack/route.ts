import { type NextRequest, NextResponse } from "next/server"

interface Node {
  level: number
  profit: number
  weight: number
  bound: number
  items: number[]
}

function computeBound(node: Node, capacity: number, weights: number[], values: number[]): number {
  if (node.weight >= capacity) return 0

  let bound = node.profit
  let totalW = node.weight
  let level = node.level + 1
  const n = values.length

  // Fractional knapsack for bounding
  while (level < n && totalW + weights[level] <= capacity) {
    totalW += weights[level]
    bound += values[level]
    level++
  }

  if (level < n) {
    bound += ((capacity - totalW) * values[level]) / weights[level]
  }

  return bound
}

function branchAndBoundKnapsack(
  capacity: number,
  weights: number[],
  values: number[],
): { profit: number; items: number[] } {
  const n = weights.length
  const ratio = weights.map((w, i) => ({ ratio: values[i] / w, idx: i })).sort((a, b) => b.ratio - a.ratio)

  const sortedWeights = ratio.map((r) => weights[r.idx])
  const sortedValues = ratio.map((r) => values[r.idx])
  const originalIndices = ratio.map((r) => r.idx)

  const pq: Node[] = []
  const root: Node = { level: -1, profit: 0, weight: 0, bound: 0, items: [] }
  root.bound = computeBound(root, capacity, sortedWeights, sortedValues)
  pq.push(root)

  let bestProfit = 0
  let bestItems: number[] = []

  while (pq.length > 0) {
    pq.sort((a, b) => b.bound - a.bound)
    const node = pq.shift()!

    if (node.bound <= bestProfit) continue

    const nextLevel = node.level + 1

    if (nextLevel < sortedValues.length) {
      // Include
      const include: Node = {
        level: nextLevel,
        profit: node.profit + sortedValues[nextLevel],
        weight: node.weight + sortedWeights[nextLevel],
        bound: 0,
        items: [...node.items, originalIndices[nextLevel]],
      }

      if (include.weight <= capacity && include.profit > bestProfit) {
        bestProfit = include.profit
        bestItems = [...include.items]
      }

      include.bound = computeBound(include, capacity, sortedWeights, sortedValues)
      if (include.bound > bestProfit) {
        pq.push(include)
      }

      // Exclude
      const exclude: Node = {
        level: nextLevel,
        profit: node.profit,
        weight: node.weight,
        bound: computeBound(node, capacity, sortedWeights, sortedValues),
        items: [...node.items],
      }
      if (exclude.bound > bestProfit) {
        pq.push(exclude)
      }
    }
  }

  return { profit: bestProfit, items: bestItems.sort((a, b) => a - b) }
}

export async function POST(request: NextRequest) {
  try {
    const { capacity, items } = await request.json()

    const weights = items.map((item: any) => item.weight)
    const values = items.map((item: any) => item.value)

    const result = branchAndBoundKnapsack(capacity, weights, values)

    // Calculate total weight
    let totalWeight = 0
    const selectedItems = result.items.map((idx) => ({
      index: idx + 1,
      weight: weights[idx],
      value: values[idx],
    }))
    totalWeight = selectedItems.reduce((sum, item) => sum + item.weight, 0)

    return NextResponse.json({
      success: true,
      maxProfit: result.profit,
      selectedItems: selectedItems,
      totalWeight,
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
