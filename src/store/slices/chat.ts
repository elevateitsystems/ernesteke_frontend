import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import * as seed from "@/data/seed";
import type { Message, Thread } from "@/lib/types";

export const threadId = (providerId: string, customerId: string) => `${providerId}__${customerId}`;

const slice = createSlice({
  name: "chat",
  initialState: { threads: seed.threads as Thread[] },
  reducers: {
    addMessage(state, action: PayloadAction<{ providerId: string; customerId: string; message: Message }>) {
      const { providerId, customerId, message } = action.payload;
      const id = threadId(providerId, customerId);
      let index = state.threads.findIndex((t) => t.id === id);
      if (index < 0) {
        state.threads.push({ id, providerId, customerId, messages: [], unreadCustomer: 0, unreadProvider: 0 });
        index = state.threads.length - 1;
      }
      const [thread] = state.threads.splice(index, 1);
      thread.messages.push(message);
      if (message.from === "customer") thread.unreadProvider += 1;
      else thread.unreadCustomer += 1;
      state.threads.unshift(thread); // most recent conversation first
    },
    markRead(state, action: PayloadAction<{ id: string; side: "customer" | "provider" }>) {
      const t = state.threads.find((x) => x.id === action.payload.id);
      if (!t) return;
      if (action.payload.side === "customer") t.unreadCustomer = 0;
      else t.unreadProvider = 0;
    },
  },
});

export const chatActions = slice.actions;
export default slice.reducer;
