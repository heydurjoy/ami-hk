import type { Metadata } from "next";
import type { ReactNode } from "react";
import Providers from "@/components/Providers";
import Nav from "@/components/Nav";
import "./globals.css";

const description =
  "AMI HK PTY LTD is a Hong Kong ICT EPC and systems integration company engineering the infrastructure behind mission-critical operations across Asia-Pacific — cybersecurity SOC/SIEM/SOR, DAS & telecom/RF, specialised ICT sourcing and lifecycle support.";

export const metadata: Metadata = {
  title: "AMI HK PTY LTD — Mission-Critical ICT Infrastructure",
  description,
  openGraph: {
    title: "AMI HK PTY LTD — Mission-Critical ICT Infrastructure",
    description,
    siteName: "AMI HK PTY LTD",
    locale: "en_HK",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "AMI HK PTY LTD — Mission-Critical ICT Infrastructure",
    description,
  },
};

const footerLinks = [
  { href: "/#capabilities", label: "Capabilities" },
  { href: "/work/", label: "Delivery" },
  { href: "/#markets", label: "Markets" },
  { href: "/about/", label: "About" },
  { href: "/#enquiry", label: "Start a project" },
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Nav />
          <main>{children}</main>
          <footer className="relative overflow-clip border-t border-line bg-white py-12 text-sm text-muted"><div className="shell">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
              <div>
                <p className="text-base font-semibold tracking-[0.18em] text-ink">
                  AMI HK{" "}
                  <span className="font-light tracking-[0.24em] text-muted">PTY LTD</span>
                </p>
                <p className="mt-2 font-light text-soft">
                  Engineering the Infrastructure Behind Mission-Critical Operations
                </p>
                <p className="mt-1 font-mono text-xs tracking-[0.22em]">
                  DESIGN • SOURCE • INTEGRATE • DELIVER
                </p>
                <p className="mt-3">Hong Kong • Asia-Pacific • International</p>
              </div>
              <div>
                <p className="mb-3 font-mono text-[0.68rem] tracking-[0.24em] text-accent">CAPABILITIES</p>
                <ul className="space-y-2 text-soft">
                  <li>ICT EPC</li><li>Cybersecurity — SOC / SIEM / SOR</li>
                  <li>DAS &amp; telecommunications</li><li>Systems integration</li>
                  <li>Specialised sourcing</li><li>Lifecycle support</li>
                </ul>
              </div>
              <nav aria-label="Footer" className="flex flex-col gap-2">
                <p className="mb-1 font-mono text-[0.68rem] tracking-[0.24em] text-accent">COMPANY</p>
                {footerLinks.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    className="rounded-sm text-soft transition-colors duration-[var(--duration-micro)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                  >
                    {l.label}
                  </a>
                ))}
              </nav>
              <div>
                <p className="mb-3 font-mono text-[0.68rem] tracking-[0.24em] text-accent">POSITIONING</p>
                <p className="leading-relaxed text-soft">
                  Hong Kong base, Asia-Pacific reach, international support —
                  for defence, government, transport, critical infrastructure
                  and enterprise environments.
                </p>
                <a href="/#enquiry" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm text-white transition-transform hover:scale-[1.03] active:scale-95">
                  Start a project →
                </a>
              </div>
            </div>
            <div className="mt-10 flex flex-wrap justify-between gap-4 border-t border-line pt-5">
              <p>© 2026 AMI HK PTY LTD</p>
              <p className="font-mono text-xs tracking-[0.2em] text-muted">HONG KONG · ASIA-PACIFIC · INTERNATIONAL</p>
            </div>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
