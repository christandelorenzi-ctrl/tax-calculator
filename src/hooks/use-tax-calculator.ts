import { useState, useMemo } from "react";
import { TaxInput, Expense } from "@/lib/types";
import { calculateTaxes } from "@/lib/tax-calculator";
import { ACTIVITY_CONFIGS } from "@/lib/constants";

const DEFAULT_INPUT: TaxInput = {
  activityType: "bnc_liberal_non_reglemente",
  annualRevenue: 40_000,
  useVersementLiberatoire: false,
  hasACRE: false,
  declarationFrequency: "quarterly",
  familyParts: 1,
  isSubjectToTVA: false,
  expenses: [],
};

export function useTaxCalculator() {
  const [input, setInput] = useState<TaxInput>(DEFAULT_INPUT);

  function updateInput(updates: Partial<TaxInput>) {
    setInput((prev) => ({ ...prev, ...updates }));
  }

  function addExpense(expense: Omit<Expense, "id">) {
    setInput((prev) => ({
      ...prev,
      expenses: [...prev.expenses, { ...expense, id: crypto.randomUUID() }],
    }));
  }

  function removeExpense(id: string) {
    setInput((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  }

  function updateExpense(id: string, updates: Partial<Omit<Expense, "id">>) {
    setInput((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    }));
  }

  const taxBreakdown = useMemo(() => calculateTaxes(input), [input]);
  const activityConfig = ACTIVITY_CONFIGS[input.activityType];

  return {
    input,
    updateInput,
    addExpense,
    removeExpense,
    updateExpense,
    taxBreakdown,
    activityConfig,
  };
}
