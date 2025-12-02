"use client"

import { useState } from "react"
import ProblemSelector from "@/components/problem-selector"
import TravelSalesmanForm from "@/components/forms/travel-salesman-form"
import KnapsackForm from "@/components/forms/knapsack-form"
import ProductionForm from "@/components/forms/production-form"
import ResultsDisplay from "@/components/results-display"

type ProblemType = "tsp" | "knapsack" | "production" | null

export default function Home() {
  const [selectedProblem, setSelectedProblem] = useState<ProblemType>(null)
  const [results, setResults] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleReset = () => {
    setSelectedProblem(null)
    setResults(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">🎯</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">OptimAI</h1>
              <p className="text-sm text-muted-foreground">Solve complex optimization problems</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!selectedProblem ? (
          <ProblemSelector onSelect={setSelectedProblem} />
        ) : (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Form Section */}
            <div className="lg:sticky lg:top-24 lg:h-fit">
              <div className="bg-card border border-border rounded-2xl shadow-lg p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-foreground">Problem Parameters</h2>
                  <button
                    onClick={handleReset}
                    className="text-xs px-3 py-1.5 rounded-lg bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
                  >
                    Back
                  </button>
                </div>

                {selectedProblem === "tsp" && (
                  <TravelSalesmanForm
                    onSolve={(data) => {
                      setLoading(true)
                      setResults(data)
                      setLoading(false)
                    }}
                  />
                )}
                {selectedProblem === "knapsack" && (
                  <KnapsackForm
                    onSolve={(data) => {
                      setLoading(true)
                      setResults(data)
                      setLoading(false)
                    }}
                  />
                )}
                {selectedProblem === "production" && (
                  <ProductionForm
                    onSolve={(data) => {
                      setLoading(true)
                      setResults(data)
                      setLoading(false)
                    }}
                  />
                )}
              </div>
            </div>

            {/* Results Section */}
            <div>
              {results && !loading && <ResultsDisplay results={results} problemType={selectedProblem} />}
              {loading && (
                <div className="bg-card border border-border rounded-2xl p-12 flex flex-col items-center justify-center gap-4">
                  <div className="w-12 h-12 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
                  <p className="text-muted-foreground">Solving your problem...</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
