import { type NextRequest, NextResponse } from "next/server"

const INF = Number.POSITIVE_INFINITY

function tspBranchAndBound(distMatrix: number[][]): { cost: number; tour: number[] } {
  const n = distMatrix.length
  let bestCost = INF
  let bestTour: number[] = []
  const visited: boolean[] = Array(n).fill(false)

  function dfs(currentCity: number, visitedCount: number, currentCost: number, path: number[]): void {
    if (visitedCount === n) {
      const totalCost = currentCost + distMatrix[currentCity][0]
      if (totalCost < bestCost) {
        bestCost = totalCost
        bestTour = [...path, 0]
      }
      return
    }

    if (currentCost >= bestCost) return

    for (let nextCity = 0; nextCity < n; nextCity++) {
      if (!visited[nextCity]) {
        const cost = distMatrix[currentCity][nextCity]
        if (cost === INF) continue

        visited[nextCity] = true
        dfs(nextCity, visitedCount + 1, currentCost + cost, [...path, nextCity])
        visited[nextCity] = false
      }
    }
  }

  visited[0] = true
  dfs(0, 1, 0, [0])

  return { cost: bestCost, tour: bestTour }
}

export async function POST(request: NextRequest) {
  try {
    const { distanceMatrix } = await request.json()

    const result = tspBranchAndBound(distanceMatrix)

    return NextResponse.json({
      success: true,
      optimalCost: result.cost,
      optimalTour: result.tour.map((c) => c + 1), // 1-indexed for display
      executionTime: 0.001, // Placeholder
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
