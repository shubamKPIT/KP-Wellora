import Razorpay from "razorpay";

let cachedClient = null;
let cachedKeyId = "";

export function getRazorpay() {
  const key_id = String(process.env.RAZORPAY_KEY_ID || "").trim();
  const key_secret = String(process.env.RAZORPAY_KEY_SECRET || "").trim();

  if (!key_id || !key_secret) {
    throw new Error(
      "Razorpay credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured."
    );
  }

  if (!cachedClient || cachedKeyId !== key_id) {
    cachedClient = new Razorpay({ key_id, key_secret });
    cachedKeyId = key_id;
  }

  return cachedClient;
}

// Lazy proxy so importing `@/lib/razorpay` during `next build` does not throw
// when RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are absent in the build environment.
export const razorpay = new Proxy(
  {},
  {
    get(_target, prop) {
      const client = getRazorpay();
      const value = client[prop];
      return typeof value === "function" ? value.bind(client) : value;
    },
  }
);
