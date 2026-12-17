import type { Metadata } from "next";
import type { ReactNode } from "react";
import Providers from "@/components/Providers";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Turhan's project — the smoothest static site",
  description: "A completely static Next.js site built to feel like the smoothest interactive experience.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Nav />
          <main>{children}</main>
          <footer className="shell py-16 text-sm text-faint">
            Turhan&rsquo;s project — static files, spring physics.
          </footer>
        </Providers>
      </body>
    </html>
  );
}
