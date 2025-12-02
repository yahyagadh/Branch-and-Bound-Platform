"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"

interface TravelSalesmanFormProps {
  onSolve: (data: any) => void
}

export default function TravelSalesmanForm({ onSolve }: TravelSalesmanFormProps) {
  const [numCities, setNumCities] = useState(4)
  const [distanceMatrix, setDistanceMatrix] = useState<string[][]>(
    Array(4)
      .fill(null)
      .map(() => Array(4).fill("0")),
  )
  const [loading, setLoading] = useState(false)

  const handleNumCitiesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = Number.parseInt(e.target.value) || 0
    setNumCities(num)
    setDistanceMatrix(
      Array(num)
        .fill(null)
        .map(() => Array(num).fill("0")),
    )
  }

  const handleMatrixChange = (row: number, col: number, value: string) => {
    const newMatrix = distanceMatrix.map((r) => [...r])
    newMatrix[row][col] = value
    setDistanceMatrix(newMatrix)
  }

  const handleSolve = async () => {
    const matrix = distanceMatrix.map((row) => row.map((val) => Number.parseFloat(val) || 0))

    setLoading(true)
    try {
      const response = await fetch("/api/solve-tsp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ distanceMatrix: matrix }),
      })
      const result = await response.json()
      onSolve({ type: "tsp", ...result })
    } catch (error) {
      onSolve({ type: "tsp", error: error instanceof Error ? error.message : "Unknown error" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Number of Cities</label>
        <input
          type="number"
          min={2}
          max={10}
          value={numCities}
          onChange={handleNumCitiesChange}
          disabled={loading}
          className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all disabled:opacity-50"
        />
        <p className="text-xs text-muted-foreground mt-1">Enter distances between cities (2-10 cities)</p>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-foreground">Distance Matrix</label>
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full">
            {distanceMatrix.map((row, rowIdx) => (
              <div key={rowIdx} className="flex gap-2 mb-2">
                {row.map((val, colIdx) => (
                  <input
                    key={`${rowIdx}-${colIdx}`}
                    type="number"
                    value={val}
                    onChange={(e) => handleMatrixChange(rowIdx, colIdx, e.target.value)}
                    disabled={loading}
                    placeholder="0"
                    className="w-14 h-10 px-2 py-1 text-sm rounded border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 disabled:opacity-50"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Button
        onClick={handleSolve}
        disabled={loading}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 rounded-lg transition-all disabled:opacity-50"
      >
        {loading ? "Solving..." : "Solve TSP"}
      </Button>
    </div>
  )
}
