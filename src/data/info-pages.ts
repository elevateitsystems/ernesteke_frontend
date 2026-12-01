/** Footer pages. The design links to them but has no screens, so the text below is placeholder copy. */
export const infoPages: Record<string, { title: string; body: string[]; links?: [string, string][] }> = {
  help: { title: "Help centre", body: ["Need help with a booking? Open it from My bookings, then choose “Report a problem” or “Cancel booking”.", "Our support team replies by email and in-app."], links: [["My bookings", "/bookings"], ["Messages", "/messages"]] },
  "pay-after-the-job": { title: "Pay after the job", body: ["Providers never show fixed prices. You receive an official quotation in chat and choose whether to accept it.", "Payment is due only after you confirm the work is done."], links: [["How it works", "/how-it-works"]] },
  verification: { title: "Provider verification", body: ["Every provider uploads a government ID and proof of address.", "An admin reviews the documents before the profile goes live."], links: [["Become a provider", "/provider/register"]] },
  payouts: { title: "Payouts", body: ["Alihome keeps a 10% commission on each paid job and credits 90% to the provider's wallet.", "Withdrawal requests are approved by an admin before they are sent to the bank."], links: [["Provider wallet", "/provider/wallet"]] },
  about: { title: "About Alihome", body: ["Alihome connects homes in Lagos with verified service providers, starting with cleaning."] },
  careers: { title: "Careers", body: ["There are no open roles listed in this demo."] },
  contact: { title: "Contact", body: ["Contact details have not been added yet."], links: [["Help centre", "/info/help"]] },
  press: { title: "Press", body: ["Press materials have not been added yet."] },
  terms: { title: "Terms of service", body: ["Placeholder text. Replace it with the approved terms before launch."] },
  privacy: { title: "Privacy policy", body: ["Placeholder text. Replace it with the approved privacy policy before launch.", "This demo keeps the data you enter in your browser only."] },
  cookies: { title: "Cookies", body: ["This demo sets no cookies. It uses browser storage to remember the sample data."] },
};
