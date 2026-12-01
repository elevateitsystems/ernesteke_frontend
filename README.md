# Alihome frontend

Customer, provider and admin experiences for Alihome, built from the Figma file
*Alihome – UI/UX Design (Phase 1) (Copy)*.

**This is a frontend demo.** There is no backend, database, real authentication or payment
integration. All data is sample data kept in your browser.

## Run it

Requires Node.js 20.9 or later.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint
```

Fonts are downloaded from Google Fonts by `next/font` during the build.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS v4, shadcn/ui (Radix), React Hook Form,
Zod, Redux Toolkit and Lucide React.

## Layout

| Path | Contents |
| --- | --- |
| `src/app` | Routes. Pages are thin and render a screen component |
| `src/components/ui` | shadcn/ui components, restyled to the design |
| `src/components/shared` | Pieces used by more than one experience |
| `src/components/{auth,customer,provider,admin}` | Screens and layouts |
| `src/data` | Sample data |
| `src/store` | Redux slices; `actions.ts` holds workflows that span slices |
| `src/lib` | Types, Zod schemas and formatting helpers |
| `src/app/globals.css` | Design tokens: colors, shadows, radius |
| `public/images`, `public/brand` | Photos and logo exported from Figma |

## Screens

Codes in brackets are the Figma screen labels (`C` mobile customer, `D-C` desktop customer,
`P` / `D-P` provider, `A` admin). Layouts switch from phone to desktop at 1024px.

| Customer | Route |
| --- | --- |
| Onboarding (C01) | `/onboarding` |
| Login (C02, D-C02) | `/login` |
| State and area (C03, D-C03) | `/location`, or the location button in the header |
| Home (C04, D-C01) | `/` |
| Services (C05, D-C04) | `/services` |
| Service detail (C06, D-C05) | `/services/[serviceId]` |
| Request a quote (C07, D-C06) | `/services/[serviceId]/request` |
| Chat (C08, D-C07) | `/messages/[providerId]` |
| Quotation (C09) | `/quotations/[quoteId]` |
| Bookings and tracking (C10, C11, D-C08) | `/bookings`, `/bookings/[bookingId]` |
| Payment (C12, D-C09) | `/bookings/[bookingId]/pay` |
| Review (C13) | `/bookings/[bookingId]/review` |
| Cancel or complain (C14) | `/bookings/[bookingId]/help` |
| Notifications (C15) | `/notifications` |
| Profile (C16, D-C10) | `/profile` |

| Provider | Route |
| --- | --- |
| Registration (P01) | `/provider/register` |
| Verification (P02) | `/provider/verification` |
| Dashboard (P03, D-P01) | `/provider` |
| Add service (P04, D-P02) | `/provider/services/new` |
| Request and quote (P05, D-P03) | `/provider/requests/[bookingId]` |
| My jobs (P06) | `/provider/jobs` |
| Wallet (P07, D-P04) | `/provider/wallet` |

| Admin | Route |
| --- | --- |
| Dashboard (A01) | `/admin` |
| Providers (A02) | `/admin/providers` |
| Bookings (A03) | `/admin/bookings` |
| Payments (A04) | `/admin/payments` |
| States, categories, banners (A05) | `/admin/locations`, `/admin/services`, `/admin/banners` |
| Complaints and reviews (A06) | `/admin/complaints` |

## Try the whole flow

The demo customer is **Ada**, the demo provider is **Emeka** and the admin is **Ernest**.
Switch between them from the account menu (customer and provider desktop), the Profile tab
(customer and provider phone) or the **Demo** menu (admin).

1. As Ada, request a quote for **Sofa & upholstery clean** (Emeka's service).
2. As Emeka, open the request and send a quotation.
3. As Ada, accept it in the chat.
4. As Emeka, start the job and mark it as done.
5. As Ada, pay and leave a review.
6. As Emeka, check the wallet (90% credited) and request a withdrawal.
7. As Ernest, approve it under Withdrawals, then mark it as paid.

Requests to any provider other than Emeka get an automatic quotation after a few seconds.

Sign-in accepts any six-digit code. Changes are saved in `localStorage` (key
`alihome-demo:v1`) and stay in step across browser tabs. **Reset demo data** restores the
sample data.

## What is simulated

- Sign-in, SMS and email codes, and Google sign-in
- Paystack checkout, refunds, payouts and the Paystack dashboard
- Provider replies, push and email notifications
- Document storage: only the file name is kept
- Phone numbers are made up
- Admin headline figures and chart history are fixed numbers from the design; demo activity
  is added to some of them

## Where this differs from the design

**Not in the Figma file, so composed from its components**

- Tablet layouts, and desktop layouts for quotation, review, help and notifications
- Phone layouts for the message list and the admin dashboard
- Provider: job request list, service list, messages, reviews, profile, registration step 1
- Admin: customers, quotations, withdrawals, reviews and search
- Footer information pages (placeholder text, including terms and privacy)
- Sign-in code dialog and the demo switchers

**Deliberate changes**

- The mock-ups' phone status bar and home indicator are not drawn.
- Counts reflect the sample data (for example, 7 services rather than 42). "Active
  providers" shows 207 verified providers; the design shows 214.
- Booking `AH-BK-1036` has an open quotation so that accepting and declining can be tried,
  and the newest notification points to it.
- Emeka appears as pending verification, as in the admin design, so the provider app shows
  a verification banner.
- The preferred-time picker is shown on desktop only, as designed.

## Before production

- **Contrast:** colors match Figma, so some text fails WCAG AA. White on teal is 2.98:1
  (4.5:1 needed); `#007A6E` would pass. Muted and gray text and some status badges also
  fall short. Colors are defined once in `globals.css`.
- **Images:** source photos are at most 720px wide and look soft in large areas such as the
  login panel. The logo mark is SVG; the wordmark is live text.
- **Dates:** sample dates keep the design's weekdays (28 Nov 2026 is really a Saturday).
- **Rendering:** screens appear after saved browser data loads, so server-rendered HTML holds
  only a loading state. Change this when a real data source replaces the demo store,
  particularly if public pages need search ranking.
- Icons come from Lucide, matching the design's icon style rather than exported from Figma.
