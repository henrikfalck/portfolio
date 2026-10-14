import type { Metadata } from "next";
import { CursorLabel } from "@/components/CursorLabel";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MotionProvider } from "@/components/MotionProvider";
import { ScrollReveal } from "@/components/ScrollReveal";
import { VideoUnlock } from "@/components/VideoUnlock";
import { areal } from "@/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Henrik Falck Mentzoni",
    template: "%s – Henrik Falck Mentzoni",
  },
  description: "Identitets- og skriftdesigner med fokus på design som et håndverk og verktøy.",
  // Delingsbildet hentes fra app/opengraph-image.jpg (+ .alt.txt)
  openGraph: {
    type: "website",
    siteName: "Henrik Falck Mentzoni",
    locale: "nb_NO",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="nb" className={areal.variable}>
      <body>
        <MotionProvider>
          <Header />
          {children}
          <Footer />
          <CursorLabel />
          <ScrollReveal />
          <VideoUnlock />
        </MotionProvider>
      </body>
    </html>
  );
}
