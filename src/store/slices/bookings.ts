import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import * as seed from "@/data/seed";
import type { Booking, Quote } from "@/lib/types";

const slice = createSlice({
  name: "bookings",
  initialState: { items: seed.bookings as Booking[], quotes: seed.quotes as Quote[] },
  reducers: {
    addBooking(state, action: PayloadAction<Booking>) {
      state.items.unshift(action.payload);
    },
    updateBooking(state, action: PayloadAction<{ id: string; changes: Partial<Booking> }>) {
      const b = state.items.find((x) => x.id === action.payload.id);
      if (b) Object.assign(b, action.payload.changes);
    },
    addQuote(state, action: PayloadAction<Quote>) {
      state.quotes.unshift(action.payload);
    },
    updateQuote(state, action: PayloadAction<{ id: string; changes: Partial<Quote> }>) {
      const q = state.quotes.find((x) => x.id === action.payload.id);
      if (q) Object.assign(q, action.payload.changes);
    },
  },
});

export const bookingActions = slice.actions;
export default slice.reducer;
