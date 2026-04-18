# Calculateur Taxes Auto-Entrepreneur France 🇫🇷

Application React + Vite + shadcn/ui pour simuler les charges fiscales et sociales d'un auto-entrepreneur en France (barèmes 2025).

## Fonctionnalités

- **4 types d'activité** : BIC vente, BIC service, BNC libéral URSSAF, BNC libéral CIPAV
- **Cotisations sociales URSSAF** avec option ACRE (réduction 50%)
- **Impôt sur le revenu** : versement libératoire ou barème progressif estimé
- **Abattement forfaitaire** automatique selon l'activité
- **TVA** : franchise en base ou assujettissement avec calcul TVA nette
- **CFE** : fourchette d'estimation selon le CA
- **Gestion des achats** : TVA déductible sur les dépenses professionnelles
- **Alertes de seuils** : plafond régime micro, seuils TVA

## Installation

### Prérequis

Node.js 18+ requis. Si non installé :

```bash
# Via Homebrew (macOS)
brew install node

# Ou via nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash
nvm install --lts
```

### Démarrer le projet

```bash
cd tax-calculator
npm install
npm run dev
```

L'application sera disponible sur [http://localhost:5173](http://localhost:5173)

### Build de production

```bash
npm run build
npm run preview
```

## Structure du projet

```
src/
├── types/index.ts          # Types TypeScript (TaxFormData, TaxResult...)
├── lib/
│   ├── constants.ts        # Taux fiscaux 2025 (URSSAF, IR, TVA, CFE)
│   ├── calculator.ts       # Moteur de calcul fiscal
│   └── utils.ts            # Helpers (formatCurrency, cn...)
└── components/
    ├── ui/                 # Composants shadcn/ui (Button, Card, Select...)
    ├── ActivityForm.tsx    # Saisie activité, CA, options fiscales
    ├── PurchasesManager.tsx # Gestion des achats professionnels
    ├── TaxResults.tsx      # Affichage résultats et détails
    └── TaxCalculator.tsx   # Orchestrateur principal
```

## Sources des barèmes 2025

- Cotisations sociales : [urssaf.fr](https://www.urssaf.fr)
- Versement libératoire : CGI art. 151-0
- Abattements forfaitaires : BOFIP
- Barème IR 2025 : DGFIP
- Seuils TVA : [impots.gouv.fr](https://www.impots.gouv.fr)
- Plafonds micro-entrepreneur : [service-public.fr](https://www.service-public.fr)

> **Disclaimer** : Ce calculateur est indicatif. Consultez un expert-comptable pour votre situation personnelle.
