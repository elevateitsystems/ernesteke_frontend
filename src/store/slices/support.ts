import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import * as seed from "@/data/seed";
import type { AppNotification, Complaint, ComplaintStatus } from "@/lib/types";

const slice = createSlice({
  name: "support",
  initialState: {
    complaints: seed.complaints as Complaint[],
    notifications: seed.notifications as AppNotification[],
  },
  reducers: {
    addComplaint(state, action: PayloadAction<Complaint>) {
      state.complaints.unshift(action.payload);
    },
    setComplaintStatus(state, action: PayloadAction<{ id: string; status: ComplaintStatus }>) {
      const c = state.complaints.find((x) => x.id === action.payload.id);
      if (c) c.status = action.payload.status;
    },
    addComplaintNote(state, action: PayloadAction<{ id: string; note: Complaint["notes"][number] }>) {
      state.complaints.find((x) => x.id === action.payload.id)?.notes.push(action.payload.note);
    },
    notify(state, action: PayloadAction<AppNotification>) {
      state.notifications.unshift(action.payload);
    },
    readNotification(state, action: PayloadAction<string>) {
      const n = state.notifications.find((x) => x.id === action.payload);
      if (n) n.unread = false;
    },
    readAllNotifications(state) {
      state.notifications.forEach((n) => (n.unread = false));
    },
  },
});

export const supportActions = slice.actions;
export default slice.reducer;
