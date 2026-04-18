import type { TaxFormData, TaxResult } from "@/types"
import {
  COTISATIONS_RATES,
  VERSEMENT_LIBERATOIRE_RATES,
  ABATTEMENT_RATES,
  ABATTEMENT_MINIMUM,
  PLAFONDS,
  TVA_SEUILS,
  IR_BRACKETS,
  getCfeEstimate,
} from "./constants"

function calculateProgressiveIR(taxableIncome: number) {
  const brackets: Array<{ label: string; taxable: number; rate: number; tax: number }> = []
  let totalTax = 0

  for (const bracket of IR_BRACKETS) {
    if (taxableIncome <= bracket.min) break
    const taxableInBracket = Math.min(taxableIncome, bracket.max) - bracket.min
    const taxInBracket = taxableInBracket * bracket.rate
    totalTax += taxInBracket
    if (taxableInBracket > 0) {
      brackets.push({
        label: bracket.label,
        taxable: taxableInBracket,
        rate: bracket.rate,
        tax: taxInBracket,
      })
    }
  }

  return { totalTax, brackets }
}

export function calculateTaxes(data: TaxFormData): TaxResult {
  const { activityType, annualRevenue, hasAcre, hasVersementLiberatoire, isTvaAssujetti, tvaRate, purchases } = data

  const plafondRegime = PLAFONDS[activityType]
  const { base: plafondTvaBase, augmente: plafondTvaAugmente } = TVA_SEUILS[activityType]
  const cotisationsConfig = COTISATIONS_RATES[activityType]
  const abatementRate = ABATTEMENT_RATES[activityType]

  // ── Social contributions ────────────────────────────────────────────────
  const cotisationsRate = hasAcre ? cotisationsConfig.acre : cotisationsConfig.normal
  const cotisationsSociales = annualRevenue * cotisationsRate

  // ── Income tax (abatement on CA) ────────────────────────────────────────
  const rawAbatement = annualRevenue * abatementRate
  const abatementAmount = Math.max(rawAbatement, ABATTEMENT_MINIMUM)
  const revenuImposable = Math.max(0, annualRevenue - abatementAmount)

  let versementLiberatoireRate: number | null = null
  let versementLiberatoire: number | null = null
  let estimatedIR: number | null = null
  let irBrackets: Array<{ label: string; taxable: number; rate: number; tax: number }> = []

  if (hasVersementLiberatoire) {
    versementLiberatoireRate = VERSEMENT_LIBERATOIRE_RATES[activityType]
    versementLiberatoire = annualRevenue * versementLiberatoireRate
  } else {
    const { totalTax, brackets } = calculateProgressiveIR(revenuImposable)
    estimatedIR = totalTax
    irBrackets = brackets
  }

  // ── TVA ─────────────────────────────────────────────────────────────────
  const totalPurchasesHT = purchases.reduce((sum, p) => sum + p.amountHT, 0)
  const totalPurchasesTVA = purchases.reduce((sum, p) => sum + p.amountHT * (p.tvaRate / 100), 0)

  const tvaCollectee = isTvaAssujetti ? annualRevenue * (tvaRate / 100) : 0
  const tvaDeductible = isTvaAssujetti ? totalPurchasesTVA : 0
  const tvaNette = tvaCollectee - tvaDeductible

  // ── CFE ─────────────────────────────────────────────────────────────────
  const { min: cfeMin, max: cfeMax } = getCfeEstimate(annualRevenue)

  // ── Summary ─────────────────────────────────────────────────────────────
  const incomeTax = versementLiberatoire ?? estimatedIR ?? 0
  const totalChargesEstimated = cotisationsSociales + incomeTax + tvaNette + cfeMin
  const netMonthlyEstimated = (annualRevenue - totalChargesEstimated) / 12

  return {
    annualRevenue,
    monthlyRevenue: annualRevenue / 12,
    plafondRegime,
    plafondTvaBase,
    plafondTvaAugmente,
    isAbovePlafondRegime: annualRevenue > plafondRegime,
    isAboveTvaBase: annualRevenue > plafondTvaBase,
    isAboveTvaAugmente: annualRevenue > plafondTvaAugmente,
    cotisationsRate,
    cotisationsSociales,
    abatementRate,
    abatementAmount,
    revenuImposable,
    versementLiberatoireRate,
    versementLiberatoire,
    estimatedIR,
    irBrackets,
    tvaCollectee,
    tvaDeductible,
    tvaNette,
    totalPurchasesHT,
    totalPurchasesTVA,
    cfeMin,
    cfeMax,
    totalChargesEstimated,
    netMonthlyEstimated,
  }
}
