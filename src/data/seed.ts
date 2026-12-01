import type {
  Address,
  AppNotification,
  Banner,
  Booking,
  Category,
  Complaint,
  Customer,
  Payment,
  Provider,
  Quote,
  Review,
  Service,
  StateRegion,
  Thread,
  Transaction,
  Withdrawal,
} from "@/lib/types";

export const DEMO_CUSTOMER_ID = "ada";
export const DEMO_PROVIDER_ID = "emeka";

export const img = {
  couple: "/images/banner_couple.jpg",
  cleaner: "/images/banner_cleaner.jpg",
  living: "/images/offer_living.jpg",
  kitchen: "/images/offer_kitchen.jpg",
  movein: "/images/offer_movein.jpg",
  bathroom: "/images/pop_bathroom.jpg",
  sofa: "/images/pop_sofa.jpg",
  office: "/images/office_clean.jpg",
  ada: "/images/cust_ada.jpg",
  av1: "/images/av1.jpg",
  av2: "/images/av2.jpg",
  av3: "/images/av3.jpg",
  av4: "/images/av4.jpg",
  av5: "/images/av5.jpg",
};

export const AREAS = ["Lekki", "Ikoyi", "Victoria Island", "Ajah", "Ikeja", "Yaba", "Surulere"];

export const ADMIN = { name: "Ernest", role: "Super admin", avatar: img.av2 };

export const customers: Customer[] = [
  { id: "ada", name: "Ada Okafor", avatar: img.ada },
  { id: "funmi-a", name: "Funmi Adeyemi", avatar: img.av3 },
  { id: "tunde-c", name: "Tunde Bakare", avatar: img.av2 },
  { id: "zainab-c", name: "Zainab Bello", avatar: img.av5 },
  { id: "kola", name: "Kola Ogun", avatar: img.av4 },
  { id: "bisi", name: "Bisi Lawal", avatar: img.av3 },
  { id: "amaka", name: "Amaka Obi", avatar: img.av1 },
  { id: "ifeoma", name: "Ifeoma Nnaji", avatar: img.av5 },
];

const docs = (id: string): ProviderDocs => [
  { name: "NIN slip", file: `nin_${id}.pdf · 1.2 MB` },
  { name: "Utility bill (Ikedc)", file: "bill_oct.jpg · 840 KB" },
];
type ProviderDocs = Provider["documents"];

const provider = (
  p: Pick<Provider, "id" | "name" | "business" | "avatar" | "areas" | "status" | "note"> &
    Partial<Provider>,
): Provider => ({
  short: `${p.name.split(" ")[0]} ${p.name.split(" ")[1]?.[0] ?? ""}.`,
  rating: 0,
  reviewCount: 0,
  jobsDone: 0,
  phone: "+234 802 000 0000",
  since: "2025",
  submittedAt: "20 Nov 2026, 10:00 AM",
  documents: docs(p.id),
  ...p,
});

export const providers: Provider[] = [
  provider({ id: "emeka", name: "Emeka Nwosu", business: "Sparkle Pro Cleaning", avatar: img.av4, areas: ["Lekki", "Ikoyi", "Victoria Island", "Ajah"], status: "pending", note: "2 documents to review", rating: 4.9, reviewCount: 128, jobsDone: 210, phone: "+234 812 556 0193", submittedAt: "24 Nov 2026, 8:12 AM", adminNote: "ID matches name. Address confirmed on bill." }),
  provider({ id: "kemi", name: "Kemi Adebayo", business: "Kemi Cleans", avatar: img.av3, areas: ["Yaba", "Surulere"], status: "pending", note: "2 documents to review" }),
  provider({ id: "adaeze", name: "Adaeze Okonkwo", business: "Adaeze Home Care", avatar: img.av1, areas: ["Lekki", "Ikoyi", "Victoria Island", "Ajah"], status: "verified", note: "Verified 02 Mar", rating: 4.9, reviewCount: 128, jobsDone: 310, since: "2024" }),
  provider({ id: "tunde", name: "Tunde Bakare", business: "TB Cleaning Services", avatar: img.av2, areas: ["Ikeja", "Yaba"], status: "verified", note: "Verified 14 Apr", rating: 4.8, reviewCount: 96, jobsDone: 188 }),
  provider({ id: "zainab", name: "Zainab Bello", business: "Zee Sparkle", avatar: img.av5, areas: ["Surulere", "Yaba"], status: "verified", note: "Verified 20 May", rating: 4.9, reviewCount: 86, jobsDone: 141 }),
  provider({ id: "chinedu", name: "Chinedu Eze", business: "CE Facility Care", avatar: img.av4, areas: ["Victoria Island"], status: "verified", note: "Verified 11 Jun", rating: 4.7, reviewCount: 64, jobsDone: 97 }),
  provider({ id: "funmi", name: "Funmi Adeyemi", business: "FreshNest", avatar: img.av3, areas: ["Ikoyi", "Victoria Island"], status: "verified", note: "Verified 03 Jul", rating: 4.9, reviewCount: 73, jobsDone: 112 }),
  provider({ id: "segun", name: "Segun Alade", business: "Alade Cleaners", avatar: img.av2, areas: ["Ikeja"], status: "suspended", note: "Suspended 19 Nov", rating: 3.2, reviewCount: 12, jobsDone: 18 }),
  provider({ id: "ngozi", name: "Ngozi Eze", business: "Ngozi Home Help", avatar: img.av1, areas: ["Ikeja"], status: "pending", note: "1 document to review", documents: [{ name: "NIN slip", file: "nin_ngozi.pdf · 0.9 MB" }] }),
];

/** Providers counted in admin totals but not listed in the demo data. */
export const UNLISTED_PROVIDERS = { verified: 202, pending: 5, suspended: 6 };

export const services: Service[] = [
  { id: "standard-home-cleaning", title: "Standard home cleaning", providerId: "adaeze", kind: "home", category: "Cleaning", image: img.cleaner, rating: 4.9, reviewCount: 128, areas: ["Lekki", "Ikoyi"], published: true, description: "Dusting, mopping, kitchen and bathroom surfaces, bed making and trash removal. Bring-your-own supplies or I can bring mine. Tell me the size of your home for an official quote.", includes: ["Dusting and surface wiping", "Kitchen counters and appliances (outside)", "Bathroom and toilet cleaning", "Mopping and vacuuming", "Bed making and trash removal"] },
  { id: "kitchen-deep-clean", title: "Kitchen deep clean", providerId: "tunde", kind: "deep", category: "Cleaning", image: img.kitchen, rating: 4.8, reviewCount: 96, areas: ["Ikeja", "Yaba"], published: true, description: "Degreasing of hobs, extractor and cabinets, appliance interiors on request and floor scrubbing.", includes: ["Hob and extractor degreasing", "Cabinet fronts and handles", "Sink and counter sanitising", "Floor scrubbing"] },
  { id: "office-workspace-cleaning", title: "Office & workspace cleaning", providerId: "chinedu", kind: "office", category: "Cleaning", image: img.office, rating: 4.7, reviewCount: 64, areas: ["Victoria Island"], published: true, description: "Desks, shared areas, restrooms and floors cleaned around your working hours.", includes: ["Desk and screen wiping", "Meeting rooms and reception", "Restroom cleaning", "Bin emptying"] },
  { id: "bathroom-tiles", title: "Bathroom & tiles", providerId: "zainab", kind: "deep", category: "Cleaning", image: img.bathroom, rating: 4.9, reviewCount: 86, areas: ["Surulere", "Yaba"], published: true, description: "Descaling, grout scrubbing and disinfection for bathrooms and tiled areas.", includes: ["Tile and grout scrubbing", "Limescale removal", "Fixtures polishing", "Disinfection"] },
  { id: "sofa-upholstery-clean", title: "Sofa & upholstery clean", providerId: "emeka", kind: "home", category: "Cleaning", image: img.sofa, rating: 4.8, reviewCount: 52, areas: ["Lekki", "Ajah"], published: true, description: "Vacuum extraction and shampooing for sofas, chairs and rugs.", includes: ["Fabric-safe pre-treatment", "Extraction cleaning", "Stain spotting", "Deodorising"] },
  { id: "move-in-out-clean", title: "Move-in / move-out clean", providerId: "funmi", kind: "move", category: "Cleaning", image: img.movein, rating: 4.9, reviewCount: 73, areas: ["Ikoyi", "Victoria Island"], published: true, description: "A top-to-bottom clean of an empty home before you unpack or hand over the keys.", includes: ["Inside cabinets and wardrobes", "Window sills and frames", "Kitchen and bathroom deep clean", "Floor care"] },
  { id: "deep-home-cleaning", title: "Deep home cleaning", providerId: "emeka", kind: "deep", category: "Cleaning", image: img.kitchen, rating: 4.9, reviewCount: 128, areas: ["Lekki", "Ikoyi", "Victoria Island"], published: true, description: "Top-to-bottom clean of every room: kitchen degreasing, bathroom descaling, floors, windows and inside cabinets. I bring eco-friendly supplies and equipment.", includes: ["Kitchen degreasing", "Bathroom descaling", "Floors and windows", "Inside cabinets"] },
];

const booking = (
  b: Pick<Booking, "id" | "title" | "providerId" | "customerId" | "status" | "area" | "date" | "time" | "image"> &
    Partial<Booking>,
): Booking => ({
  address: b.area,
  description: "Full clean requested.",
  photos: [],
  requestedAt: "24 Nov · 10:02 AM",
  ...b,
});

const ADA_HOME = "12 Admiralty Way, Lekki Phase 1";
const JOB_TEXT = "3-bedroom flat, 2 bathrooms. Need a full clean before guests arrive on Saturday, especially kitchen and floors.";

export const bookings: Booking[] = [
  // Ada's bookings (customer experience)
  booking({ id: "AH-BK-1042", title: "Deep home cleaning", providerId: "adaeze", customerId: "ada", status: "in_progress", area: "Lekki Phase 1", address: ADA_HOME, date: "Fri, 28 Nov", time: "9:00 AM", image: img.living, amount: 45000, quoteId: "AH-QT-20481", description: JOB_TEXT, acceptedAt: "24 Nov · 10:40 AM", onTheWayAt: "28 Nov · 8:35 AM", startedAt: "9:04 AM" }),
  booking({ id: "AH-BK-1039", title: "Sofa & upholstery clean", providerId: "tunde", customerId: "ada", status: "scheduled", area: "Lekki Phase 1", address: ADA_HOME, date: "Today", time: "2:00 PM", image: img.sofa, amount: 32000, quoteId: "AH-QT-20466", acceptedAt: "24 Nov · 3:10 PM" }),
  booking({ id: "AH-BK-1036", title: "Bathroom & tiles", providerId: "zainab", customerId: "ada", status: "quoted", amount: 18500, quoteId: "AH-QT-20459", area: "Lekki Phase 1", address: ADA_HOME, date: "Mon, 1 Dec", time: "9:00 AM", image: img.bathroom, requestedAt: "24 Nov · 12:15 PM" }),
  booking({ id: "AH-BK-1031", title: "Office cleaning", providerId: "chinedu", customerId: "ada", status: "awaiting_payment", area: "Victoria Island", address: "Plot 5, Adeola Odeku St, Victoria Island", date: "Mon, 24 Nov", time: "8:00 AM", image: img.office, amount: 28000, quoteId: "AH-QT-20440", acceptedAt: "21 Nov · 9:00 AM", onTheWayAt: "24 Nov · 7:30 AM", startedAt: "8:02 AM", completedAt: "24 Nov · 11:40 AM" }),
  booking({ id: "AH-BK-1030", title: "Standard cleaning", providerId: "tunde", customerId: "ada", status: "completed", area: "Lekki", address: ADA_HOME, date: "Thu, 20 Nov", time: "10:00 AM", image: img.cleaner, amount: 22000, quoteId: "AH-QT-20430", acceptedAt: "18 Nov", onTheWayAt: "20 Nov", startedAt: "10:05 AM", completedAt: "20 Nov", paidAt: "20 Nov · 4:02 PM" }),
  booking({ id: "AH-BK-1021", title: "Bathroom & tiles", providerId: "zainab", customerId: "ada", status: "completed", area: "Lekki", address: ADA_HOME, date: "Tue, 11 Nov", time: "9:00 AM", image: img.bathroom, amount: 18500, acceptedAt: "9 Nov", onTheWayAt: "11 Nov", startedAt: "9:00 AM", completedAt: "11 Nov", paidAt: "11 Nov", rated: true }),
  booking({ id: "AH-BK-1015", title: "Home cleaning", providerId: "adaeze", customerId: "ada", status: "cancelled", area: "Lekki", address: ADA_HOME, date: "Mon, 3 Nov", time: "9:00 AM", image: img.living, cancelReason: "Plans changed" }),
  // Emeka's pipeline (provider experience)
  booking({ id: "AH-BK-1044", title: "Deep home cleaning", providerId: "emeka", customerId: "ada", status: "requested", area: "Lekki Phase 1", address: ADA_HOME, date: "Fri, 28 Nov", time: "9:00 AM", image: img.living, photos: [img.living, img.movein], description: JOB_TEXT, audience: "provider" }),
  booking({ id: "AH-BK-1045", title: "Move-out cleaning", providerId: "emeka", customerId: "funmi-a", status: "requested", area: "Ikoyi", date: "Sat, 29 Nov", time: "8:00 AM", image: img.movein, chatting: true, photos: [img.movein, img.living, img.kitchen], description: "2-bedroom move-out clean including inside wardrobes.", audience: "provider" }),
  booking({ id: "AH-BK-1046", title: "Office cleaning", providerId: "emeka", customerId: "zainab-c", status: "requested", area: "Victoria Island", date: "Mon, 1 Dec", time: "7:00 AM", image: img.office, photos: [img.office], description: "Small office, 6 desks and a meeting room.", audience: "provider" }),
  booking({ id: "AH-BK-1047", title: "Deep home cleaning", providerId: "emeka", customerId: "ada", status: "in_progress", area: "Lekki Phase 1", address: ADA_HOME, date: "Today", time: "9:00 AM", image: img.living, amount: 45000, acceptedAt: "24 Nov", onTheWayAt: "8:35 AM", startedAt: "9:04 AM", audience: "provider" }),
  booking({ id: "AH-BK-1041", title: "Move-out cleaning", providerId: "emeka", customerId: "funmi-a", status: "scheduled", area: "Ikoyi", date: "Sat, 29 Nov", time: "8:00 AM", image: img.movein, amount: 60000, quoteId: "AH-QT-20477", acceptedAt: "24 Nov" }),
  booking({ id: "AH-BK-1043", title: "Office cleaning", providerId: "emeka", customerId: "zainab-c", status: "scheduled", area: "V.I.", date: "Mon, 1 Dec", time: "7:00 AM", image: img.office, amount: 28000, acceptedAt: "24 Nov", audience: "provider" }),
  booking({ id: "AH-BK-1038", title: "Sofa cleaning", providerId: "emeka", customerId: "tunde-c", status: "awaiting_payment", area: "Ajah", date: "Mon, 24 Nov", time: "1:00 PM", image: img.sofa, amount: 32000, acceptedAt: "22 Nov", onTheWayAt: "24 Nov", startedAt: "1:02 PM", completedAt: "24 Nov", audience: "provider" }),
  // Platform activity seen by admins only
  booking({ id: "AH-BK-1040", title: "Office cleaning", providerId: "chinedu", customerId: "zainab-c", status: "scheduled", area: "V.I.", date: "Mon, 1 Dec", time: "7:00 AM", image: img.office, amount: 28000, quoteId: "AH-QT-20470", acceptedAt: "24 Nov", audience: "admin" }),
  booking({ id: "AH-BK-1033", title: "Kitchen deep clean", providerId: "adaeze", customerId: "funmi-a", status: "declined", area: "Yaba", date: "Sat, 22 Nov", time: "10:00 AM", image: img.kitchen, amount: 25000, quoteId: "AH-QT-20441", audience: "admin" }),
  booking({ id: "AH-BK-1027", title: "Standard cleaning", providerId: "zainab", customerId: "tunde-c", status: "cancelled", area: "Ikeja", date: "Wed, 19 Nov", time: "9:00 AM", image: img.cleaner, cancelReason: "Provider did not show up", audience: "admin" }),
];

const quote = (q: Pick<Quote, "id" | "bookingId" | "amount" | "status"> & Partial<Quote>): Quote => ({
  date: "Fri, 28 Nov",
  time: "9:00 AM",
  summary: "Deep clean · 3-bed flat, 2 baths",
  scope: "3 bedrooms, 2 bathrooms, kitchen, living room",
  supplies: "Provided by the cleaner",
  note: "Price includes inside of fridge and oven. Balcony not included.",
  validFor: "48 hrs",
  ...q,
});

export const quotes: Quote[] = [
  quote({ id: "AH-QT-20481", bookingId: "AH-BK-1042", amount: 45000, status: "accepted", supplies: "Provided by Adaeze" }),
  quote({ id: "AH-QT-20459", bookingId: "AH-BK-1036", amount: 18500, status: "sent", summary: "Bathroom & tiles · 2 bathrooms", scope: "2 bathrooms, wall and floor tiles", date: "Mon, 1 Dec", supplies: "Provided by Zainab", note: "Includes limescale removal and grout scrubbing." }),
  quote({ id: "AH-QT-20466", bookingId: "AH-BK-1039", amount: 32000, status: "accepted", summary: "Sofa clean · 3-seater and 2 chairs", scope: "3-seater sofa and 2 armchairs", date: "Today", time: "2:00 PM", note: "Allow 4 hours drying time." }),
  quote({ id: "AH-QT-20440", bookingId: "AH-BK-1031", amount: 28000, status: "accepted", summary: "Office clean · 6 desks", scope: "6 desks, meeting room, restrooms", date: "Mon, 24 Nov", time: "8:00 AM" }),
  quote({ id: "AH-QT-20430", bookingId: "AH-BK-1030", amount: 22000, status: "accepted", summary: "Standard clean · 3-bed flat", date: "Thu, 20 Nov", time: "10:00 AM" }),
  quote({ id: "AH-QT-20477", bookingId: "AH-BK-1041", amount: 60000, status: "accepted", summary: "Move-out clean · 2-bed flat", scope: "2 bedrooms, kitchen, bathrooms", date: "Sat, 29 Nov", time: "8:00 AM" }),
  quote({ id: "AH-QT-20470", bookingId: "AH-BK-1040", amount: 28000, status: "accepted" }),
  quote({ id: "AH-QT-20441", bookingId: "AH-BK-1033", amount: 25000, status: "declined" }),
];

export const reviews: Review[] = [
  { id: "r1", providerId: "adaeze", author: "Ada O.", authorAvatar: img.ada, rating: 5, text: "Very thorough and polite. My kitchen has never looked this good!", when: "2 days ago" },
  { id: "r2", providerId: "adaeze", author: "Funmi A.", authorAvatar: img.av3, rating: 5, text: "Came on time, sent a clear quote and finished in four hours.", when: "1 week ago" },
  { id: "r3", providerId: "chinedu", author: "Tunde Bakare", authorAvatar: img.av2, rating: 1, text: "Contains a phone number and abusive language (flagged).", when: "3 days ago", flagged: true },
  { id: "r4", providerId: "emeka", author: "Funmi Adeyemi", authorAvatar: img.av3, rating: 4, text: "Came on time and sent a clear quote. Good job overall.", when: "5 days ago" },
  { id: "r5", providerId: "emeka", author: "Ada Okafor", authorAvatar: img.ada, rating: 5, text: "Spotless kitchen and bathrooms. Will book again.", when: "2 weeks ago" },
];

const thread = (providerId: string, customerId: string, messages: Thread["messages"], unreadCustomer = 0, unreadProvider = 0): Thread => ({
  id: `${providerId}__${customerId}`,
  providerId,
  customerId,
  messages,
  unreadCustomer,
  unreadProvider,
});

export const threads: Thread[] = [
  thread("adaeze", "ada", [
    { id: "m1", from: "customer", text: "Hi Adaeze, can you do a full clean on Friday? Here's the living room.", time: "10:10" },
    { id: "m2", from: "customer", image: img.living, time: "10:12" },
    { id: "m3", from: "provider", text: "Yes, Friday works. For a 3-bedroom like that I'll send you an official quote now.", time: "10:15" },
    { id: "m4", from: "provider", quoteId: "AH-QT-20481", time: "10:22" },
  ]),
  thread("tunde", "ada", [
    { id: "m5", from: "provider", text: "Done with the first sofa, see the result.", time: "9:40" },
    { id: "m6", from: "provider", image: img.sofa, time: "9:40" },
  ], 1),
  thread("zainab", "ada", [
    { id: "m7", from: "provider", text: "I can come on Monday morning. Here is your quotation.", time: "12:40" },
    { id: "m7q", from: "provider", quoteId: "AH-QT-20459", time: "12:41" },
  ], 1),
  thread("chinedu", "ada", [{ id: "m8", from: "provider", text: "Thanks for the payment!", time: "Mon" }]),
  thread("emeka", "ada", [
    { id: "m9", from: "customer", text: "Hi Emeka, can you do a full clean on Friday? I've added photos of the rooms.", time: "10:12" },
    { id: "m10", from: "provider", text: "Yes, Friday works. I'll send you an official quote now.", time: "10:15" },
  ]),
  thread("emeka", "funmi-a", [{ id: "m11", from: "customer", text: "Is Saturday 8 AM still okay for the move-out clean?", time: "8:30" }], 0, 1),
  thread("emeka", "zainab-c", [{ id: "m12", from: "customer", text: "The office has 6 desks and one meeting room.", time: "Yesterday" }], 0, 1),
];

export const notifications: AppNotification[] = [
  { id: "n1", kind: "quote", title: "New quotation from Zainab", body: "₦18,500 for Bathroom & tiles. Review and accept.", time: "2m", day: "Today", unread: true, href: "/quotations/AH-QT-20459" },
  { id: "n2", kind: "message", title: "Tunde sent you a photo", body: "“Done with the first sofa, see the result.”", time: "18m", day: "Today", unread: true, href: "/messages/tunde" },
  { id: "n3", kind: "confirmed", title: "Booking confirmed", body: "AH-BK-1042 is scheduled for Fri, 28 Nov, 9:00 AM.", time: "1h", day: "Today", unread: false, href: "/bookings/AH-BK-1042" },
  { id: "n4", kind: "payment", title: "Payment received", body: "₦32,000 paid to Chinedu Eze via Paystack. Receipt sent to your email.", time: "Yesterday", day: "Earlier", unread: false, href: "/profile/payments" },
  { id: "n5", kind: "offer", title: "15% off your next deep clean", body: "Limited offer for Lagos customers this week.", time: "2d", day: "Earlier", unread: false, href: "/services" },
  { id: "n6", kind: "rate", title: "Rate your last service", body: "How was your standard clean with Tunde?", time: "3d", day: "Earlier", unread: false, href: "/bookings/AH-BK-1030/review" },
];

export const addresses: Address[] = [
  { id: "home", label: "Home", line: ADA_HOME, area: "Lekki", isDefault: true },
  { id: "office", label: "Office", line: "Plot 5, Adeola Odeku St, Victoria Island", area: "Victoria Island", isDefault: false },
  { id: "mum", label: "Mum's house", line: "14 Bode Thomas St, Surulere", area: "Surulere", isDefault: false },
];

export const walletSeed = {
  balance: 182700,
  earnedThisMonth: 356400,
  commissionPaid: 39600,
  bank: "GTBank ••4821",
};

export const transactions: Transaction[] = [
  { id: "t1", type: "earning", title: "Deep clean · Ada Okafor", reference: "AH-BK-1042", date: "28 Nov", jobAmount: 45000, commission: 4500, amount: 40500, status: "credited" },
  { id: "WD-0192", type: "withdrawal", title: "Withdrawal · GTBank ••4821", reference: "WD-0192", date: "26 Nov", amount: -120000, status: "pending" },
  { id: "t3", type: "earning", title: "Sofa clean · Tunde Bakare", reference: "AH-BK-1039", date: "24 Nov", jobAmount: 32000, commission: 3200, amount: 28800, status: "credited" },
  { id: "t4", type: "earning", title: "Standard clean · Funmi A.", reference: "AH-BK-1030", date: "20 Nov", jobAmount: 22000, commission: 2200, amount: 19800, status: "credited" },
  { id: "WD-0177", type: "withdrawal", title: "Withdrawal · GTBank ••4821", reference: "WD-0177", date: "18 Nov", amount: -95000, status: "paid" },
];

export const withdrawals: Withdrawal[] = [
  { id: "WD-0192", providerId: "emeka", amount: 120000, bank: "GTBank ••4821", date: "26 Nov", status: "pending" },
  { id: "WD-0191", providerId: "adaeze", amount: 120000, bank: "GTBank ••2290", date: "26 Nov", status: "pending" },
  { id: "WD-0190", providerId: "zainab", amount: 210000, bank: "Opay ••0412", date: "25 Nov", status: "pending" },
  { id: "WD-0189", providerId: "tunde", amount: 97000, bank: "UBA ••5531", date: "25 Nov", status: "pending" },
  { id: "WD-0188", providerId: "chinedu", amount: 95000, bank: "Access ••7718", date: "24 Nov", status: "pending" },
  { id: "WD-0180", providerId: "kemi", amount: 64000, bank: "Zenith ••9034", date: "22 Nov", status: "paid" },
  { id: "WD-0177", providerId: "adaeze", amount: 95000, bank: "GTBank ••2290", date: "18 Nov", status: "paid" },
  { id: "WD-0171", providerId: "chinedu", amount: 52500, bank: "Access ••7718", date: "15 Nov", status: "paid" },
];

const pay = (reference: string, bookingId: string, customerName: string, providerId: string, amount: number, date: string): Payment => ({ reference, bookingId, customerName, providerId, amount, date });

export const payments: Payment[] = [
  pay("PSK_7f3a9c21", "AH-BK-1030", "Ada Okafor", "tunde", 22000, "20 Nov, 4:02 PM"),
  pay("PSK_7f3a8b10", "AH-BK-1029", "Ada Okafor", "chinedu", 32000, "19 Nov, 6:10 PM"),
  pay("PSK_7f39e5d4", "AH-BK-1025", "Kola Ogun", "adaeze", 60000, "19 Nov, 11:15 AM"),
  pay("PSK_7f39a112", "AH-BK-1021", "Ada Okafor", "zainab", 18500, "11 Nov, 2:40 PM"),
  pay("PSK_7f3971c0", "AH-BK-1019", "Bisi Lawal", "emeka", 28500, "10 Nov, 9:30 AM"),
  pay("PSK_7f392ab8", "AH-BK-1016", "Kola Ogun", "kemi", 40000, "9 Nov, 3:12 PM"),
  pay("PSK_7f38f041", "AH-BK-1012", "Amaka Obi", "funmi", 52000, "7 Nov, 10:48 AM"),
  pay("PSK_7f38c7e2", "AH-BK-1009", "Ifeoma Nnaji", "tunde", 19500, "5 Nov, 5:05 PM"),
];

export const complaints: Complaint[] = [
  { id: "CMP-118", bookingId: "AH-BK-1039", customerName: "Tunde Bakare", customerAvatar: img.av2, providerName: "Chinedu Eze", reason: "Work incomplete or poor", details: "Two cushions still have stains and the provider left early.", photo: img.sofa, amount: 32000, status: "investigating", notes: [
    { id: "c1", by: "Ernest", at: "25 Nov, 10:14", text: "Called customer; photos confirm 2 cushions stained." },
    { id: "c2", by: "Ernest", at: "25 Nov, 11:02", text: "Asked Chinedu for a free re-clean visit." },
  ] },
  { id: "CMP-117", bookingId: "AH-BK-1027", customerName: "Zainab Bello", customerAvatar: img.av5, providerName: "Segun Alade", reason: "Provider did not show up", details: "Waited all morning. Nobody came.", amount: 18000, status: "refund_recorded", notes: [] },
  { id: "CMP-116", bookingId: "AH-BK-1018", customerName: "Funmi Adeyemi", customerAvatar: img.av3, providerName: "Kemi Adebayo", reason: "Damage to property", details: "A vase was broken during the clean.", amount: 24000, status: "open", notes: [] },
  { id: "CMP-112", bookingId: "AH-BK-1004", customerName: "Ada Okafor", customerAvatar: img.ada, providerName: "Tunde Bakare", reason: "Late arrival", details: "Arrived two hours late.", amount: 15000, status: "resolved", notes: [] },
];

export const states: StateRegion[] = [
  { id: "lagos", name: "Lagos", detail: "6 cities · 24 areas", live: true },
  { id: "abuja", name: "Abuja (FCT)", detail: "Coming soon", live: false },
  { id: "rivers", name: "Rivers", detail: "Coming soon", live: false },
  { id: "oyo", name: "Oyo", detail: "Coming soon", live: false },
  { id: "ogun", name: "Ogun", detail: "Coming soon", live: false },
];

export const categories: Category[] = [
  { id: "cleaning", name: "Cleaning", icon: "sparkles", live: true, providers: 186 },
  { id: "plumbing", name: "Plumbing", icon: "wrench", live: false, providers: 0 },
  { id: "electrical", name: "Electrical", icon: "zap", live: false, providers: 0 },
  { id: "ac", name: "AC Repair", icon: "snowflake", live: false, providers: 0 },
  { id: "painting", name: "Painting", icon: "roller", live: false, providers: 0 },
  { id: "pest", name: "Pest Control", icon: "bug", live: false, providers: 0 },
  { id: "laundry", name: "Laundry", icon: "shirt", live: false, providers: 0 },
  { id: "more", name: "More", icon: "grid", live: false, providers: 0 },
];

export const banners: Banner[] = [
  { id: "b1", badge: "New customers", title: "First clean, 15% off", subtitle: "Sparkling homes across Lagos, booked in minutes.", cta: "Claim offer", href: "/services", image: img.couple, status: "active" },
  { id: "b2", badge: "Vetted pros", title: "Book trusted cleaners", subtitle: "ID-verified, top-rated cleaners near you.", cta: "Get a quote", href: "/services", image: img.cleaner, status: "active" },
  { id: "b3", badge: "No surprises", title: "Pay only after the job", subtitle: "Approve an official quotation before work starts.", cta: "How it works", href: "/how-it-works", image: img.movein, status: "scheduled" },
];

export const offers = [
  { id: "deep", title: "Deep home clean", subtitle: "15% off your first booking", image: img.living, serviceId: "deep-home-cleaning" },
  { id: "move", title: "Move-in / move-out clean", subtitle: "Spotless before you unpack", image: img.movein, serviceId: "move-in-out-clean" },
  { id: "weekly", title: "Weekly home care plan", subtitle: "10% off recurring cleans", image: img.couple, serviceId: "standard-home-cleaning" },
];

export const popular = [
  { title: "Home cleaning", image: img.cleaner, rating: 4.8, reviews: 120, areas: "Lekki, Ikoyi", serviceId: "standard-home-cleaning" },
  { title: "Bathroom clean", image: img.bathroom, rating: 4.9, reviews: 86, areas: "Victoria Island", serviceId: "bathroom-tiles" },
  { title: "Sofa cleaning", image: img.sofa, rating: 4.7, reviews: 64, areas: "Ikeja, Yaba", serviceId: "sofa-upholstery-clean" },
  { title: "Kitchen clean", image: img.kitchen, rating: 4.8, reviews: 152, areas: "Surulere, Yaba", serviceId: "kitchen-deep-clean" },
];

export const topProviders = [
  { providerId: "adaeze", rating: 4.9, area: "Lekki" },
  { providerId: "tunde", rating: 4.8, area: "Ikeja" },
  { providerId: "funmi", rating: 4.9, area: "Yaba" },
  { providerId: "chinedu", rating: 4.7, area: "Surulere" },
  { providerId: "zainab", rating: 4.8, area: "V.I." },
];

export const DATE_OPTIONS = [
  { value: "Thu, 27 Nov", weekday: "Thu", day: "27" },
  { value: "Fri, 28 Nov", weekday: "Fri", day: "28" },
  { value: "Sat, 29 Nov", weekday: "Sat", day: "29" },
  { value: "Sun, 30 Nov", weekday: "Sun", day: "30" },
  { value: "Mon, 1 Dec", weekday: "Mon", day: "1" },
  { value: "Tue, 2 Dec", weekday: "Tue", day: "2" },
  { value: "Wed, 3 Dec", weekday: "Wed", day: "3" },
];

export const TIME_OPTIONS = ["8:00 AM", "9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"];
