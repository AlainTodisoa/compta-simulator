import { useState, useMemo } from "react"
import type { TaxFormData } from "@/types"
import { calculateTaxes } from "@/lib/calculator"
import { ActivityForm } from "./ActivityForm"
import { PurchasesManager } from "./PurchasesManager"
import { TaxResults } from "./TaxResults"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
import { Settings, ShoppingCart, BarChart3 } from "lucide-react"

const DEFAULT_FORM_DATA: TaxFormData = {
  activityType: "bnc-standard",
  annualRevenue: 0,
  hasAcre: false,
  hasVersementLiberatoire: false,
  isTvaAssujetti: false,
  tvaRate: 20,
  purchases: [],
}

export function TaxCalculator() {
  const [formData, setFormData] = useState<TaxFormData>(DEFAULT_FORM_DATA)

  function handleChange(updates: Partial<TaxFormData>) {
    setFormData((prev) => ({ ...prev, ...updates }))
  }

  const result = useMemo(() => {
    if (formData.annualRevenue <= 0) return null
    return calculateTaxes(formData)
  }, [formData])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="border-b bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="rounded-lg bg-primary p-2">
            <BarChart3 className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Calculateur Taxes Auto-Entrepreneur</h1>
            <p className="text-sm text-muted-foreground">France · Barèmes 2025 · URSSAF, IR, TVA, CFE</p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="lg:grid lg:grid-cols-[480px_1fr] lg:gap-8">
          {/* Left panel: form */}
          <div>
            <Tabs defaultValue="parametres">
              <TabsList className="w-full mb-4">
                <TabsTrigger value="parametres" className="flex-1 gap-2">
                  <Settings className="h-4 w-4" />
                  Paramètres
                </TabsTrigger>
                <TabsTrigger value="achats" className="flex-1 gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  Achats
                  {formData.purchases.length > 0 && (
                    <span className="ml-1 rounded-full bg-primary text-primary-foreground text-xs px-1.5 py-0.5 leading-none">
                      {formData.purchases.length}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="parametres">
                <ActivityForm data={formData} onChange={handleChange} />
              </TabsContent>

              <TabsContent value="achats">
                <PurchasesManager
                  isTvaAssujetti={formData.isTvaAssujetti}
                  purchases={formData.purchases}
                  onChange={handleChange}
                />
              </TabsContent>
            </Tabs>
          </div>

          {/* Right panel: results */}
          <div className="mt-8 lg:mt-0">
            {result ? (
              <TaxResults result={result} formData={formData} />
            ) : (
              <div className="flex flex-col items-center justify-center h-full min-h-64 rounded-xl border-2 border-dashed border-border bg-white text-center p-12">
                <BarChart3 className="h-12 w-12 text-muted-foreground/40 mb-4" />
                <h2 className="text-lg font-semibold text-muted-foreground">Résultats</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Renseignez votre chiffre d'affaires annuel pour voir le calcul détaillé.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-muted-foreground space-y-1">
          <p>Barèmes URSSAF, DGFIP et Service-Public.fr en vigueur en 2025. Calcul indicatif, non contractuel.</p>
          <p>L'impôt sur le revenu estimé est calculé pour une personne seule sans autres revenus. Consultez un expert-comptable pour une situation personnalisée.</p>
        </div>
      </footer>
    </div>
  )
}
