export type ActivityType = "bic-vente" | "bic-service" | "bnc-standard" | "bnc-cipav"

export interface Purchase {
  id: string
  description: string
  amountHT: number
  tvaRate: number
}

export interface TaxFormData {
  activityType: ActivityType
  annualRevenue: number
  hasAcre: boolean
  hasVersementLiberatoire: boolean
  isTvaAssujetti: boolean
  tvaRate: number
  purchases: Purchase[]
}

export interface TaxResult {
  // Revenue
  annualRevenue: number
  monthlyRevenue: number

  // Thresholds & warnings
  plafondRegime: number
  plafondTvaBase: number
  plafondTvaAugmente: number
  isAbovePlafondRegime: boolean
  isAboveTvaBase: boolean
  isAboveTvaAugmente: boolean

  // Social contributions
  cotisationsRate: number
  cotisationsSociales: number

  // Income tax
  abatementRate: number
  abatementAmount: number
  revenuImposable: number
  versementLiberatoireRate: number | null
  versementLiberatoire: number | null
  estimatedIR: number | null
  irBrackets: Array<{ label: string; taxable: number; rate: number; tax: number }>

  // TVA
  tvaCollectee: number
  tvaDeductible: number
  tvaNette: number

  // Purchases
  totalPurchasesHT: number
  totalPurchasesTVA: number

  // CFE estimate
  cfeMin: number
  cfeMax: number

  // Summary
  totalChargesEstimated: number
  netMonthlyEstimated: number
}
