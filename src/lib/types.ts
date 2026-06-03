export type ActivityType =
  | "bic_vente"
  | "bic_services_artisanal"
  | "bic_services_commercial"
  | "bnc_liberal_non_reglemente"
  | "bnc_liberal_cipav";

export type DeclarationFrequency = "monthly" | "quarterly";

export type TvaRate = 20 | 10 | 5.5 | 2.1 | 0;

export interface ActivityConfig {
  label: string;
  description: string;
  cotisationsSociales: number;
  cfp: number;
  versementLiberatoireIR: number;
  abattementIR: number;
  caPlafond: number;
  tvaFranchiseSeuil: number;
  tvaFranchiseTolerance: number;
  acreRate: number;
}

export interface Expense {
  id: string;
  description: string;
  amountHT: number;
  tvaRate: TvaRate;
}

export interface TaxInput {
  activityType: ActivityType;
  annualRevenue: number;
  useVersementLiberatoire: boolean;
  hasACRE: boolean;
  declarationFrequency: DeclarationFrequency;
  familyParts: number;
  isSubjectToTVA: boolean;
  expenses: Expense[];
}

export interface TaxBreakdown {
  cotisationsSociales: number;
  cotisationsRate: number;
  cfp: number;
  totalURSSAF: number;
  revenuImposable: number;
  irVersementLiberatoire: number | null;
  irBaremeEstimate: number;
  tvaCollected: number;
  tvaRecoverable: number;
  tvaNet: number;
  isSubjectToTVA: boolean;
  tvaThreshold: number;
  tvaToleranceThreshold: number;
  cfeEstimate: number;
  totalChargesSocialesFiscales: number;
  totalExpensesHT: number;
  totalExpensesTVA: number;
  netRevenuEstimate: number;
  effectiveTaxRate: number;
  caPlafond: number;
  caPercentOfPlafond: number;
  tvaPercentOfSeuil: number;
}
