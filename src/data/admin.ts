/** Headline figures shown in the admin design. Activity created during the demo is added on top. */
export const ADMIN_BASE = {
  totalBookings: 1284,
  grossPayments: 38_600_000,
};

/** The year ends in November; the month and week views break that last month down. */
export const BOOKING_SERIES = {
  week: { period: "Last 7 days", points: [["Mon", 6], ["Tue", 7], ["Wed", 5], ["Thu", 8], ["Fri", 9], ["Sat", 6], ["Sun", 3]] },
  month: { period: "November, by week", points: [["Week 1", 34], ["Week 2", 39], ["Week 3", 41], ["Week 4", 44]] },
  year: { period: "Last 12 months", points: [["Dec", 63], ["Jan", 84], ["Feb", 73], ["Mar", 93], ["Apr", 89], ["May", 108], ["Jun", 104], ["Jul", 121], ["Aug", 115], ["Sep", 133], ["Oct", 143], ["Nov", 158]] },
} as const;
