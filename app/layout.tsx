import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Providers } from "@/components/providers";
import { APP_NAME } from "@/constants/app";
import "./globals.css";

export const metadata: Metadata = {
  title: `${APP_NAME} | College Discovery Platform`,
  description: "Discover, compare, and save Indian colleges with a focused student-first experience."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Navbar />
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  );
}
