"use client"

interface ResultsDisplayProps {
  results: any
  problemType: string | null
}

export default function ResultsDisplay({ results, problemType }: ResultsDisplayProps) {
  if (!results) return null

  if (results.error) {
    return (
      <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/50 rounded-xl p-6">
        <p className="text-red-700 dark:text-red-400 font-medium">Error</p>
        <p className="text-sm text-red-600 dark:text-red-300 mt-1">{results.error}</p>
      </div>
    )
  }

  const renderTSPResults = () => {
    return (
      <div className="space-y-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-50/50 dark:from-blue-950/30 dark:to-blue-950/10 rounded-xl p-6 border border-blue-200 dark:border-blue-800/50">
          <p className="text-sm text-muted-foreground mb-1">Optimal Tour Cost</p>
          <p className="text-3xl font-bold text-foreground">{results.optimalCost?.toFixed(2) || "N/A"}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm font-medium text-foreground mb-3">Tour Route</p>
          <p className="text-lg font-mono text-primary break-all">{results.optimalTour?.join(" → ") || "N/A"}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-xs text-muted-foreground">
            Branch & Bound Algorithm | Execution Time: {results.executionTime?.toFixed(3)}s
          </p>
        </div>
      </div>
    )
  }

  const renderKnapsackResults = () => {
    return (
      <div className="space-y-4">
        <div className="bg-gradient-to-br from-purple-50 to-purple-50/50 dark:from-purple-950/30 dark:to-purple-950/10 rounded-xl p-6 border border-purple-200 dark:border-purple-800/50">
          <p className="text-sm text-muted-foreground mb-1">Maximum Profit</p>
          <p className="text-3xl font-bold text-foreground">{results.maxProfit?.toFixed(0) || "N/A"}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm font-medium text-foreground mb-3">
            Selected Items ({results.selectedItems?.length || 0})
          </p>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {results.selectedItems && results.selectedItems.length > 0 ? (
              results.selectedItems.map((item: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded">
                  <span className="font-medium">Item {item.index}</span>
                  <span className="text-muted-foreground text-xs">
                    Weight: {item.weight}, Value: {item.value}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No items selected</p>
            )}
          </div>
          <div className="mt-4 pt-3 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Total Weight:{" "}
              <span className="text-foreground font-semibold">{results.totalWeight?.toFixed(2) || "N/A"}</span>
            </p>
          </div>
        </div>
      </div>
    )
  }

  const renderProductionResults = () => {
    return (
      <div className="space-y-4">
        <div className="bg-gradient-to-br from-emerald-50 to-emerald-50/50 dark:from-emerald-950/30 dark:to-emerald-950/10 rounded-xl p-6 border border-emerald-200 dark:border-emerald-800/50">
          <p className="text-sm text-muted-foreground mb-1">Total Cost</p>
          <p className="text-3xl font-bold text-foreground">${results.totalCost || "N/A"}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm font-medium text-foreground mb-4">Open Factories</p>
          <div className="space-y-2">
            {results.openFactories && results.openFactories.length > 0 ? (
              results.openFactories.map((factory: number, idx: number) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-sm p-2 bg-emerald-50 dark:bg-emerald-950/20 rounded border border-emerald-200 dark:border-emerald-800/50"
                >
                  <span className="font-medium">Factory {factory}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">Operational</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No factories open</p>
            )}
          </div>
        </div>
        {results.production && (
          <div className="bg-card border border-border rounded-xl p-6">
            <p className="text-sm font-medium text-foreground mb-3">Production Matrix</p>
            <div className="text-xs overflow-x-auto">
              <table className="w-full text-muted-foreground">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-2 py-2 font-medium text-foreground">Factory</th>
                    {Array.from({ length: results.production[0]?.length || 0 }).map((_, i) => (
                      <th key={i} className="text-center px-2 py-2 font-medium text-foreground">
                        P{i + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.production.map((factoryProduction: number[], idx: number) => (
                    <tr key={idx} className="border-b border-border/50 last:border-0">
                      <td className="px-2 py-2 font-medium text-foreground">F{idx + 1}</td>
                      {factoryProduction.map((qty, pIdx) => (
                        <td key={pIdx} className="text-center px-2 py-2">
                          {qty}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-1 h-6 bg-primary rounded-full" />
        <h3 className="text-xl font-semibold text-foreground">Solution Results</h3>
      </div>

      {problemType === "tsp" && renderTSPResults()}
      {problemType === "knapsack" && renderKnapsackResults()}
      {problemType === "production" && renderProductionResults()}
    </div>
  )
}
