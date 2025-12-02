"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"

interface KnapsackFormProps {
  onSolve: (data: any) => void
}

export default function KnapsackForm({ onSolve }: KnapsackFormProps) {
  const [capacity, setCapacity] = useState(50)
  const [items, setItems] = useState([
    { weight: 10, value: 60 },
    { weight: 20, value: 100 },
    { weight: 30, value: 120 },
  ])
  const [loading, setLoading] = useState(false)

  const handleCapacityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCapacity(Number.parseFloat(e.target.value) || 0)
  }

  const handleItemChange = (idx: number, field: "weight" | "value", value: string) => {
    const newItems = [...items]
    newItems[idx][field] = Number.parseFloat(value) || 0
    setItems(newItems)
  }

  const addItem = () => {
    setItems([...items, { weight: 10, value: 50 }])
  }

  const removeItem = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx))
  }

  const handleSolve = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/solve-knapsack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ capacity, items }),
      })
      const result = await response.json()
      onSolve({ type: "knapsack", ...result })
    } catch (error) {
      onSolve({ type: "knapsack", error: error instanceof Error ? error.message : "Unknown error" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Knapsack Capacity</label>
        <input
          type="number"
          value={capacity}
          onChange={handleCapacityChange}
          disabled={loading}
          className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-foreground">Items ({items.length})</label>
          <button
            onClick={addItem}
            disabled={loading}
            className="text-xs px-3 py-1 rounded bg-primary/10 text-primary hover:bg-primary/20 transition-colors disabled:opacity-50"
          >
            + Add Item
          </button>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto">
          {items.map((item, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <div className="flex-1">
                <input
                  type="number"
                  value={item.weight}
                  onChange={(e) => handleItemChange(idx, "weight", e.target.value)}
                  disabled={loading}
                  placeholder="Weight"
                  className="w-full px-3 py-2 text-sm rounded border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 disabled:opacity-50"
                />
              </div>
              <div className="flex-1">
                <input
                  type="number"
                  value={item.value}
                  onChange={(e) => handleItemChange(idx, "value", e.target.value)}
                  disabled={loading}
                  placeholder="Value"
                  className="w-full px-3 py-2 text-sm rounded border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 disabled:opacity-50"
                />
              </div>
              <button
                onClick={() => removeItem(idx)}
                disabled={loading}
                className="px-2 py-2 text-red-500 hover:bg-red-500/10 rounded transition-colors disabled:opacity-50"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      <Button
        onClick={handleSolve}
        disabled={loading}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 rounded-lg transition-all disabled:opacity-50"
      >
        {loading ? "Solving..." : "Solve Knapsack"}
      </Button>
    </div>
  )
}
