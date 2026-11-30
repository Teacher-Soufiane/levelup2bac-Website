/** Prices are stored in the currency's smallest unit (centimes). Client-safe. */

export const CURRENCIES = ["MAD", "EUR", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

export type PricingOption = {
  id: string;
  subject_id: string;
  title: string;
  description: string;
  price_cents: number;
  compare_at_cents: number | null;
  currency: Currency;
  access_days: number | null;
  is_active: boolean;
  position: number;
};

export type PaymentMethod = "bank" | "cashplus" | "cod";
export const PAYMENT_METHODS: PaymentMethod[] = ["bank", "cashplus", "cod"];

export function formatMoney(cents: number, currency: string, locale: string) {
  const tag = locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-US";
  const whole = cents % 100 === 0;
  try {
    return new Intl.NumberFormat(tag, {
      style: "currency",
      currency,
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: 2,
      numberingSystem: "latn",
    }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(whole ? 0 : 2)} ${currency}`;
  }
}

/** "41.80", "41,80" or "1 200" typed by the teacher, in centimes; null if not a price. */
export function parsePrice(input: string): number | null {
  const s = input.replace(/[\s  ]/g, "").replace(",", ".");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(parseFloat(s) * 100);
}

export function priceInput(cents: number | null | undefined) {
  if (cents === null || cents === undefined) return "";
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}

/** Price after a percent-off coupon, rounded like the database does. */
export function discounted(cents: number, percentOff: number | null) {
  return Math.round((cents * (100 - (percentOff ?? 0))) / 100);
}

export function normalizeCoupon(code: string) {
  return code.trim().toUpperCase();
}
export const COUPON_RE = /^[A-Z0-9_-]{3,30}$/;
