/** Workflows that touch more than one slice. Everything here is simulated; nothing leaves the browser. */
import type { AppDispatch, RootState } from ".";
import { DATE_OPTIONS, DEMO_CUSTOMER_ID, DEMO_PROVIDER_ID } from "@/data/seed";
import { clockTime, firstName, naira, stamp, uid } from "@/lib/format";
import type { AppNotification, Booking, Message, ServiceKind } from "@/lib/types";
import { bookingActions } from "./slices/bookings";
import { chatActions } from "./slices/chat";
import { financeActions } from "./slices/finance";
import { marketplaceActions } from "./slices/marketplace";
import { sessionActions } from "./slices/session";
import { supportActions } from "./slices/support";

type Thunk<T = void> = (dispatch: AppDispatch, getState: () => RootState) => T;

const SIMULATED_DELAY = 2500;
const SAMPLE_PRICE: Record<ServiceKind, number> = { home: 25000, deep: 45000, office: 28000, move: 60000 };

const nextNumber = (ids: string[], floor: number) =>
  Math.max(floor, ...ids.map((id) => Number(id.split("-").pop()) || 0)) + 1;

const notification = (n: Omit<AppNotification, "id" | "time" | "day" | "unread">): AppNotification => ({
  ...n,
  id: uid("n"),
  time: "now",
  day: "Today",
  unread: true,
});

const providerName = (state: RootState, id: string) =>
  state.marketplace.providers.find((p) => p.id === id)?.name ?? "Your provider";

export const sendMessage =
  (input: { providerId: string; customerId: string; from: Message["from"]; text?: string; image?: string }): Thunk =>
  (dispatch) => {
    const { providerId, customerId, ...message } = input;
    dispatch(chatActions.addMessage({ providerId, customerId, message: { ...message, id: uid("m"), time: clockTime() } }));
    // Providers other than the demo provider answer automatically.
    if (input.from === "customer" && providerId !== DEMO_PROVIDER_ID) {
      setTimeout(() => {
        dispatch(
          chatActions.addMessage({
            providerId,
            customerId,
            message: { id: uid("m"), from: "provider", text: "Thanks for the message. I'll get back to you shortly.", time: clockTime() },
          }),
        );
      }, SIMULATED_DELAY);
    }
  };

export const sendQuote =
  (input: { bookingId: string; amount: number; date: string; time: string; note: string; validFor: string }): Thunk<string | undefined> =>
  (dispatch, getState) => {
    const state = getState();
    const booking = state.bookings.items.find((b) => b.id === input.bookingId);
    if (!booking || booking.status !== "requested") return;
    const id = `AH-QT-${nextNumber(state.bookings.quotes.map((q) => q.id), 20481)}`;
    const name = providerName(state, booking.providerId);
    dispatch(
      bookingActions.addQuote({
        id,
        ...input,
        summary: `${booking.title} · ${booking.area}`,
        scope: booking.description,
        supplies: `Provided by ${firstName(name)}`,
        status: "sent",
      }),
    );
    dispatch(
      bookingActions.updateBooking({
        id: booking.id,
        // Once quoted, the booking belongs to both sides of the demo.
        changes: { status: "quoted", quoteId: id, amount: input.amount, date: input.date, time: input.time, audience: undefined },
      }),
    );
    dispatch(
      chatActions.addMessage({
        providerId: booking.providerId,
        customerId: booking.customerId,
        message: { id: uid("m"), from: "provider", quoteId: id, time: clockTime() },
      }),
    );
    if (booking.customerId === DEMO_CUSTOMER_ID) {
      dispatch(
        supportActions.notify(
          notification({ kind: "quote", title: `New quotation from ${firstName(name)}`, body: `${naira(input.amount)} for ${booking.title}. Review and accept.`, href: `/quotations/${id}` }),
        ),
      );
    }
    return id;
  };

/** Stands in for a provider replying. The demo provider (Emeka) quotes by hand instead. */
const simulateQuote =
  (bookingId: string): Thunk =>
  (dispatch, getState) => {
    const state = getState();
    const booking = state.bookings.items.find((b) => b.id === bookingId);
    if (!booking || booking.providerId === DEMO_PROVIDER_ID) return;
    const kind = state.marketplace.services.find((s) => s.providerId === booking.providerId && s.title === booking.title)?.kind ?? "home";
    setTimeout(() => {
      dispatch(
        sendQuote({
          bookingId,
          amount: SAMPLE_PRICE[kind],
          date: booking.date || DATE_OPTIONS[1].value,
          time: booking.time,
          note: "Price includes labour and standard supplies.",
          validFor: "48 hrs",
        }),
      );
    }, SIMULATED_DELAY + 1000);
  };

/** A reload cancels pending timers, so restart them for requests made during the demo. */
export const resumeSimulations = (): Thunk => (dispatch, getState) => {
  getState()
    .bookings.items.filter((b) => b.status === "requested" && b.requestedAt.startsWith("Today"))
    .forEach((b) => dispatch(simulateQuote(b.id)));
};

export const requestQuote =
  (input: { serviceId: string; description: string; photos: string[]; address: string; area: string; date: string; time: string }): Thunk<string | undefined> =>
  (dispatch, getState) => {
    const state = getState();
    const service = state.marketplace.services.find((s) => s.id === input.serviceId);
    if (!service) return;
    const id = `AH-BK-${nextNumber(state.bookings.items.map((b) => b.id), 1047)}`;
    const booking: Booking = {
      id,
      title: service.title,
      providerId: service.providerId,
      customerId: DEMO_CUSTOMER_ID,
      status: "requested",
      image: input.photos[0] ?? service.image,
      requestedAt: stamp(),
      description: input.description,
      photos: input.photos,
      address: input.address,
      area: input.area,
      date: input.date,
      time: input.time,
    };
    dispatch(bookingActions.addBooking(booking));
    dispatch(sendMessage({ providerId: service.providerId, customerId: DEMO_CUSTOMER_ID, from: "customer", text: input.description }));
    dispatch(simulateQuote(id));
    return id;
  };

export const acceptQuote =
  (quoteId: string): Thunk =>
  (dispatch, getState) => {
    const state = getState();
    const quote = state.bookings.quotes.find((q) => q.id === quoteId);
    if (!quote || quote.status !== "sent") return;
    const booking = state.bookings.items.find((b) => b.id === quote.bookingId);
    if (!booking) return;
    dispatch(bookingActions.updateQuote({ id: quoteId, changes: { status: "accepted" } }));
    dispatch(
      bookingActions.updateBooking({ id: booking.id, changes: { status: "scheduled", amount: quote.amount, acceptedAt: stamp() } }),
    );
    dispatch(
      supportActions.notify(
        notification({ kind: "confirmed", title: "Booking confirmed", body: `${booking.id} is scheduled for ${quote.date}, ${quote.time}.`, href: `/bookings/${booking.id}` }),
      ),
    );
  };

export const declineQuote =
  (quoteId: string): Thunk =>
  (dispatch, getState) => {
    const quote = getState().bookings.quotes.find((q) => q.id === quoteId);
    if (!quote || quote.status !== "sent") return;
    dispatch(bookingActions.updateQuote({ id: quoteId, changes: { status: "declined" } }));
    dispatch(bookingActions.updateBooking({ id: quote.bookingId, changes: { status: "declined" } }));
  };

export const declineRequest =
  (bookingId: string): Thunk =>
  (dispatch, getState) => {
    const booking = getState().bookings.items.find((b) => b.id === bookingId);
    if (!booking) return;
    dispatch(bookingActions.updateBooking({ id: bookingId, changes: { status: "declined" } }));
    if (booking.customerId === DEMO_CUSTOMER_ID) {
      dispatch(
        supportActions.notify(
          notification({ kind: "message", title: "Request declined", body: `${providerName(getState(), booking.providerId)} can't take ${booking.title}.`, href: "/services" }),
        ),
      );
    }
  };

export const startJob =
  (bookingId: string): Thunk =>
  (dispatch) => {
    dispatch(
      // Once either side acts on a booking, both sides of the demo can see it.
      bookingActions.updateBooking({ id: bookingId, changes: { status: "in_progress", onTheWayAt: stamp(), startedAt: clockTime(), audience: undefined } }),
    );
  };

/** The provider marks the job done, or the customer confirms it. Payment is due next. */
export const completeJob =
  (bookingId: string): Thunk =>
  (dispatch) => {
    dispatch(bookingActions.updateBooking({ id: bookingId, changes: { status: "awaiting_payment", completedAt: stamp(), audience: undefined } }));
  };

export const payBooking =
  (bookingId: string): Thunk =>
  (dispatch, getState) => {
    const state = getState();
    const booking = state.bookings.items.find((b) => b.id === bookingId);
    if (!booking || booking.status !== "awaiting_payment" || !booking.amount) return;
    const customer = booking.customerId === DEMO_CUSTOMER_ID ? state.session.name : "Customer";
    const reference = `PSK_demo_${Date.now().toString(36)}`;
    dispatch(bookingActions.updateBooking({ id: bookingId, changes: { status: "completed", paidAt: stamp() } }));
    dispatch(
      financeActions.recordPayment({
        payment: { reference, bookingId, customerName: customer, providerId: booking.providerId, amount: booking.amount, date: stamp() },
        title: `${booking.title} · ${customer}`,
      }),
    );
    dispatch(
      supportActions.notify(
        notification({ kind: "payment", title: "Payment received", body: `${naira(booking.amount)} paid to ${providerName(state, booking.providerId)} (demo payment).`, href: "/profile/payments" }),
      ),
    );
  };

export const cancelBooking =
  (bookingId: string, reason: string): Thunk =>
  (dispatch) => {
    dispatch(bookingActions.updateBooking({ id: bookingId, changes: { status: "cancelled", cancelReason: reason } }));
  };

export const submitReview =
  (input: { bookingId: string; rating: number; text: string }): Thunk =>
  (dispatch, getState) => {
    const state = getState();
    const booking = state.bookings.items.find((b) => b.id === input.bookingId);
    if (!booking) return;
    dispatch(
      marketplaceActions.addReview({
        id: uid("r"),
        providerId: booking.providerId,
        author: state.session.name,
        authorAvatar: "/images/cust_ada.jpg",
        rating: input.rating,
        text: input.text,
        when: "Just now",
      }),
    );
    dispatch(bookingActions.updateBooking({ id: booking.id, changes: { rated: true } }));
    dispatch(sessionActions.countReview());
  };

export const submitComplaint =
  (input: { bookingId: string; reason: string; details: string; photo?: string }): Thunk<string | undefined> =>
  (dispatch, getState) => {
    const state = getState();
    const booking = state.bookings.items.find((b) => b.id === input.bookingId);
    if (!booking) return;
    const id = `CMP-${nextNumber(state.support.complaints.map((c) => c.id), 118)}`;
    dispatch(
      supportActions.addComplaint({
        id,
        bookingId: booking.id,
        customerName: state.session.name,
        customerAvatar: "/images/cust_ada.jpg",
        providerName: providerName(state, booking.providerId),
        reason: input.reason,
        details: input.details,
        photo: input.photo,
        amount: booking.amount ?? 0,
        status: "open",
        notes: [],
      }),
    );
    return id;
  };
