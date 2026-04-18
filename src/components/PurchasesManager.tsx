import { Plus, Trash2, ShoppingCart, Info } from "lucide-react"
import type { Purchase, TaxFormData } from "@/types"
import { generateId, formatCurrency } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { Badge } from "./ui/badge"

interface PurchasesManagerProps {
  isTvaAssujetti: boolean
  purchases: Purchase[]
  onChange: (updates: Partial<TaxFormData>) => void
}

const TVA_OPTIONS = [
  { value: "20", label: "TVA 20%" },
  { value: "10", label: "TVA 10%" },
  { value: "5.5", label: "TVA 5,5%" },
  { value: "0", label: "Sans TVA" },
]

function PurchaseRow({
  purchase,
  onUpdate,
  onDelete,
}: {
  purchase: Purchase
  onUpdate: (id: string, field: keyof Purchase, value: string | number) => void
  onDelete: (id: string) => void
}) {
  return (
    <div className="grid grid-cols-[1fr_auto_auto_auto] gap-2 items-center">
      <Input
        placeholder="Description (ex: Ordinateur, Abonnement...)"
        value={purchase.description}
        onChange={(e) => onUpdate(purchase.id, "description", e.target.value)}
        className="text-sm"
      />
      <div className="relative w-32">
        <Input
          type="number"
          min={0}
          step={0.01}
          placeholder="Montant HT"
          value={purchase.amountHT || ""}
          onChange={(e) => onUpdate(purchase.id, "amountHT", parseFloat(e.target.value) || 0)}
          className="text-sm pr-6"
        />
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">€</span>
      </div>
      <Select
        value={String(purchase.tvaRate)}
        onValueChange={(v) => onUpdate(purchase.id, "tvaRate", parseFloat(v))}
      >
        <SelectTrigger className="w-28 text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {TVA_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onDelete(purchase.id)}
        className="text-destructive hover:text-destructive hover:bg-destructive/10"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  )
}

export function PurchasesManager({ isTvaAssujetti, purchases, onChange }: PurchasesManagerProps) {
  const totalHT = purchases.reduce((sum, p) => sum + p.amountHT, 0)
  const totalTVA = purchases.reduce((sum, p) => sum + p.amountHT * (p.tvaRate / 100), 0)
  const totalTTC = totalHT + totalTVA

  function addPurchase() {
    const newPurchase: Purchase = {
      id: generateId(),
      description: "",
      amountHT: 0,
      tvaRate: 20,
    }
    onChange({ purchases: [...purchases, newPurchase] })
  }

  function updatePurchase(id: string, field: keyof Purchase, value: string | number) {
    onChange({
      purchases: purchases.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    })
  }

  function deletePurchase(id: string) {
    onChange({ purchases: purchases.filter((p) => p.id !== id) })
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Achats professionnels
            </CardTitle>
            <CardDescription className="mt-1">
              {isTvaAssujetti
                ? "La TVA sur vos achats sera déduite de la TVA collectée."
                : "TVA non récupérable (franchise en base). Suivi informatif uniquement."}
            </CardDescription>
          </div>
          {!isTvaAssujetti && (
            <Badge variant="warning" className="shrink-0">
              <Info className="h-3 w-3 mr-1" />
              Pas de TVA récup.
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {purchases.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm border-2 border-dashed rounded-lg">
            Aucun achat enregistré. Cliquez sur "Ajouter" pour commencer.
          </div>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-[1fr_auto_auto_auto] gap-2 pb-1">
              <Label className="text-xs text-muted-foreground">Description</Label>
              <Label className="text-xs text-muted-foreground w-32">Montant HT</Label>
              <Label className="text-xs text-muted-foreground w-28">Taux TVA</Label>
              <div className="w-10" />
            </div>
            {purchases.map((purchase) => (
              <PurchaseRow
                key={purchase.id}
                purchase={purchase}
                onUpdate={updatePurchase}
                onDelete={deletePurchase}
              />
            ))}
          </div>
        )}

        <Button variant="outline" size="sm" onClick={addPurchase} className="w-full">
          <Plus className="h-4 w-4" />
          Ajouter un achat
        </Button>

        {purchases.length > 0 && (
          <div className="rounded-lg bg-muted p-3 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total HT</span>
              <span className="font-medium">{formatCurrency(totalHT)}</span>
            </div>
            {isTvaAssujetti && (
              <>
                <div className="flex justify-between text-green-700">
                  <span>TVA déductible</span>
                  <span className="font-medium">− {formatCurrency(totalTVA)}</span>
                </div>
                <div className="flex justify-between border-t pt-1.5 font-semibold">
                  <span>Total TTC</span>
                  <span>{formatCurrency(totalTTC)}</span>
                </div>
              </>
            )}
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          <strong>Rappel :</strong> En régime micro, l'abattement forfaitaire remplace la déduction des charges réelles pour l'impôt sur le revenu. Ces achats n'impactent pas votre base imposable IR.
        </p>
      </CardContent>
    </Card>
  )
}
