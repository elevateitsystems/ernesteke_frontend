import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { StoreProvider } from "@/store/provider";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: { default: "Alihome · Trusted home services in Lagos", template: "%s · Alihome" },
  description:
    "Request a trusted cleaner in Lagos, chat, approve an official quotation and pay only after the job is done.",
};

export const viewport: Viewport = {
  themeColor: "#0b1f3a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="min-h-dvh">
        <StoreProvider>{children}</StoreProvider>
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
