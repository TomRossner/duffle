/**
 * The ways a traveler can be paid back, kept on their profile and offered on Settle up to whoever owes them.
 * PayPal.me keeps only the name, and its link is built here. Bit and PayBox take an Israeli mobile number, or a
 * payment link kept whole but only on that app's own domain, so a profile can never send a payer elsewhere.
 */

export type PaymentHandles = { paypalMe: string | null; bit: string | null; paybox: string | null };

export const PAYMENT_SERVICES = ["paypal", "bit", "paybox"] as const;
export type PaymentService = (typeof PAYMENT_SERVICES)[number];

/** "paypal.me/alex", "https://www.paypal.com/paypalme/alex", "@alex" or "alex" → "alex". */
export function readPaypalMe(input: string): string | null | "invalid" {
  const value = input.trim();
  if (!value) return null;
  const handle = value
    .replace(/^https?:\/\//i, "")
    .replace(/^(www\.)?(paypal\.me\/|paypal\.com\/paypalme\/)/i, "")
    .replace(/^@/, "")
    .replace(/\/.*$/, "");
  return /^[A-Za-z0-9]{1,20}$/.test(handle) ? handle : "invalid";
}

/** An Israeli mobile number (kept as 05XXXXXXXX), or an https link on one of `hosts` or their subdomains. */
function readPhoneOrLink(input: string, hosts: readonly string[]): string | null | "invalid" {
  const value = input.trim();
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      const ownHost = hosts.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
      return url.protocol === "https:" && ownHost && value.length <= 300 ? url.toString() : "invalid";
    } catch {
      return "invalid";
    }
  }
  const digits = value.replace(/[\s().-]/g, "").replace(/^\+?972/, "0");
  return /^05\d{8}$/.test(digits) ? digits : "invalid";
}

const BIT_HOSTS = ["bitpay.co.il"];
const PAYBOX_HOSTS = ["payboxapp.com", "payboxapp.page.link"];

export const readBit = (input: string) => readPhoneOrLink(input, BIT_HOSTS);
export const readPaybox = (input: string) => readPhoneOrLink(input, PAYBOX_HOSTS);

/** A button on Settle up: a link that opens the service, or a phone number to copy into its app. */
export type PaymentOption = { service: PaymentService; url: string } | { service: PaymentService; phone: string };

/**
 * What a payer can use to send `amount` in `currency`: only what the traveler saved and didn't hide.
 * PayPal.me fills the amount in.
 */
export function paymentOptions(
  handles: PaymentHandles,
  amount: number,
  currency: string,
  hidden: readonly string[] = [],
): PaymentOption[] {
  const options: PaymentOption[] = [];
  const paypal = handles.paypalMe && !hidden.includes("paypal") ? readPaypalMe(handles.paypalMe) : null;
  if (paypal && paypal !== "invalid") {
    options.push({ service: "paypal", url: `https://paypal.me/${paypal}/${amount.toFixed(2)}${currency.toUpperCase()}` });
  }
  for (const [service, read, saved] of [
    ["bit", readBit, handles.bit],
    ["paybox", readPaybox, handles.paybox],
  ] as const) {
    const value = saved && !hidden.includes(service) ? read(saved) : null;
    if (!value || value === "invalid") continue;
    options.push(value.startsWith("https://") ? { service, url: value } : { service, phone: value });
  }
  return options;
}
