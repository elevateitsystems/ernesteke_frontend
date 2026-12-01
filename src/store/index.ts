import { combineReducers, configureStore, createAction, type UnknownAction } from "@reduxjs/toolkit";
import bookings from "./slices/bookings";
import chat from "./slices/chat";
import finance from "./slices/finance";
import marketplace from "./slices/marketplace";
import session from "./slices/session";
import support from "./slices/support";

const appReducer = combineReducers({ session, marketplace, bookings, chat, finance, support });

export type RootState = ReturnType<typeof appReducer>;

/** Replaces the state with a snapshot saved in the browser. */
export const hydrate = createAction<RootState>("app/hydrate");
/** Restores the original demo data. */
export const resetDemo = createAction("app/reset");

function rootReducer(state: RootState | undefined, action: UnknownAction): RootState {
  if (hydrate.match(action)) return action.payload;
  if (resetDemo.match(action)) return appReducer(undefined, action);
  return appReducer(state, action);
}

export const makeStore = () => configureStore({ reducer: rootReducer });

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];
