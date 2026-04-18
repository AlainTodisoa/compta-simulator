import { type ElementType } from "react"
import { AlertTriangle, TrendingDown, TrendingUp, Euro, Receipt, Building2, Calculator } from "lucide-react"
import type { TaxResult, TaxFormData } from "@/types"
import { COTISATIONS_RATES } from "@/lib/constants"
import { formatCurrency, formatPercent } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Separator } from "./ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"

interface TaxResultsProps {
  result: TaxResult
  formData: TaxFormData
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = "default",
}: {
  title: string
  value: string
  subtitle?: string
  icon: ElementType
  variant?: "default" | "success" | "warning" | "destructive"
}) {
  const colors = {
    default: "bg-card border",
    success: "bg-green-50 border-green-200",
    warning: "bg-amber-50 border-amber-200",
    destructive: "bg-red-50 border-red-200",
  }
  const iconColors = {
    default: "text-primary",
    success: "text-green-600",
    warning: "text-amber-600",
    destructive: "text-red-600",
  }
  const textColors = {
    default: "text-foreground",
    success: "text-green-900",
    warning: "text-amber-900",
    destructive: "text-red-900",
  }

  return (
    <div className={`rounded-lg border p-4 ${colors[variant]}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-muted-foreground">{title}</span>
        <Icon className={`h-4 w-4 ${iconColors[variant]}`} />
      </div>
      <div className={`text-2xl font-bold ${textColors[variant]}`}>{value}</div>
      {subtitle && <div className="text-xs text-muted-foreground mt-1">{subtitle}</div>}
    </div>
  )
}

function LineItem({
  label,
  value,
  detail,
  highlight,
  negative,
}: {
  label: string
  value: string
  detail?: string
  highlight?: boolean
  negative?: boolean
}) {
  return (
    <div className={`flex items-start justify-between py-2 ${highlight ? "font-semibold" : ""}`}>
      <div>
        <span className={`text-sm ${highlight ? "text-foreground" : "text-muted-foreground"}`}>{label}</span>
        {detail && <div className="text-xs text-muted-foreground">{detail}</div>}
      </div>
      <span className={`text-sm font-medium ml-4 shrink-0 ${negative ? "text-red-600" : highlight ? "text-foreground" : ""}`}>
        {value}
      </span>
    </div>
  )
}

function ThresholdAlert({ result }: { result: TaxResult }) {
  if (!result.isAboveTvaBase && !result.isAbovePlafondRegime) return null

  return (
    <div className="space-y-2">
      {result.isAbovePlafondRegime && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
          <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
          <div className="text-sm">
            <strong className="text-red-800">Dépassement du plafond régime micro !</strong>
            <p className="text-red-700 mt-0.5">
              Votre CA ({formatCurrency(result.annualRevenue)}) dépasse le plafond de {formatCurrency(result.plafondRegime)}. Si ce dépassement persiste 2 ans consécutifs, vous quittez le régime micro-entrepreneur.
            </p>
          </div>
        </div>
      )}
      {result.isAboveTvaAugmente && !result.isAbovePlafondRegime && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
          <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
          <div className="text-sm">
            <strong className="text-red-800">Seuil majoré TVA dépassé !</strong>
            <p className="text-red-700 mt-0.5">
              Vous dépassez {formatCurrency(result.plafondTvaAugmente)}. Vous êtes obligatoirement assujetti à la TVA dès maintenant.
            </p>
          </div>
        </div>
      )}
      {result.isAboveTvaBase && !result.isAboveTvaAugmente && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
          <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <div className="text-sm">
            <strong className="text-amber-800">Seuil de base TVA dépassé</strong>
            <p className="text-amber-700 mt-0.5">
              Votre CA dépasse {formatCurrency(result.plafondTvaBase)}. Si vous dépassez aussi le seuil majoré ({formatCurrency(result.plafondTvaAugmente)}) deux années de suite, vous perdez la franchise en base.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export function TaxResults({ result, formData }: TaxResultsProps) {
  const cotisationsLabel = COTISATIONS_RATES[formData.activityType].label
  const incomeTax = result.versementLiberatoire ?? result.estimatedIR ?? 0
  const netAnnual = result.annualRevenue - result.cotisationsSociales - incomeTax - (formData.isTvaAssujetti ? result.tvaNette : 0)

  return (
    <div className="space-y-6">
      <ThresholdAlert result={result} />

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          title="Net mensuel estimé"
          value={formatCurrency(result.netMonthlyEstimated)}
          subtitle="Après charges sociales et impôts"
          icon={Euro}
          variant={result.netMonthlyEstimated > 0 ? "success" : "destructive"}
        />
        <StatCard
          title="Charges totales estimées"
          value={formatCurrency(result.totalChargesEstimated)}
          subtitle={formatPercent(result.totalChargesEstimated / result.annualRevenue) + " du CA"}
          icon={TrendingDown}
          variant="warning"
        />
        <StatCard
          title="Cotisations sociales"
          value={formatCurrency(result.cotisationsSociales)}
          subtitle={`${formatPercent(result.cotisationsRate)} · ${formData.hasAcre ? "ACRE" : "Taux normal"}`}
          icon={Receipt}
          variant="default"
        />
        <StatCard
          title={result.versementLiberatoire != null ? "Versement libératoire" : "IR estimé (indicatif)"}
          value={formatCurrency(incomeTax)}
          subtitle={result.versementLiberatoire != null
            ? `${formatPercent(result.versementLiberatoireRate!)} sur CA`
            : "Personne seule, hors autres revenus"
          }
          icon={Building2}
          variant="default"
        />
      </div>

      {/* Detailed breakdown tabs */}
      <Tabs defaultValue="ir">
        <TabsList className="w-full">
          <TabsTrigger value="ir" className="flex-1">Impôt sur le revenu</TabsTrigger>
          <TabsTrigger value="cotisations" className="flex-1">Cotisations sociales</TabsTrigger>
          {formData.isTvaAssujetti && (
            <TabsTrigger value="tva" className="flex-1">TVA</TabsTrigger>
          )}
          <TabsTrigger value="cfe" className="flex-1">CFE</TabsTrigger>
        </TabsList>

        <TabsContent value="ir">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                Calcul de l'impôt sur le revenu
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-0 divide-y">
              <LineItem
                label="Chiffre d'affaires"
                value={formatCurrency(result.annualRevenue)}
              />
              <LineItem
                label={`Abattement forfaitaire (${formatPercent(result.abatementRate)})`}
                value={`− ${formatCurrency(result.abatementAmount)}`}
                detail="Remplace la déduction des charges réelles"
                negative
              />
              <LineItem
                label="Revenu professionnel net imposable"
                value={formatCurrency(result.revenuImposable)}
                highlight
              />

              {result.versementLiberatoire != null ? (
                <>
                  <Separator className="my-2" />
                  <div className="py-3 text-sm space-y-1">
                    <p className="font-medium">Versement libératoire activé</p>
                    <p className="text-muted-foreground">
                      Taux {formatPercent(result.versementLiberatoireRate!)} appliqué directement sur le CA de {formatCurrency(result.annualRevenue)}.
                    </p>
                  </div>
                  <LineItem
                    label="Versement libératoire annuel"
                    value={formatCurrency(result.versementLiberatoire)}
                    highlight
                  />
                  <LineItem
                    label="Mensuel"
                    value={formatCurrency(result.versementLiberatoire / 12)}
                  />
                </>
              ) : (
                <>
                  <Separator className="my-2" />
                  <div className="py-2 text-sm text-muted-foreground">
                    Barème progressif 2025 (personne seule — indicatif uniquement)
                  </div>
                  {result.irBrackets.map((bracket, i) => (
                    <LineItem
                      key={i}
                      label={bracket.label}
                      value={formatCurrency(bracket.tax)}
                      detail={`${formatCurrency(bracket.taxable)} × ${formatPercent(bracket.rate)}`}
                    />
                  ))}
                  {result.irBrackets.length === 0 && (
                    <div className="py-3 text-sm text-green-700">
                      Revenu en-dessous de la première tranche imposable (11 497 €). Impôt = 0 €.
                    </div>
                  )}
                  <LineItem
                    label="IR total estimé"
                    value={formatCurrency(result.estimatedIR ?? 0)}
                    highlight
                  />
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cotisations">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Receipt className="h-4 w-4" />
                Cotisations sociales URSSAF
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-0 divide-y">
              <LineItem label="Nature de l'activité" value={cotisationsLabel} />
              <LineItem
                label={`Taux applicable${formData.hasAcre ? " (ACRE)" : ""}`}
                value={formatPercent(result.cotisationsRate)}
                detail={formData.hasAcre ? "Réduction de 50% pendant ~21 mois" : undefined}
              />
              <LineItem label="Chiffre d'affaires" value={formatCurrency(result.annualRevenue)} />
              <LineItem
                label="Cotisations annuelles"
                value={formatCurrency(result.cotisationsSociales)}
                highlight
              />
              <LineItem
                label="Cotisations mensuelles"
                value={formatCurrency(result.cotisationsSociales / 12)}
              />
              <LineItem
                label="Cotisations trimestrielles"
                value={formatCurrency(result.cotisationsSociales / 4)}
              />
              <div className="py-3 text-xs text-muted-foreground">
                Inclut : retraite de base, retraite complémentaire, invalidité-décès, maladie-maternité, allocations familiales, CSG-CRDS.
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {formData.isTvaAssujetti && (
          <TabsContent value="tva">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Calcul de la TVA
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-0 divide-y">
                <LineItem
                  label={`TVA collectée (${formData.tvaRate}% sur ${formatCurrency(result.annualRevenue)})`}
                  value={formatCurrency(result.tvaCollectee)}
                />
                <LineItem
                  label="TVA déductible sur achats"
                  value={`− ${formatCurrency(result.tvaDeductible)}`}
                  detail={`Achats HT : ${formatCurrency(result.totalPurchasesHT)}`}
                  negative
                />
                <LineItem
                  label="TVA nette due à l'État"
                  value={formatCurrency(Math.max(0, result.tvaNette))}
                  highlight
                />
                {result.tvaNette < 0 && (
                  <div className="py-3 text-sm text-green-700">
                    Crédit de TVA : {formatCurrency(Math.abs(result.tvaNette))} — remboursable ou reportable.
                  </div>
                )}
                <LineItem label="TVA mensualisée" value={formatCurrency(Math.max(0, result.tvaNette) / 12)} />
              </CardContent>
            </Card>
          </TabsContent>
        )}

        <TabsContent value="cfe">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Cotisation Foncière des Entreprises (CFE)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {result.cfeMin === 0 ? (
                <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-800">
                  <strong>Exonération CFE</strong> — Votre CA est inférieur à 5 000 €. Vous êtes exonéré de la cotisation minimale de CFE.
                </div>
              ) : (
                <>
                  <div className="space-y-0 divide-y">
                    <LineItem
                      label="CFE estimée (minimum)"
                      value={formatCurrency(result.cfeMin)}
                      detail="Fourchette basse selon la commune"
                    />
                    <LineItem
                      label="CFE estimée (maximum)"
                      value={formatCurrency(result.cfeMax)}
                      detail="Fourchette haute selon la commune"
                    />
                  </div>
                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800 space-y-1">
                    <p><strong>Important :</strong> La CFE est fixée par votre commune et notifiée en novembre. Échéance de paiement : 15 décembre.</p>
                    <p>Exonération la première année civile d'activité.</p>
                    <p>Exonération permanente si CA ≤ 5 000 €.</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Annual summary */}
      <Card className="bg-slate-50 border-slate-200">
        <CardHeader>
          <CardTitle className="text-base">Récapitulatif annuel</CardTitle>
        </CardHeader>
        <CardContent className="space-y-0 divide-y">
          <LineItem label="Chiffre d'affaires brut" value={formatCurrency(result.annualRevenue)} />
          <LineItem
            label="Cotisations sociales"
            value={`− ${formatCurrency(result.cotisationsSociales)}`}
            negative
          />
          <LineItem
            label={result.versementLiberatoire != null ? "Versement libératoire (IR)" : "Impôt sur le revenu (estimé)"}
            value={`− ${formatCurrency(incomeTax)}`}
            negative
          />
          {formData.isTvaAssujetti && result.tvaNette > 0 && (
            <LineItem
              label="TVA nette versée"
              value={`− ${formatCurrency(result.tvaNette)}`}
              negative
            />
          )}
          <LineItem
            label={`CFE (estimation : ${formatCurrency(result.cfeMin)}–${formatCurrency(result.cfeMax)})`}
            value={`≈ − ${formatCurrency(result.cfeMin)}`}
            negative
          />
          <Separator className="my-1" />
          <LineItem
            label="Revenu net annuel estimé"
            value={formatCurrency(netAnnual)}
            highlight
          />
          <LineItem
            label="Revenu net mensuel estimé"
            value={formatCurrency(netAnnual / 12)}
            highlight
          />
        </CardContent>
      </Card>
    </div>
  )
}
