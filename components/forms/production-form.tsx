"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

interface ProductionFormProps {
  onSolve: (data: any) => void
}

export default function ProductionForm({ onSolve }: ProductionFormProps) {
  const [factories, setFactories] = useState(2)
  const [warehouses, setWarehouses] = useState(2)
  const [products, setProducts] = useState(1)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    capacities: ["100", "150"],
    fixedCosts: ["500", "600"],
    demands: Array(2)
      .fill(null)
      .map(() => Array(1).fill("50")),
    transportCosts: Array(2)
      .fill(null)
      .map(() => Array(2).fill("10")),
    productionA: "1",
    productionB: "0.5",
  })

  const updateFactoryCount = (newFactoryCount: number) => {
    setFactories(newFactoryCount)
    const newCaps = Array(newFactoryCount).fill("100")
    const newCosts = Array(newFactoryCount).fill("500")
    const newTransport = Array(newFactoryCount)
      .fill(null)
      .map(() => Array(warehouses).fill("10"))
    setFormData({
      ...formData,
      capacities: newCaps,
      fixedCosts: newCosts,
      transportCosts: newTransport,
    })
  }

  const updateWarehouseCount = (newWarehouseCount: number) => {
    setWarehouses(newWarehouseCount)
    const newDemands = Array(newWarehouseCount)
      .fill(null)
      .map(() => Array(products).fill("50"))
    const newTransport = Array(factories)
      .fill(null)
      .map(() => Array(newWarehouseCount).fill("10"))
    setFormData({
      ...formData,
      demands: newDemands,
      transportCosts: newTransport,
    })
  }

  const updateProductCount = (newProductCount: number) => {
    setProducts(newProductCount)
    const newDemands = Array(warehouses)
      .fill(null)
      .map(() => Array(newProductCount).fill("50"))
    setFormData({
      ...formData,
      demands: newDemands,
    })
  }

  const handleSolve = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/solve-production", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          factories,
          warehouses,
          products,
          capacities: formData.capacities.map(Number),
          fixedCosts: formData.fixedCosts.map(Number),
          demands: formData.demands.map((row) => row.map(Number)),
          transportCosts: formData.transportCosts.map((row) => row.map(Number)),
          productionA: Number.parseFloat(formData.productionA),
          productionB: Number.parseFloat(formData.productionB),
        }),
      })
      const result = await response.json()
      onSolve({ type: "production", ...result })
    } catch (error) {
      onSolve({ type: "production", error: error instanceof Error ? error.message : "Unknown error" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2">
      {/* Problem dimensions */}
      <div className="grid grid-cols-3 gap-3 sticky top-0 bg-background z-10 pb-2">
        <div>
          <label className="block text-xs font-medium text-foreground mb-1">Factories</label>
          <input
            type="number"
            min={1}
            max={5}
            value={factories}
            onChange={(e) => updateFactoryCount(Number.parseInt(e.target.value) || 1)}
            disabled={loading}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-foreground mb-1">Warehouses</label>
          <input
            type="number"
            min={1}
            max={5}
            value={warehouses}
            onChange={(e) => updateWarehouseCount(Number.parseInt(e.target.value) || 1)}
            disabled={loading}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-foreground mb-1">Products</label>
          <input
            type="number"
            min={1}
            max={3}
            value={products}
            onChange={(e) => updateProductCount(Number.parseInt(e.target.value) || 1)}
            disabled={loading}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
          />
        </div>
      </div>

      {/* Factory Capacities */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-foreground">Factory Capacities</label>
        <div className="space-y-2">
          {formData.capacities.map((cap, idx) => (
            <input
              key={`cap-${idx}`}
              type="number"
              value={cap}
              onChange={(e) => {
                const newCaps = [...formData.capacities]
                newCaps[idx] = e.target.value
                setFormData({ ...formData, capacities: newCaps })
              }}
              placeholder={`Factory ${idx + 1} capacity`}
              className="w-full px-3 py-2 text-sm rounded border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          ))}
        </div>
      </div>

      {/* Fixed Costs */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-foreground">Fixed Costs per Factory</label>
        <div className="space-y-2">
          {formData.fixedCosts.map((cost, idx) => (
            <input
              key={`fixed-${idx}`}
              type="number"
              value={cost}
              onChange={(e) => {
                const newCosts = [...formData.fixedCosts]
                newCosts[idx] = e.target.value
                setFormData({ ...formData, fixedCosts: newCosts })
              }}
              placeholder={`Factory ${idx + 1} fixed cost`}
              className="w-full px-3 py-2 text-sm rounded border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          ))}
        </div>
      </div>

      {/* Warehouse Demands */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-foreground">Warehouse Demands (Product Units)</label>
        <div className="space-y-3">
          {formData.demands.map((warehouseDemands, warehouseIdx) => (
            <div key={`warehouse-${warehouseIdx}`} className="bg-background/50 rounded-lg p-3 border border-border/50">
              <p className="text-xs font-medium text-foreground/70 mb-2">Warehouse {warehouseIdx + 1}</p>
              <div className="grid grid-cols-2 gap-2">
                {warehouseDemands.map((demand, productIdx) => (
                  <input
                    key={`demand-${warehouseIdx}-${productIdx}`}
                    type="number"
                    value={demand}
                    onChange={(e) => {
                      const newDemands = formData.demands.map((row) => [...row])
                      newDemands[warehouseIdx][productIdx] = e.target.value
                      setFormData({ ...formData, demands: newDemands })
                    }}
                    placeholder={`Product ${productIdx + 1}`}
                    className="w-full px-2 py-1 text-xs rounded border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Transportation Costs */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-foreground">Transportation Costs (per Unit)</label>
        <div className="space-y-3">
          {formData.transportCosts.map((factoryCosts, factoryIdx) => (
            <div key={`transport-${factoryIdx}`} className="bg-background/50 rounded-lg p-3 border border-border/50">
              <p className="text-xs font-medium text-foreground/70 mb-2">Factory {factoryIdx + 1} → Warehouses</p>
              <div className="grid grid-cols-2 gap-2">
                {factoryCosts.map((cost, warehouseIdx) => (
                  <input
                    key={`transport-${factoryIdx}-${warehouseIdx}`}
                    type="number"
                    step="0.5"
                    value={cost}
                    onChange={(e) => {
                      const newTransport = formData.transportCosts.map((row) => [...row])
                      newTransport[factoryIdx][warehouseIdx] = e.target.value
                      setFormData({ ...formData, transportCosts: newTransport })
                    }}
                    placeholder={`To Warehouse ${warehouseIdx + 1}`}
                    className="w-full px-2 py-1 text-xs rounded border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Production Cost Coefficients */}
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-foreground">Production Cost Function</label>
        <p className="text-xs text-foreground/60">Cost = a × quantity + b × quantity²</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">Coefficient a (linear)</label>
            <input
              type="number"
              step="0.1"
              value={formData.productionA}
              onChange={(e) => setFormData({ ...formData, productionA: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">Coefficient b (quadratic)</label>
            <input
              type="number"
              step="0.1"
              value={formData.productionB}
              onChange={(e) => setFormData({ ...formData, productionB: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
          </div>
        </div>
      </div>

      <Button
        onClick={handleSolve}
        disabled={loading}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 rounded-lg transition-all sticky bottom-0 disabled:opacity-50"
      >
        {loading ? "Solving..." : "Solve Production Problem"}
      </Button>
    </div>
  )
}
