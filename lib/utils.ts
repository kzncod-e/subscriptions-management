import dayjs from "dayjs";

/**
 * Formats a number as Indonesian Rupiah (or any currency) using the
 * Indonesian locale (id-ID), always with exactly 2 decimal places.
 *
 * @param value    - The numeric amount to format.
 * @param currency - ISO 4217 currency code (default: "IDR").
 * @returns        A formatted currency string, e.g. "Rp 1.500,00"
 * @throws         TypeError  if `value` is not a finite number.
 * @throws         RangeError if `currency` is not a valid ISO 4217 code.
 *
 * @example
 * formatCurrency(1500000)          // "Rp 1.500.000,00"
 * formatCurrency(1500000, "USD")   // "US$ 1.500.000,00"
 * formatCurrency(9999.5, "IDR")    // "Rp 9.999,50"
 */
export function formatCurrency(
  value: number,
  currency: string = "IDR",
): string {
  if (typeof value !== "number" || !isFinite(value)) {
    throw new TypeError(
      `formatCurrency: "value" must be a finite number, received ${value}`,
    );
  }

  if (typeof currency !== "string" || currency.trim() === "") {
    throw new TypeError(
      `formatCurrency: "currency" must be a non-empty string, received ${currency}`,
    );
  }

  try {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: currency.trim().toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch (error) {
    if (error instanceof RangeError) {
      throw new RangeError(
        `formatCurrency: "${currency}" is not a valid ISO 4217 currency code`,
      );
    }
    throw error;
  }
}

export const formatSubscriptionDateTime = (value?: string): string => {
  if (!value) return "Not provided";
  const parsedDate = dayjs(value);
  return parsedDate.isValid()
    ? parsedDate.format("MM/DD/YYYY")
    : "Not provided";
};

export const formatStatusLabel = (value?: string): string => {
  if (!value) return "Unknown";
  return value.charAt(0).toUpperCase() + value.slice(1);
};
