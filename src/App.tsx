import { TooltipProvider } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Header } from "@/components/header";
import { RevenueForm } from "@/components/revenue-form";
import { ExpenseManager } from "@/components/expense-manager";
import { TaxResults } from "@/components/tax-results";
import { useTaxCalculator } from "@/hooks/use-tax-calculator";

export default function App() {
  const { input, updateInput, addExpense, removeExpense, taxBreakdown } = useTaxCalculator();

  const isSubjectToTVA =
    input.isSubjectToTVA || input.annualRevenue > taxBreakdown.tvaThreshold;

  return (
    <TooltipProvider delayDuration={300}>
      <div className="min-h-screen bg-slate-50">
        <Header />

        {/* Mobile : tabs */}
        <div className="block lg:hidden max-w-2xl mx-auto px-4 py-6">
          <Tabs defaultValue="inputs">
            <TabsList className="w-full mb-4">
              <TabsTrigger value="inputs" className="flex-1">
                Paramètres
              </TabsTrigger>
              <TabsTrigger value="results" className="flex-1">
                Résultats
              </TabsTrigger>
            </TabsList>
            <TabsContent value="inputs" className="space-y-4">
              <RevenueForm input={input} onUpdate={updateInput} />
              <ExpenseManager
                expenses={input.expenses}
                isSubjectToTVA={isSubjectToTVA}
                onAdd={addExpense}
                onRemove={removeExpense}
              />
            </TabsContent>
            <TabsContent value="results">
              <TaxResults breakdown={taxBreakdown} input={input} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Desktop : 2 colonnes */}
        <div className="hidden lg:grid lg:grid-cols-[420px_1fr] gap-6 max-w-7xl mx-auto px-6 py-8">
          {/* Colonne gauche — sticky */}
          <div className="space-y-4">
            <RevenueForm input={input} onUpdate={updateInput} />
            <ExpenseManager
              expenses={input.expenses}
              isSubjectToTVA={isSubjectToTVA}
              onAdd={addExpense}
              onRemove={removeExpense}
            />
          </div>

          {/* Colonne droite — résultats */}
          <div>
            <TaxResults breakdown={taxBreakdown} input={input} />
          </div>
        </div>

        <footer className="text-center py-6 text-xs text-muted-foreground border-t mt-8 bg-white">
          <p>
            Données fiscales URSSAF & DGFiP 2025 · Résultats indicatifs, sans valeur contractuelle
          </p>
          <p className="mt-1">
            Consultez un expert-comptable ou{" "}
            <span className="underline cursor-pointer">autoentrepreneur.urssaf.fr</span> pour votre
            situation personnelle.
          </p>
        </footer>
      </div>
    </TooltipProvider>
  );
}
