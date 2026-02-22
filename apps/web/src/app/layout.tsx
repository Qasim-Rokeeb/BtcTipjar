// 📁 FILE LOCATION: btc-tipjar/apps/web/src/app/layout.tsx

import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { WalletProvider } from "@/components/WalletProvider";

export const metadata: Metadata = {
  title: "SatsTip — Bitcoin Tip Jars on Midl",
  description:
    "Create a public tip jar. Receive Bitcoin tips on-chain. No bridges. No wrapping. Just BTC — powered by the Midl execution layer.",
  openGraph: {
    title: "SatsTip — Bitcoin Tip Jars on Midl",
    description: "Tip creators in real BTC. On-chain. No bridges.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>
          <Navbar />
          <main>{children}</main>
          <footer className="border-t border-graphite-3 py-8 mt-20">
            <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 font-mono text-sm text-chalk-dim">
                <span className="text-bitcoin">₿</span>
                <span>SatsTip — powered by</span>
                <a
                  href="https://midl.xyz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-chalk hover:text-bitcoin transition-colors"
                >
                  Midl
                </a>
                <span>&</span>
                <a
                  href="https://xverse.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-chalk hover:text-bitcoin transition-colors"
                >
                  Xverse
                </a>
              </div>
              <p className="font-mono text-xs text-chalk-dim">
                All tips are on-chain · No custody · Your keys, your BTC
              </p>
            </div>
          </footer>
        </WalletProvider>
      </body>
    </html>
  );
}