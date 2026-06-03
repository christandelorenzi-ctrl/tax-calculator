import {
  TrendingUp,
  Building2,
  Receipt,
  Landmark,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Info,
} from "lucide-react";
import { TaxBreakdown, TaxInput } from "@/lib/types";
import { getNextUrssafDates } from "@/lib/tax-calculator";
import { formatEuro, formatPercent } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface TaxResultsProps {
  breakdown: TaxBreakdown;
  input: TaxInput;
}

function LineItem({
  label,
  value,
  tooltip,
  bold,
  highlight,
}: {
  label: string;
  value: string;
  tooltip?: string;
  bold?: boolean;
  highlight?: "positive" | "negative" | "warning";
}) {
  const valueColor = {
    positive: "text-emerald-600",
    negative: "text-red-600",
    warning: "text-amber-600",
  }[highlight ?? ""] ?? "";

  return (
    <div className={`flex items-center justify-between text-sm ${bold ? "font-semibold" : ""}`}>
      <span className="text-muted-foreground flex items-center gap-1">
        {label}
        {tooltip && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="w-3 h-3 cursor-help" />
            </TooltipTrigger>
            <TooltipContent>
              <p className="max-w-xs">{tooltip}</p>
            </TooltipContent>
          </Tooltip>
        )}
      </span>
      <span className={`font-medium ${valueColor}`}>{value}</span>
    </div>
  );
}

export function TaxResults({ breakdown, input }: TaxResultsProps) {
  const nextDates = getNextUrssafDates(input.declarationFrequency);
  const monthly = input.annualRevenue / 12;

  const tvaProgressColor =
    breakdown.tvaPercentOfSeuil >= 100
      ? "bg-red-500"
      : breakdown.tvaPercentOfSeuil >= 80
      ? "bg-amber-500"
      : "bg-primary";

  const caProgressColor =
    breakdown.caPercentOfPlafond >= 100
      ? "bg-red-500"
      : breakdown.caPercentOfPlafond >= 80
      ? "bg-amber-500"
      : "bg-primary";

  return (
    <div className="space-y-4">
      {/* Résumé synthétique */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-blue-50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Synthèse annuelle
            </CardTitle>
            <Badge variant="info" className="text-xs">
              Estimation
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-lg p-3 border">
              <p className="text-xs text-muted-foreground">CA annuel HT</p>
              <p className="text-lg font-bold text-primary">{formatEuro(input.annualRevenue)}</p>
              <p className="text-xs text-muted-foreground">{formatEuro(monthly)} / mois</p>
            </div>
            <div className="bg-white rounded-lg p-3 border">
              <p className="text-xs text-muted-foreground">Revenu net estimé</p>
              <p
                className={`text-lg font-bold ${
                  breakdown.netRevenuEstimate >= 0 ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {formatEuro(breakdown.netRevenuEstimate)}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatEuro(breakdown.netRevenuEstimate / 12)} / mois
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-lg p-3 border">
              <p className="text-xs text-muted-foreground">Total charges</p>
              <p className="text-base font-semibold text-red-600">
                {formatEuro(breakdown.totalChargesSocialesFiscales)}
              </p>
            </div>
            <div className="bg-white rounded-lg p-3 border">
              <p className="text-xs text-muted-foreground">Taux effectif</p>
              <p className="text-base font-semibold">
                {formatPercent(breakdown.effectiveTaxRate)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* URSSAF */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-500" />
            Cotisations URSSAF
            {input.hasACRE && (
              <Badge variant="success" className="text-xs">
                ACRE
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <LineItem
            label="Cotisations sociales"
            value={formatEuro(breakdown.cotisationsSociales)}
            tooltip={`Taux appliqué : ${formatPercent(breakdown.cotisationsRate)}`}
          />
          <LineItem
            label="Contribution à la formation (CFP)"
            value={formatEuro(breakdown.cfp)}
          />
          <Separator />
          <LineItem label="Total URSSAF annuel" value={formatEuro(breakdown.totalURSSAF)} bold />
          <LineItem
            label={`Paiement ${input.declarationFrequency === "monthly" ? "mensuel" : "trimestriel"}`}
            value={formatEuro(
              breakdown.totalURSSAF / (input.declarationFrequency === "monthly" ? 12 : 4)
            )}
          />
        </CardContent>
      </Card>

      {/* Impôt sur le revenu */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Landmark className="w-4 h-4 text-violet-500" />
            Impôt sur le revenu
            {input.useVersementLiberatoire && (
              <Badge variant="info" className="text-xs">
                Libératoire
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {input.useVersementLiberatoire ? (
            <>
              <LineItem
                label="Versement libératoire"
                value={formatEuro(breakdown.irVersementLiberatoire ?? 0)}
                tooltip={`Taux : ${formatPercent(
                  breakdown.irVersementLiberatoire
                    ? breakdown.irVersementLiberatoire / input.annualRevenue
                    : 0
                )} du CA`}
              />
              <p className="text-xs text-muted-foreground bg-blue-50 p-2 rounded">
                L'impôt est payé en même temps que vos cotisations URSSAF, au taux fixe.
              </p>
            </>
          ) : (
            <>
              <LineItem
                label="Revenu imposable (après abattement)"
                value={formatEuro(breakdown.revenuImposable)}
                tooltip={`Abattement forfaitaire appliqué sur le CA.`}
              />
              <LineItem
                label="IR estimé (barème progressif)"
                value={formatEuro(breakdown.irBaremeEstimate)}
                tooltip={`Calculé sur ${input.familyParts} part(s) fiscale(s). Estimation sur les seuls revenus d'activité.`}
              />
              <p className="text-xs text-muted-foreground bg-amber-50 p-2 rounded">
                Estimation indicative. L'IR réel dépend de l'ensemble de vos revenus et de votre
                situation familiale.
              </p>
            </>
          )}
        </CardContent>
      </Card>

      {/* TVA */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Receipt className="w-4 h-4 text-orange-500" />
              TVA
            </CardTitle>
            {breakdown.isSubjectToTVA ? (
              <Badge variant="warning">Assujetti</Badge>
            ) : (
              <Badge variant="success">Franchise en base</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {breakdown.isSubjectToTVA ? (
            <div className="space-y-2">
              <LineItem label="TVA collectée (20 %)" value={formatEuro(breakdown.tvaCollected)} />
              <LineItem
                label="TVA récupérable sur achats"
                value={formatEuro(breakdown.tvaRecoverable)}
                highlight="positive"
              />
              <Separator />
              <LineItem
                label="TVA nette à reverser"
                value={formatEuro(breakdown.tvaNet)}
                bold
                highlight="negative"
                tooltip="Montant à reverser à l'administration fiscale."
              />
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-start gap-2 text-sm text-muted-foreground bg-green-50 p-2.5 rounded-md">
                <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                <p>
                  Vous bénéficiez de la franchise en base. Vous ne facturez pas la TVA et vous
                  n'avez rien à reverser. La TVA sur vos achats est à votre charge.
                </p>
              </div>

              {breakdown.tvaPercentOfSeuil >= 70 && (
                <div className="flex items-start gap-2 text-sm bg-amber-50 p-2.5 rounded-md">
                  <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                  <p className="text-amber-700">
                    Votre CA représente{" "}
                    {formatPercent(breakdown.tvaPercentOfSeuil / 100)} du seuil de franchise (
                    {formatEuro(breakdown.tvaThreshold)}). Prévoyez le passage à la TVA.
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="space-y-1.5 mt-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Seuil franchise TVA</span>
              <span>
                {Math.min(breakdown.tvaPercentOfSeuil, 100).toFixed(0)} % (
                {formatEuro(breakdown.tvaThreshold)})
              </span>
            </div>
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-primary/20">
              <div
                className={`h-full transition-all ${tvaProgressColor}`}
                style={{ width: `${Math.min(breakdown.tvaPercentOfSeuil, 100)}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Tolérance : {formatEuro(breakdown.tvaToleranceThreshold)} · TVA due immédiatement si
              dépassement
            </p>
          </div>
        </CardContent>
      </Card>

      {/* CFE */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-500" />
            CFE — Cotisation Foncière des Entreprises
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {input.annualRevenue <= 5000 ? (
            <div className="flex items-start gap-2 text-sm bg-green-50 p-2.5 rounded-md text-green-700">
              <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
              <p>Exonéré — votre CA est inférieur à 5 000 €.</p>
            </div>
          ) : (
            <>
              <LineItem
                label="CFE estimée"
                value={`~ ${formatEuro(breakdown.cfeEstimate)}`}
                tooltip="Montant indicatif. La CFE varie selon la commune (de 247 € à 7 669 €). Exonération totale la 1ère année, 50 % de réduction la 2ème."
              />
              <p className="text-xs text-muted-foreground">
                Payable en décembre sur impots.gouv.fr · 1ère année : exonéré · 2ème année : −50 %
              </p>
            </>
          )}
        </CardContent>
      </Card>

      {/* Plafond CA */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Progression vers le plafond de CA</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Plafond annuel</span>
            <span className="font-medium">{formatEuro(breakdown.caPlafond)}</span>
          </div>
          <div className="relative h-3 w-full overflow-hidden rounded-full bg-primary/20">
            <div
              className={`h-full transition-all ${caProgressColor}`}
              style={{ width: `${Math.min(breakdown.caPercentOfPlafond, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              {formatEuro(input.annualRevenue)} ({breakdown.caPercentOfPlafond.toFixed(1)} %)
            </span>
            <span>
              Restant : {formatEuro(Math.max(0, breakdown.caPlafond - input.annualRevenue))}
            </span>
          </div>
          {breakdown.caPercentOfPlafond >= 100 && (
            <div className="flex items-start gap-2 text-sm bg-red-50 p-2.5 rounded-md text-red-700">
              <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <p>
                Plafond dépassé. Vous ne pouvez plus rester en micro-entreprise pour cette activité.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Prochaines échéances */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-500" />
            Prochaines déclarations URSSAF
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {nextDates.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm py-1.5 border-b last:border-0">
                <div>
                  <span className="font-medium capitalize">{item.period}</span>
                </div>
                <div className="text-right">
                  <span className="text-muted-foreground text-xs">au plus tard le</span>
                  <span className="block font-medium text-xs">{item.dueDate}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Déclaration obligatoire même à 0 € de CA.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
