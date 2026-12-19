import type { PaymentService } from "@/lib/payment-links";
import { cn } from "@/lib/utils";

/** The background colour of each service's own logo. */
export const BRAND: Record<PaymentService, string> = {
  paypal: "#003087",
  bit: "#00353B",
  paybox: "#06A9F4",
};

const BIT_MASK = {
  maskImage: "url(/payments/bit.svg)",
  maskSize: "contain",
  maskRepeat: "no-repeat",
  maskPosition: "center",
} as const;

/** A small mark for each way to pay, in the service's own colours. Decorative: the service's name is always beside it. */
export function PaymentLogo({
  service,
  className,
}: {
  service: PaymentService;
  className?: string;
}) {
  const base = cn("size-5 shrink-0 rounded-md", className);
  if (service === "paypal") {
    return (
      <svg viewBox="0 0 24 24" className={base} aria-hidden>
        <rect width="24" height="24" rx="6" fill="#003087" />
        <path
          d="M9.2 5.5h4.6c2.6 0 4 1.3 3.6 3.6-.4 2.6-2.2 3.8-4.6 3.8h-1.6l-.8 4.6H7.6z"
          fill="#0070E0"
        />
        <path
          d="M7.4 4.5H12c2.6 0 4 1.3 3.6 3.6-.4 2.6-2.2 3.8-4.6 3.8H9.4l-.8 4.6H5.8z"
          fill="#fff"
        />
      </svg>
    );
  }
  if (service === "bit") {
    // Bit's 2024 wordmark (from bitpay.co.il), in the colours of their own app icon.
    return (
      <span
        className={cn(base, "grid place-items-center")}
        style={{ backgroundColor: BRAND.bit }}
        aria-hidden
      >
        <span
          className="aspect-[61/34] w-[78%]"
          style={{ ...BIT_MASK, backgroundColor: "#39EDF6" }}
        />
      </span>
    );
  }
  // PayBox's own app icon, from payboxapp.com.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/payments/paybox.png"
      alt=""
      width={20}
      height={20}
      className={base}
      aria-hidden
    />
  );
}

const mask = (url: string) =>
  ({
    maskImage: `url(${url})`,
    maskSize: "contain",
    maskRepeat: "no-repeat",
    maskPosition: "center",
  }) as const;

/**
 * A pay button's face: each service's own wordmark on its colour. PayPal's (from paypal.com) is drawn in white,
 * Bit's (bitpay.co.il) in its cyan, and PayBox's white one is their own header logo (payboxapp.com).
 * Decorative: the button carries the name.
 */
// PayPal's artwork leaves room below for the "y" tail, so it's nudged down to centre the letters themselves.
export function PaymentMark({ service }: { service: PaymentService }) {
  if (service === "paypal") {
    return (
      <span
        className="aspect-[167/56] h-[44%] translate-y-[12%] bg-white"
        style={mask("/payments/paypal.svg")}
        aria-hidden
      />
    );
  }
  if (service === "bit") {
    return (
      <span
        className="aspect-[61/34] h-[50%] bg-[#39EDF6]"
        style={BIT_MASK}
        aria-hidden
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/payments/paybox-logo.png"
      alt=""
      className="h-[52%] w-auto"
      aria-hidden
    />
  );
}
