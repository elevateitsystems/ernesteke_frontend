import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { addresses } from "@/data/seed";
import type { Address } from "@/lib/types";

export interface SessionState {
  isAuthenticated: boolean;
  name: string;
  phone: string;
  email: string;
  stateId: string;
  area: string;
  favourites: string[];
  addresses: Address[];
  prefs: { inApp: boolean; email: boolean; offers: boolean };
  reviewCount: number;
  provider: { available: boolean; workingDays: string[]; areas: string[] };
}

const initialState: SessionState = {
  isAuthenticated: true,
  name: "Ada Okafor",
  phone: "803 412 7790",
  email: "ada.okafor@gmail.com",
  stateId: "lagos",
  area: "Lekki",
  favourites: [],
  addresses,
  prefs: { inApp: true, email: true, offers: false },
  reviewCount: 9,
  provider: {
    available: true,
    workingDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    areas: ["Lekki", "Ikoyi", "Victoria Island", "Ajah"],
  },
};

const slice = createSlice({
  name: "session",
  initialState,
  reducers: {
    signIn(state, action: PayloadAction<{ name?: string; phone?: string; email?: string }>) {
      state.isAuthenticated = true;
      if (action.payload.name) state.name = action.payload.name;
      if (action.payload.phone) state.phone = action.payload.phone;
      if (action.payload.email) state.email = action.payload.email;
    },
    signOut(state) {
      state.isAuthenticated = false;
    },
    updateProfile(state, action: PayloadAction<Partial<Pick<SessionState, "name" | "phone" | "email" | "stateId">>>) {
      Object.assign(state, action.payload);
    },
    setLocation(state, action: PayloadAction<{ stateId: string; area: string }>) {
      state.stateId = action.payload.stateId;
      state.area = action.payload.area;
    },
    toggleFavourite(state, action: PayloadAction<string>) {
      const i = state.favourites.indexOf(action.payload);
      if (i >= 0) state.favourites.splice(i, 1);
      else state.favourites.push(action.payload);
    },
    saveAddress(state, action: PayloadAction<Address>) {
      const next = action.payload;
      if (next.isDefault) state.addresses.forEach((a) => (a.isDefault = false));
      const i = state.addresses.findIndex((a) => a.id === next.id);
      if (i >= 0) state.addresses[i] = next;
      else state.addresses.push(next);
      if (!state.addresses.some((a) => a.isDefault) && state.addresses[0]) state.addresses[0].isDefault = true;
    },
    removeAddress(state, action: PayloadAction<string>) {
      state.addresses = state.addresses.filter((a) => a.id !== action.payload);
      if (!state.addresses.some((a) => a.isDefault) && state.addresses[0]) state.addresses[0].isDefault = true;
    },
    setDefaultAddress(state, action: PayloadAction<string>) {
      state.addresses.forEach((a) => (a.isDefault = a.id === action.payload));
    },
    setPref(state, action: PayloadAction<{ key: keyof SessionState["prefs"]; value: boolean }>) {
      state.prefs[action.payload.key] = action.payload.value;
    },
    countReview(state) {
      state.reviewCount += 1;
    },
    updateProviderSettings(state, action: PayloadAction<Partial<SessionState["provider"]>>) {
      Object.assign(state.provider, action.payload);
    },
  },
});

export const sessionActions = slice.actions;
export default slice.reducer;
