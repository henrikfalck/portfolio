import type { Metadata } from "next";
import { CursorLabel } from "@/components/CursorLabel";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { areal } from "@/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Henrik Falck Mentzoni",
    template: "%s – Henrik Falck Mentzoni",
  },
  description: "Identitets- og skriftdesigner med fokus på design som et håndverk og verktøy.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="nb" className={areal.variable}>
      <body>
        <Header />
        {children}
        <Footer />
        <CursorLabel />
      </body>
    </html>
  );
}
