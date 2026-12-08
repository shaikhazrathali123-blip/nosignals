import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import CartProvider from "@/components/CartProvider";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Effects from "@/components/Effects";
import { DEAL } from "@/lib/data";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-display" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(site),
  title: "No Signals. — Pocket puzzle books",
  description: `Pocket-size puzzle books for adults. Sudoku, maze, word search and crossword. 30-day challenge. ₹${DEAL.single} a book, all 5 for ₹${DEAL.bundle}. Play free online.`,
  openGraph: {
    title: "No Signals. — Puzzles for a mind without a screen",
    description: `Pocket puzzle books. ₹${DEAL.single} each, all 5 for ₹${DEAL.bundle}. Play the puzzles free online.`,
    images: ["/covers/mix.png"],
  },
  icons: { icon: "/icon.svg" },
};

export const viewport = { themeColor: "#050505" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body>
        <CartProvider>
          <Nav />
          {children}
          <Footer />
          <Effects />
        </CartProvider>
      </body>
    </html>
  );
}
