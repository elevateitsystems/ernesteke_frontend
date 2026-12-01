import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import * as seed from "@/data/seed";
import { DEMO_PROVIDER_ID } from "@/data/seed";
import { commissionOf, payoutOf } from "@/lib/format";
import type { Payment, Transaction, Withdrawal } from "@/lib/types";

const initialState = {
  wallet: seed.walletSeed,
  transactions: seed.transactions as Transaction[],
  withdrawals: seed.withdrawals as Withdrawal[],
  payments: seed.payments as Payment[],
};

const slice = createSlice({
  name: "finance",
  initialState,
  reducers: {
    recordPayment(state, action: PayloadAction<{ payment: Payment; title: string }>) {
      const { payment, title } = action.payload;
      state.payments.unshift(payment);
      if (payment.providerId !== DEMO_PROVIDER_ID) return;
      const commission = commissionOf(payment.amount);
      const credit = payoutOf(payment.amount);
      state.wallet.balance += credit;
      state.wallet.earnedThisMonth += credit;
      state.wallet.commissionPaid += commission;
      state.transactions.unshift({
        id: payment.reference,
        type: "earning",
        title,
        reference: payment.bookingId,
        date: "Today",
        jobAmount: payment.amount,
        commission,
        amount: credit,
        status: "credited",
      });
    },
    requestWithdrawal(state, action: PayloadAction<{ id: string; amount: number; bank: string }>) {
      const { id, amount, bank } = action.payload;
      if (amount <= 0 || amount > state.wallet.balance) return;
      state.wallet.balance -= amount;
      state.withdrawals.unshift({ id, providerId: DEMO_PROVIDER_ID, amount, bank, date: "Today", status: "pending" });
      state.transactions.unshift({ id, type: "withdrawal", title: `Withdrawal · ${bank}`, reference: id, date: "Today", amount: -amount, status: "pending" });
    },
    /** pending → approved or rejected, then approved → paid once the transfer has been sent. */
    decideWithdrawal(state, action: PayloadAction<{ id: string; status: "approved" | "paid" | "rejected" }>) {
      const w = state.withdrawals.find((x) => x.id === action.payload.id);
      const from = action.payload.status === "paid" ? "approved" : "pending";
      if (!w || w.status !== from) return;
      w.status = action.payload.status;
      const tx = state.transactions.find((t) => t.id === w.id);
      if (tx) tx.status = action.payload.status;
      // A rejected request returns the money to the provider's balance.
      if (w.providerId === DEMO_PROVIDER_ID && w.status === "rejected") state.wallet.balance += w.amount;
    },
  },
});

export const financeActions = slice.actions;
export default slice.reducer;
