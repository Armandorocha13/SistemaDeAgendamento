import { formatCurrency } from "@/lib/format";

export type DepositType = "percentual" | "valor_fixo";

export interface DepositSettings {
  depositEnabled: boolean;
  depositType: DepositType;
  depositValue: number;
}

export const DEPOSIT_PERCENT_LIMITS = { min: 1, max: 100 } as const;

export function computeDepositInCents(
  settings: DepositSettings,
  totalPriceInCents: number,
): number {
  if (!settings.depositEnabled || totalPriceInCents <= 0) return 0;

  if (settings.depositType === "percentual") {
    const percent = Math.min(
      Math.max(settings.depositValue, DEPOSIT_PERCENT_LIMITS.min),
      DEPOSIT_PERCENT_LIMITS.max,
    );
    return Math.round((totalPriceInCents * percent) / 100);
  }

  return Math.min(Math.max(settings.depositValue, 0), totalPriceInCents);
}

export function describeDepositRule(settings: DepositSettings): string {
  if (settings.depositType === "percentual") {
    return `${settings.depositValue}% do valor`;
  }
  return formatCurrency(settings.depositValue);
}
