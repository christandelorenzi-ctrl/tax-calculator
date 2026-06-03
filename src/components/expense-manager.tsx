import { useState } from "react";
import { Plus, Trash2, ShoppingBag } from "lucide-react";
import { Expense, TvaRate } from "@/lib/types";
import { TVA_RATES } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { formatEuro } from "@/lib/utils";

interface ExpenseManagerProps {
  expenses: Expense[];
  isSubjectToTVA: boolean;
  onAdd: (expense: Omit<Expense, "id">) => void;
  onRemove: (id: string) => void;
}

interface NewExpenseForm {
  description: string;
  amountHT: string;
  tvaRate: TvaRate;
}

const DEFAULT_FORM: NewExpenseForm = {
  description: "",
  amountHT: "",
  tvaRate: 20,
};

export function ExpenseManager({
  expenses,
  isSubjectToTVA,
  onAdd,
  onRemove,
}: ExpenseManagerProps) {
  const [form, setForm] = useState<NewExpenseForm>(DEFAULT_FORM);

  const totalHT = expenses.reduce((sum, e) => sum + e.amountHT, 0);
  const totalTVA = expenses.reduce((sum, e) => sum + e.amountHT * (e.tvaRate / 100), 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amountHT = parseFloat(form.amountHT.replace(",", "."));
    if (!amountHT || amountHT <= 0) return;

    onAdd({
      description: form.description || "Achat professionnel",
      amountHT,
      tvaRate: form.tvaRate,
    });
    setForm(DEFAULT_FORM);
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-muted-foreground" />
          <CardTitle className="text-base">Dépenses professionnelles</CardTitle>
        </div>
        <CardDescription>
          {isSubjectToTVA
            ? "La TVA sur vos achats sera déduite de votre TVA à reverser."
            : "En franchise TVA, la TVA sur vos achats n'est pas récupérable."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Formulaire d'ajout */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="expense-desc">Description</Label>
              <Input
                id="expense-desc"
                placeholder="Matériel, logiciel, transport…"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="expense-ht">Montant HT (€)</Label>
              <Input
                id="expense-ht"
                type="number"
                min="0"
                step="0.01"
                placeholder="0,00"
                value={form.amountHT}
                onChange={(e) => setForm((f) => ({ ...f, amountHT: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Taux TVA</Label>
              <Select
                value={String(form.tvaRate)}
                onValueChange={(v) => setForm((f) => ({ ...f, tvaRate: parseFloat(v) as TvaRate }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TVA_RATES.map((r) => (
                    <SelectItem key={r.value} value={String(r.value)}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button type="submit" variant="outline" size="sm" className="w-full">
            <Plus className="w-4 h-4" />
            Ajouter une dépense
          </Button>
        </form>

        {/* Liste des dépenses */}
        {expenses.length > 0 && (
          <>
            <Separator />
            <div className="space-y-2">
              {expenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between text-sm py-1.5 px-2 rounded-md hover:bg-muted/50 group"
                >
                  <div className="flex-1 min-w-0">
                    <span className="font-medium truncate block">{expense.description}</span>
                    <span className="text-muted-foreground text-xs">
                      {formatEuro(expense.amountHT)} HT · TVA {expense.tvaRate} % (
                      {formatEuro(expense.amountHT * (expense.tvaRate / 100))})
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                    onClick={() => onRemove(expense.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>

            <Separator />

            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total HT</span>
                <span className="font-medium">{formatEuro(totalHT)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  TVA totale {isSubjectToTVA ? "(récupérable)" : "(non récupérable)"}
                </span>
                <span className={isSubjectToTVA ? "font-medium text-emerald-600" : "font-medium text-amber-600"}>
                  {formatEuro(totalTVA)}
                </span>
              </div>
              <div className="flex justify-between font-semibold border-t pt-1 mt-1">
                <span>Total TTC</span>
                <span>{formatEuro(totalHT + totalTVA)}</span>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
