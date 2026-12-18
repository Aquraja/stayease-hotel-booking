import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "./providers";
import { HOTEL_NAME, HOTEL_TAGLINE } from "@/lib/constants";

export const metadata: Metadata = {
  title: HOTEL_NAME,
  description: HOTEL_TAGLINE,
  icons: { icon: "/icon.svg" }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
