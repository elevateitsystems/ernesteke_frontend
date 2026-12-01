export const naira = (value: number) => `₦${Math.abs(value).toLocaleString("en-NG")}`;

export const signedNaira = (value: number) => `${value < 0 ? "−" : "+"}${naira(value)}`;

/** Alihome keeps 10% of each paid job; the provider is credited the rest. */
export const COMMISSION_RATE = 0.1;
export const commissionOf = (amount: number) => Math.round(amount * COMMISSION_RATE);
export const payoutOf = (amount: number) => amount - commissionOf(amount);

export const clockTime = (date = new Date()) =>
  date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export const stamp = () => `Today · ${clockTime()}`;

export const firstName = (name: string) => name.split(" ")[0];

export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
