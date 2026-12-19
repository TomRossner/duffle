/**
 * The ways a traveler can be paid back, kept on their profile and offered on Settle up to whoever owes them.
 * Only handles are stored, and every link is built here from a checked handle, so a profile can never point
 * a payer at some other site. Bit links are the one exception: they're kept whole, and only on Bit's domain.
 */

export type PaymentHandles = { paypalMe: string | null; revolutTag: string | null; bit: string | null };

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

/** "revolut.me/alex1", "@alex1" or "alex1" → "alex1". */
export function readRevolutTag(input: string): string | null | "invalid" {
  const value = input.trim();
  if (!value) return null;
  const tag = value
    .replace(/^https?:\/\//i, "")
    .replace(/^(www\.)?revolut\.me\//i, "")
    .replace(/^@/, "")
    .replace(/[/?#].*$/, "");
  return /^[A-Za-z0-9._-]{2,32}$/.test(tag) ? tag.toLowerCase() : "invalid";
}

/** Bit takes an Israeli mobile number (kept as 05XXXXXXXX) or a payment link on bitpay.co.il. */
export function readBit(input: string): string | null | "invalid" {
  const value = input.trim();
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      const bitHost = url.hostname === "bitpay.co.il" || url.hostname.endsWith(".bitpay.co.il");
      return url.protocol === "https:" && bitHost && value.length <= 300 ? url.toString() : "invalid";
    } catch {
      return "invalid";
    }
  }
  const digits = value.replace(/[\s().-]/g, "").replace(/^\+?972/, "0");
  return /^05\d{8}$/.test(digits) ? digits : "invalid";
}

export type PaymentOption =
  | { kind: "paypal"; url: string }
  | { kind: "revolut"; url: string }
  | { kind: "bit"; url: string }
  | { kind: "bitPhone"; phone: string };

/** Links a payer can open to send `amount` in `currency`. PayPal.me fills the amount in; the others can't. */
export function paymentOptions(handles: PaymentHandles, amount: number, currency: string): PaymentOption[] {
  const options: PaymentOption[] = [];
  const paypal = handles.paypalMe ? readPaypalMe(handles.paypalMe) : null;
  if (paypal && paypal !== "invalid") {
    options.push({ kind: "paypal", url: `https://paypal.me/${paypal}/${amount.toFixed(2)}${currency.toUpperCase()}` });
  }
  const revolut = handles.revolutTag ? readRevolutTag(handles.revolutTag) : null;
  if (revolut && revolut !== "invalid") options.push({ kind: "revolut", url: `https://revolut.me/${revolut}` });
  const bit = handles.bit ? readBit(handles.bit) : null;
  if (bit && bit !== "invalid") options.push(bit.startsWith("https://") ? { kind: "bit", url: bit } : { kind: "bitPhone", phone: bit });
  return options;
}
