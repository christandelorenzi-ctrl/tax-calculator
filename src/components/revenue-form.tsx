import { HelpCircle } from "lucide-react";
import { TaxInput } from "@/lib/types";
import { ACTIVITY_CONFIGS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface RevenueFormProps {
  input: TaxInput;
  onUpdate: (updates: Partial<TaxInput>) => void;
}

function InfoTooltip({ text }: { text: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <HelpCircle className="w-3.5 h-3.5 text-muted-foreground cursor-help inline ml-1" />
      </TooltipTrigger>
      <TooltipContent>
        <p className="max-w-xs">{text}</p>
      </TooltipContent>
    </Tooltip>
  );
}

export function RevenueForm({ input, onUpdate }: RevenueFormProps) {
  const config = ACTIVITY_CONFIGS[input.activityType];

  const handleRevenueChange = (value: string) => {
    const num = parseFloat(value.replace(/\s/g, "").replace(",", ".")) || 0;
    onUpdate({ annualRevenue: Math.max(0, num) });
  };

  return (
    <div className="space-y-4">
      {/* Activité */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Type d'activité</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label>Catégorie</Label>
            <Select
              value={input.activityType}
              onValueChange={(v) => onUpdate({ activityType: v as TaxInput["activityType"] })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(ACTIVITY_CONFIGS).map(([key, cfg]) => (
                  <SelectItem key={key} value={key}>
                    {cfg.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{config.description}</p>
          </div>
        </CardContent>
      </Card>

      {/* Chiffre d'affaires */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Chiffre d'affaires</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="annual-revenue">
              CA annuel HT (€)
              <InfoTooltip text="Montant total hors taxes de vos ventes ou prestations sur l'année." />
            </Label>
            <div className="relative">
              <Input
                id="annual-revenue"
                type="number"
                min="0"
                max={config.caPlafond}
                step="100"
                value={input.annualRevenue || ""}
                onChange={(e) => handleRevenueChange(e.target.value)}
                placeholder="40 000"
                className="pr-8"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                €
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Mensuel estimé :{" "}
              <span className="font-medium">
                {Math.round(input.annualRevenue / 12).toLocaleString("fr-FR")} €
              </span>{" "}
              · Plafond :{" "}
              <span className="font-medium">{config.caPlafond.toLocaleString("fr-FR")} €</span>
            </p>
          </div>

          <div className="space-y-1.5">
            <Label>
              Périodicité de déclaration URSSAF
              <InfoTooltip text="Vous pouvez déclarer et payer vos cotisations chaque mois ou chaque trimestre. Le choix est fixe pour toute l'année civile." />
            </Label>
            <Select
              value={input.declarationFrequency}
              onValueChange={(v) =>
                onUpdate({ declarationFrequency: v as TaxInput["declarationFrequency"] })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Mensuelle</SelectItem>
                <SelectItem value="quarterly">Trimestrielle</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Options fiscales */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Options fiscales</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5 flex-1 mr-4">
              <Label htmlFor="acre" className="cursor-pointer">
                Bénéficiaire de l'ACRE
                <InfoTooltip text="L'Aide à la Création et Reprise d'Entreprise réduit les cotisations sociales d'environ 50 % pendant les premiers mois d'activité. Sous conditions (demandeur d'emploi, moins de 26 ans, RSA…)." />
              </Label>
              <p className="text-xs text-muted-foreground">
                Taux réduit :{" "}
                {(ACTIVITY_CONFIGS[input.activityType].acreRate * 100).toFixed(1)} %
              </p>
            </div>
            <Switch
              id="acre"
              checked={input.hasACRE}
              onCheckedChange={(v) => onUpdate({ hasACRE: v })}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5 flex-1 mr-4">
              <Label htmlFor="vl" className="cursor-pointer">
                Versement libératoire de l'IR
                <InfoTooltip text="Option permettant de payer l'impôt sur le revenu en même temps que les cotisations URSSAF, à un taux fixe appliqué sur le CA. Accessible si votre RFR N-2 ne dépasse pas 29 315 € par part fiscale." />
              </Label>
              <p className="text-xs text-muted-foreground">
                Taux IR :{" "}
                {(ACTIVITY_CONFIGS[input.activityType].versementLiberatoireIR * 100).toFixed(1)} % du CA
              </p>
            </div>
            <Switch
              id="vl"
              checked={input.useVersementLiberatoire}
              onCheckedChange={(v) => onUpdate({ useVersementLiberatoire: v })}
            />
          </div>

          {!input.useVersementLiberatoire && (
            <>
              <Separator />
              <div className="space-y-1.5">
                <Label htmlFor="parts">
                  Parts fiscales (quotient familial)
                  <InfoTooltip text="Nombre de parts pour le calcul de l'impôt selon le barème progressif. Célibataire sans enfant = 1 part. Couple marié/pacsé = 2 parts. +0,5 part par enfant (1 et 2), puis +1 part à partir du 3e." />
                </Label>
                <Select
                  value={String(input.familyParts)}
                  onValueChange={(v) => onUpdate({ familyParts: parseFloat(v) })}
                >
                  <SelectTrigger id="parts">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 part (célibataire)</SelectItem>
                    <SelectItem value="1.5">1,5 parts (1 enfant)</SelectItem>
                    <SelectItem value="2">2 parts (couple ou 2 enfants)</SelectItem>
                    <SelectItem value="2.5">2,5 parts</SelectItem>
                    <SelectItem value="3">3 parts</SelectItem>
                    <SelectItem value="3.5">3,5 parts</SelectItem>
                    <SelectItem value="4">4 parts</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5 flex-1 mr-4">
              <Label htmlFor="tva" className="cursor-pointer">
                Assujetti à la TVA
                <InfoTooltip text="Obligatoire si votre CA dépasse le seuil de franchise. Vous pouvez aussi l'être sur option. En dessous du seuil, vous êtes en franchise en base : vous ne facturez pas la TVA et ne la récupérez pas." />
              </Label>
              <p className="text-xs text-muted-foreground">
                Seuil de franchise :{" "}
                {ACTIVITY_CONFIGS[input.activityType].tvaFranchiseSeuil.toLocaleString("fr-FR")} €
              </p>
            </div>
            <Switch
              id="tva"
              checked={
                input.isSubjectToTVA ||
                input.annualRevenue > ACTIVITY_CONFIGS[input.activityType].tvaFranchiseSeuil
              }
              onCheckedChange={(v) => onUpdate({ isSubjectToTVA: v })}
              disabled={
                input.annualRevenue > ACTIVITY_CONFIGS[input.activityType].tvaFranchiseSeuil
              }
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
