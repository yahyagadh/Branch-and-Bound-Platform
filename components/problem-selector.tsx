"use client"

interface ProblemSelectorProps {
  onSelect: (problem: "tsp" | "knapsack" | "production") => void
}

export default function ProblemSelector({ onSelect }: ProblemSelectorProps) {
  const problems = [
    {
      id: "tsp",
      title: "Traveling Salesman",
      description: "Find the shortest route visiting all cities exactly once",
      icon: "🚗",
      color: "from-blue-500/20 to-blue-600/20 border-blue-200 dark:border-blue-800",
      accent: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      id: "knapsack",
      title: "0/1 Knapsack",
      description: "Maximize value while staying within weight constraints",
      icon: "📦",
      color: "from-purple-500/20 to-purple-600/20 border-purple-200 dark:border-purple-800",
      accent: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    },
    {
      id: "production",
      title: "Production & Distribution",
      description: "Optimize factory production and warehouse distribution",
      icon: "🏭",
      color: "from-emerald-500/20 to-emerald-600/20 border-emerald-200 dark:border-emerald-800",
      accent: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
  ]

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-12 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3 text-balance">Choose Your Problem</h2>
        <p className="text-lg text-muted-foreground text-balance">
          Select an optimization problem and input your parameters to get started
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {problems.map((problem) => (
          <button
            key={problem.id}
            onClick={() => onSelect(problem.id as any)}
            className={`relative group overflow-hidden rounded-2xl border-2 transition-all duration-300 hover:shadow-xl hover:scale-105 active:scale-95 bg-gradient-to-br ${problem.color}`}
          >
            <div className="p-8 text-left relative z-10">
              <div
                className={`w-14 h-14 rounded-xl ${problem.accent} flex items-center justify-center mb-4 text-2xl group-hover:scale-110 transition-transform`}
              >
                {problem.icon}
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{problem.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{problem.description}</p>
              <div className="mt-6 text-sm font-medium text-primary group-hover:gap-2 flex items-center gap-1 transition-all">
                Start Solving →
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        ))}
      </div>
    </div>
  )
}
