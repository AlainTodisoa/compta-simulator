import type { ActivityType } from "@/types"

// ─── Social contribution rates 2025 (Urssaf) ───────────────────────────────

export const COTISATIONS_RATES: Record<ActivityType, { normal: number; acre: number; label: string }> = {
  "bic-vente": {
    normal: 0.123,
    acre: 0.0615,
    label: "Vente de marchandises / Fourniture de logement",
  },
  "bic-service": {
    normal: 0.212,
    acre: 0.106,
    label: "Prestations de services commerciales / artisanales",
  },
  "bnc-standard": {
    normal: 0.246,
    acre: 0.123,
    label: "Professions libérales (URSSAF)",
  },
  "bnc-cipav": {
    normal: 0.232,
    acre: 0.116,
    label: "Professions libérales (CIPAV)",
  },
}

// ─── Versement libératoire rates 2025 (CGI art. 151-0) ─────────────────────

export const VERSEMENT_LIBERATOIRE_RATES: Record<ActivityType, number> = {
  "bic-vente": 0.01,
  "bic-service": 0.017,
  "bnc-standard": 0.022,
  "bnc-cipav": 0.022,
}

// ─── Abattement forfaitaire (income tax base reduction) ────────────────────

export const ABATTEMENT_RATES: Record<ActivityType, number> = {
  "bic-vente": 0.71,
  "bic-service": 0.50,
  "bnc-standard": 0.34,
  "bnc-cipav": 0.34,
}

export const ABATTEMENT_MINIMUM = 305

// ─── Revenue thresholds (plafonds) 2025 ────────────────────────────────────

export const PLAFONDS: Record<ActivityType, number> = {
  "bic-vente": 188700,
  "bic-service": 77700,
  "bnc-standard": 77700,
  "bnc-cipav": 77700,
}

// ─── TVA franchise de base thresholds 2025 ─────────────────────────────────

export const TVA_SEUILS: Record<ActivityType, { base: number; augmente: number }> = {
  "bic-vente": { base: 85000, augmente: 93500 },
  "bic-service": { base: 37500, augmente: 41250 },
  "bnc-standard": { base: 37500, augmente: 41250 },
  "bnc-cipav": { base: 37500, augmente: 41250 },
}

export const TVA_RATES = [
  { value: 20, label: "20% (taux normal)" },
  { value: 10, label: "10% (taux intermédiaire)" },
  { value: 5.5, label: "5,5% (taux réduit)" },
  { value: 2.1, label: "2,1% (taux particulier)" },
]

// ─── Income tax brackets 2025 (barème progressif) ──────────────────────────

export const IR_BRACKETS = [
  { min: 0, max: 11497, rate: 0, label: "Tranche 0%" },
  { min: 11497, max: 29315, rate: 0.11, label: "Tranche 11%" },
  { min: 29315, max: 83823, rate: 0.30, label: "Tranche 30%" },
  { min: 83823, max: 180294, rate: 0.41, label: "Tranche 41%" },
  { min: 180294, max: Infinity, rate: 0.45, label: "Tranche 45%" },
]

// ─── CFE estimate ranges ────────────────────────────────────────────────────

export const CFE_EXEMPTION_THRESHOLD = 5000

export function getCfeEstimate(annualRevenue: number): { min: number; max: number } {
  if (annualRevenue <= CFE_EXEMPTION_THRESHOLD) return { min: 0, max: 0 }
  if (annualRevenue <= 10000) return { min: 243, max: 580 }
  if (annualRevenue <= 32600) return { min: 243, max: 1161 }
  if (annualRevenue <= 100000) return { min: 243, max: 2432 }
  return { min: 243, max: 5464 }
}
