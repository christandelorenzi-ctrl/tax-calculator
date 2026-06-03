import { Calculator, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function Header() {
  return (
    <header className="border-b bg-white sticky top-0 z-10 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight text-foreground">
              Simulateur Auto-Entrepreneur
            </h1>
            <p className="text-xs text-muted-foreground hidden sm:block">
              Calcul des charges sociales, IR et TVA — France
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="info">2025</Badge>
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="text-muted-foreground hover:text-foreground transition-colors">
                <Info className="w-4 h-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Données fiscales URSSAF et DGFiP 2025.</p>
              <p>Estimation indicative — consultez un expert-comptable</p>
              <p>pour une situation personnalisée.</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
