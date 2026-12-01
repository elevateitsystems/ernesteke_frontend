import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import * as seed from "@/data/seed";
import type { Banner, Category, Provider, Review, Service, StateRegion } from "@/lib/types";

interface MarketplaceState {
  providers: Provider[];
  services: Service[];
  reviews: Review[];
  states: StateRegion[];
  areas: string[];
  categories: Category[];
  banners: Banner[];
}

const initialState: MarketplaceState = {
  providers: seed.providers,
  services: seed.services,
  reviews: seed.reviews,
  states: seed.states,
  areas: [...seed.AREAS, "Gbagada"],
  categories: seed.categories,
  banners: seed.banners,
};

function upsert<T extends { id: string }>(list: T[], item: T) {
  const i = list.findIndex((x) => x.id === item.id);
  if (i >= 0) list[i] = item;
  else list.push(item);
}

const slice = createSlice({
  name: "marketplace",
  initialState,
  reducers: {
    updateProvider(state, action: PayloadAction<{ id: string; changes: Partial<Provider> }>) {
      const p = state.providers.find((x) => x.id === action.payload.id);
      if (p) Object.assign(p, action.payload.changes);
    },
    addProvider(state, action: PayloadAction<Provider>) {
      state.providers.unshift(action.payload);
    },
    saveService(state, action: PayloadAction<Service>) {
      upsert(state.services, action.payload);
    },
    removeService(state, action: PayloadAction<string>) {
      state.services = state.services.filter((s) => s.id !== action.payload);
    },
    addReview(state, action: PayloadAction<Review>) {
      state.reviews.unshift(action.payload);
    },
    toggleReviewHidden(state, action: PayloadAction<string>) {
      const r = state.reviews.find((x) => x.id === action.payload);
      if (r) r.hidden = !r.hidden;
    },
    toggleState(state, action: PayloadAction<string>) {
      const s = state.states.find((x) => x.id === action.payload);
      if (!s) return;
      s.live = !s.live;
      s.detail = s.live ? "Live now" : "Coming soon";
    },
    addState(state, action: PayloadAction<StateRegion>) {
      state.states.push(action.payload);
    },
    addArea(state, action: PayloadAction<string>) {
      state.areas.push(action.payload);
    },
    toggleCategory(state, action: PayloadAction<string>) {
      const c = state.categories.find((x) => x.id === action.payload);
      if (c) c.live = !c.live;
    },
    addCategory(state, action: PayloadAction<Category>) {
      // Keep the "More" tile at the end of the grid.
      const more = state.categories.findIndex((c) => c.id === "more");
      state.categories.splice(more >= 0 ? more : state.categories.length, 0, action.payload);
    },
    saveBanner(state, action: PayloadAction<Banner>) {
      upsert(state.banners, action.payload);
    },
    removeBanner(state, action: PayloadAction<string>) {
      state.banners = state.banners.filter((b) => b.id !== action.payload);
    },
  },
});

export const marketplaceActions = slice.actions;
export default slice.reducer;
