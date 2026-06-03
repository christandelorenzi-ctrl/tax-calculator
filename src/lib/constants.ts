import { ActivityType, ActivityConfig } from "./types";

export const ACTIVITY_CONFIGS: Record<ActivityType, ActivityConfig> = {
  bic_vente: {
    label: "Vente de marchandises (BIC)",
    description: "Commerce, restauration, hôtellerie, fourniture de logement",
    cotisationsSociales: 0.123,
    cfp: 0.001,
    versementLiberatoireIR: 0.01,
    abattementIR: 0.71,
    caPlafond: 203_100,
    tvaFranchiseSeuil: 85_000,
    tvaFranchiseTolerance: 93_500,
    acreRate: 0.062,
  },
  bic_services_artisanal: {
    label: "Prestations de services artisanales (BIC)",
    description: "Artisan, plombier, électricien, coiffeur, maçon…",
    cotisationsSociales: 0.212,
    cfp: 0.003,
    versementLiberatoireIR: 0.017,
    abattementIR: 0.50,
    caPlafond: 83_600,
    tvaFranchiseSeuil: 37_500,
    tvaFranchiseTolerance: 41_250,
    acreRate: 0.106,
  },
  bic_services_commercial: {
    label: "Prestations de services commerciales (BIC)",
    description: "Agent commercial, courtier, prestataire de services…",
    cotisationsSociales: 0.212,
    cfp: 0.003,
    versementLiberatoireIR: 0.017,
    abattementIR: 0.50,
    caPlafond: 83_600,
    tvaFranchiseSeuil: 37_500,
    tvaFranchiseTolerance: 41_250,
    acreRate: 0.106,
  },
  bnc_liberal_non_reglemente: {
    label: "Profession libérale non réglementée (BNC)",
    description: "Consultant, formateur, développeur, graphiste, coach…",
    cotisationsSociales: 0.246,
    cfp: 0.002,
    versementLiberatoireIR: 0.022,
    abattementIR: 0.34,
    caPlafond: 83_600,
    tvaFranchiseSeuil: 37_500,
    tvaFranchiseTolerance: 41_250,
    acreRate: 0.123,
  },
  bnc_liberal_cipav: {
    label: "Profession libérale réglementée CIPAV (BNC)",
    description: "Architecte, géomètre, expert-comptable, ostéopathe…",
    cotisationsSociales: 0.232,
    cfp: 0.002,
    versementLiberatoireIR: 0.022,
    abattementIR: 0.34,
    caPlafond: 83_600,
    tvaFranchiseSeuil: 37_500,
    tvaFranchiseTolerance: 41_250,
    acreRate: 0.139,
  },
};

// Barème IR 2025 (revenus 2024) — tranches annuelles par part fiscale
export const IR_BAREME_TRANCHES = [
  { min: 0,       max: 11_294,  rate: 0.00 },
  { min: 11_294,  max: 28_797,  rate: 0.11 },
  { min: 28_797,  max: 82_341,  rate: 0.30 },
  { min: 82_341,  max: 177_106, rate: 0.41 },
  { min: 177_106, max: Infinity, rate: 0.45 },
];

export const TVA_STANDARD_RATE = 0.20;
export const TVA_RATES: Array<{ label: string; value: number }> = [
  { label: "20 % (taux normal)", value: 20 },
  { label: "10 % (taux intermédiaire)", value: 10 },
  { label: "5,5 % (taux réduit)", value: 5.5 },
  { label: "2,1 % (taux particulier)", value: 2.1 },
  { label: "0 % (exonéré)", value: 0 },
];

// CFE
export const CFE_EXEMPTION_CA_THRESHOLD = 5_000;
export const CFE_AVERAGE_ESTIMATE = 500;

// Seuil versement libératoire (RFR N-2 par part)
export const VERSEMENT_LIBERATOIRE_RFR_LIMIT = 29_315;
