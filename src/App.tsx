import { TooltipProvider } from "@/components/ui/tooltip"
import { TaxCalculator } from "@/components/TaxCalculator"

export default function App() {
  return (
    <TooltipProvider>
      <TaxCalculator />
    </TooltipProvider>
  )
}
