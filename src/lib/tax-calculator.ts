import { TaxInput, TaxBreakdown } from "./types";
import {
  ACTIVITY_CONFIGS,
  IR_BAREME_TRANCHES,
  TVA_STANDARD_RATE,
  CFE_EXEMPTION_CA_THRESHOLD,
  CFE_AVERAGE_ESTIMATE,
} from "./constants";

function calculateIRBareme(revenuImposable: number, familyParts: number): number {
  if (revenuImposable <= 0 || familyParts <= 0) return 0;

  const revenuParPart = revenuImposable / familyParts;
  let irParPart = 0;

  for (const { min, max, rate } of IR_BAREME_TRANCHES) {
    if (revenuParPart <= min) break;
    const taxableSlice = Math.min(revenuParPart, max) - min;
    irParPart += taxableSlice * rate;
  }

  return irParPart * familyParts;
}

export function calculateTaxes(input: TaxInput): TaxBreakdown {
  const config = ACTIVITY_CONFIGS[input.activityType];
  const { annualRevenue, hasACRE, useVersementLiberatoire, familyParts, expenses } = input;

  // --- URSSAF ---
  const cotisationsRate = hasACRE ? config.acreRate : config.cotisationsSociales;
  const cotisationsSociales = annualRevenue * cotisationsRate;
  const cfp = annualRevenue * config.cfp;
  const totalURSSAF = cotisationsSociales + cfp;

  // --- TVA ---
  // L'AE est assujetti si son CA dépasse le seuil de franchise OU s'il a opté
  const isSubjectToTVA = input.isSubjectToTVA || annualRevenue > config.tvaFranchiseSeuil;

  const tvaCollected = isSubjectToTVA ? annualRevenue * TVA_STANDARD_RATE : 0;

  // TVA récupérable sur achats (uniquement si assujetti à la TVA)
  const tvaRecoverable = isSubjectToTVA
    ? expenses.reduce((sum, e) => sum + e.amountHT * (e.tvaRate / 100), 0)
    : 0;

  const tvaNet = Math.max(0, tvaCollected - tvaRecoverable);

  // --- Impôt sur le revenu ---
  const revenuImposable = Math.max(0, annualRevenue * (1 - config.abattementIR));

  const irVersementLiberatoire = useVersementLiberatoire
    ? annualRevenue * config.versementLiberatoireIR
    : null;

  const irBaremeEstimate = useVersementLiberatoire
    ? (irVersementLiberatoire ?? 0)
    : calculateIRBareme(revenuImposable, familyParts);

  // --- CFE ---
  const cfeEstimate = annualRevenue <= CFE_EXEMPTION_CA_THRESHOLD ? 0 : CFE_AVERAGE_ESTIMATE;

  // --- Synthèse ---
  const totalChargesSocialesFiscales = totalURSSAF + irBaremeEstimate + cfeEstimate;

  // Dépenses réelles
  const totalExpensesHT = expenses.reduce((sum, e) => sum + e.amountHT, 0);
  // TVA sur achats non récupérable (si franchise TVA)
  const totalExpensesTVA = isSubjectToTVA
    ? 0
    : expenses.reduce((sum, e) => sum + e.amountHT * (e.tvaRate / 100), 0);

  const netRevenuEstimate =
    annualRevenue - totalURSSAF - irBaremeEstimate - cfeEstimate - totalExpensesHT - totalExpensesTVA;

  const effectiveTaxRate =
    annualRevenue > 0 ? totalChargesSocialesFiscales / annualRevenue : 0;

  const caPercentOfPlafond =
    annualRevenue > 0 ? Math.min((annualRevenue / config.caPlafond) * 100, 100) : 0;

  const tvaPercentOfSeuil =
    annualRevenue > 0 ? Math.min((annualRevenue / config.tvaFranchiseSeuil) * 100, 100) : 0;

  return {
    cotisationsSociales,
    cotisationsRate,
    cfp,
    totalURSSAF,
    revenuImposable,
    irVersementLiberatoire,
    irBaremeEstimate,
    tvaCollected,
    tvaRecoverable,
    tvaNet,
    isSubjectToTVA,
    tvaThreshold: config.tvaFranchiseSeuil,
    tvaToleranceThreshold: config.tvaFranchiseTolerance,
    cfeEstimate,
    totalChargesSocialesFiscales,
    totalExpensesHT,
    totalExpensesTVA,
    netRevenuEstimate,
    effectiveTaxRate,
    caPlafond: config.caPlafond,
    caPercentOfPlafond,
    tvaPercentOfSeuil,
  };
}

export function getNextUrssafDates(
  frequency: "monthly" | "quarterly",
  fromDate: Date = new Date()
): Array<{ period: string; dueDate: string }> {
  const dates: Array<{ period: string; dueDate: string }> = [];
  const fmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  if (frequency === "quarterly") {
    const quarters = [
      { label: "T1 (jan–mars)", month: 3, day: 30 },
      { label: "T2 (avr–juin)", month: 6, day: 31 },
      { label: "T3 (juil–sept)", month: 9, day: 31 },
      { label: "T4 (oct–déc)", month: 12, day: 31 },
    ];

    let count = 0;
    let year = fromDate.getFullYear();
    while (count < 4) {
      for (const q of quarters) {
        const due = new Date(year, q.month - 1, Math.min(q.day, 30));
        if (due > fromDate) {
          dates.push({ period: q.label, dueDate: fmt.format(due) });
          count++;
          if (count >= 4) break;
        }
      }
      year++;
    }
  } else {
    for (let i = 1; i <= 4; i++) {
      const d = new Date(fromDate.getFullYear(), fromDate.getMonth() + i, 0);
      dates.push({
        period: new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(
          new Date(fromDate.getFullYear(), fromDate.getMonth() + i - 1)
        ),
        dueDate: fmt.format(d),
      });
    }
  }

  return dates;
}
