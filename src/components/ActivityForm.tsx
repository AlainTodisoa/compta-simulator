import { Info } from "lucide-react"
import type { ActivityType, TaxFormData } from "@/types"
import { COTISATIONS_RATES, ABATTEMENT_RATES, VERSEMENT_LIBERATOIRE_RATES } from "@/lib/constants"
import { formatPercent } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card"
import { Label } from "./ui/label"
import { Input } from "./ui/input"
import { Switch } from "./ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip"
import { Badge } from "./ui/badge"

interface ActivityFormProps {
  data: TaxFormData
  onChange: (updates: Partial<TaxFormData>) => void
}

const ACTIVITY_OPTIONS: { value: ActivityType; label: string; description: string }[] = [
  {
    value: "bic-vente",
    label: "Vente de marchandises",
    description: "Commerce, e-commerce, artisans (vente), hébergement",
  },
  {
    value: "bic-service",
    label: "Prestations de services BIC",
    description: "Artisans (services), agents commerciaux, services commerciaux",
  },
  {
    value: "bnc-standard",
    label: "Profession libérale (URSSAF)",
    description: "Consultants, formateurs, développeurs, traducteurs...",
  },
  {
    value: "bnc-cipav",
    label: "Profession libérale (CIPAV)",
    description: "Architectes, géomètres, ingénieurs, psychologues...",
  },
]

function InfoTooltip({ content }: { content: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Info className="h-4 w-4 text-muted-foreground cursor-help inline-block ml-1" />
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">{content}</TooltipContent>
    </Tooltip>
  )
}

export function ActivityForm({ data, onChange }: ActivityFormProps) {
  const rates = COTISATIONS_RATES[data.activityType]
  const abatement = ABATTEMENT_RATES[data.activityType]
  const vlRate = VERSEMENT_LIBERATOIRE_RATES[data.activityType]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Type d'activité</CardTitle>
          <CardDescription>Sélectionnez votre catégorie pour des taux corrects</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="activity-type">Nature de l'activité</Label>
            <Select
              value={data.activityType}
              onValueChange={(v) => onChange({ activityType: v as ActivityType })}
            >
              <SelectTrigger id="activity-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ACTIVITY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    <div>
                      <div className="font-medium">{opt.label}</div>
                      <div className="text-xs text-muted-foreground">{opt.description}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="rounded-md bg-blue-50 p-3 text-center">
              <div className="text-xs text-muted-foreground mb-1">Cotisations sociales</div>
              <div className="text-lg font-bold text-blue-700">{formatPercent(rates.normal)}</div>
            </div>
            <div className="rounded-md bg-green-50 p-3 text-center">
              <div className="text-xs text-muted-foreground mb-1">Abattement IR</div>
              <div className="text-lg font-bold text-green-700">{formatPercent(abatement)}</div>
            </div>
            <div className="rounded-md bg-purple-50 p-3 text-center">
              <div className="text-xs text-muted-foreground mb-1">Versement lib.</div>
              <div className="text-lg font-bold text-purple-700">{formatPercent(vlRate)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Chiffre d'affaires annuel</CardTitle>
          <CardDescription>Montant HT (hors TVA)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="revenue">CA annuel (€ HT)</Label>
            <div className="relative">
              <Input
                id="revenue"
                type="number"
                min={0}
                step={100}
                value={data.annualRevenue || ""}
                onChange={(e) => onChange({ annualRevenue: parseFloat(e.target.value) || 0 })}
                placeholder="Ex: 40 000"
                className="pr-8"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">€</span>
            </div>
            {data.annualRevenue > 0 && (
              <p className="text-sm text-muted-foreground">
                ≈ {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(data.annualRevenue / 12)} / mois
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Options fiscales</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <Label htmlFor="acre" className="cursor-pointer flex items-center gap-1">
                ACRE (1ère année)
                <InfoTooltip content="L'Aide à la Création ou Reprise d'Entreprise réduit vos cotisations sociales de 50% pendant les 7 premiers trimestres civils (~21 mois). Taux ACRE 2025 : vente 6,15% · BIC service 10,6% · BNC 12,3%." />
              </Label>
              {data.hasAcre && (
                <Badge variant="success" className="mt-1 text-xs">
                  Taux réduit : {formatPercent(rates.acre)}
                </Badge>
              )}
            </div>
            <Switch
              id="acre"
              checked={data.hasAcre}
              onCheckedChange={(v) => onChange({ hasAcre: v })}
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <Label htmlFor="versement-lib" className="cursor-pointer flex items-center gap-1">
                Versement libératoire
                <InfoTooltip content="Option pour payer l'impôt sur le revenu directement avec vos cotisations, au taux forfaitaire de votre activité. Éligible si votre RFR N-2 ne dépasse pas 28 797 € par part. À demander avant le 30/09 pour l'année suivante." />
              </Label>
              {data.hasVersementLiberatoire && (
                <Badge variant="info" className="mt-1 text-xs">
                  Taux : {formatPercent(vlRate)} sur le CA
                </Badge>
              )}
            </div>
            <Switch
              id="versement-lib"
              checked={data.hasVersementLiberatoire}
              onCheckedChange={(v) => onChange({ hasVersementLiberatoire: v })}
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <Label htmlFor="tva-assujetti" className="cursor-pointer flex items-center gap-1">
                Assujetti à la TVA
                <InfoTooltip content="Par défaut, les auto-entrepreneurs bénéficient de la franchise en base de TVA (pas de TVA collectée ni déductible). Vous pouvez y être assujetti soit volontairement, soit si votre CA dépasse les seuils (85 000 € vente / 37 500 € services)." />
              </Label>
              {!data.isTvaAssujetti && (
                <Badge variant="secondary" className="mt-1 text-xs">
                  Franchise en base
                </Badge>
              )}
            </div>
            <Switch
              id="tva-assujetti"
              checked={data.isTvaAssujetti}
              onCheckedChange={(v) => onChange({ isTvaAssujetti: v })}
            />
          </div>

          {data.isTvaAssujetti && (
            <div className="space-y-2 pl-2 border-l-2 border-primary/20">
              <Label htmlFor="tva-rate">Taux de TVA appliqué</Label>
              <Select
                value={String(data.tvaRate)}
                onValueChange={(v) => onChange({ tvaRate: parseFloat(v) })}
              >
                <SelectTrigger id="tva-rate">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="20">20% – Taux normal</SelectItem>
                  <SelectItem value="10">10% – Taux intermédiaire</SelectItem>
                  <SelectItem value="5.5">5,5% – Taux réduit</SelectItem>
                  <SelectItem value="2.1">2,1% – Taux particulier</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
