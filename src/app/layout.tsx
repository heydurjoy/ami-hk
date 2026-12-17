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
        {/* Liquid-glass refraction filter (Chromium backdrop-filter);
            other browsers keep the plain blur material. */}
        <svg aria-hidden width="0" height="0" style={{ position: "absolute" }}>
          <defs>
            <filter id="liquid-refraction" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="7" result="noise" />
              <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
              <feDisplacementMap in="SourceGraphic" in2="soft" scale="26" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>
        <Providers>
          <Nav />
          <main>{children}</main>
          <footer className="relative overflow-clip border-t border-white/10 bg-gradient-to-br from-[#0a1e46] via-[#04102e] to-[#02181f] py-12 text-sm text-faint"><div className="shell">
            <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-8">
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
              <nav aria-label="Footer" className="flex flex-col gap-2">
                {footerLinks.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    className="rounded-sm text-soft transition-colors duration-[var(--duration-micro)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
                  >
                    {l.label}
                  </a>
                ))}
              </nav>
            </div>
            <p className="mt-10">© 2026 AMI HK PTY LTD</p>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
