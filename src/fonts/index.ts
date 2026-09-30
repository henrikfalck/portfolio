import localFont from "next/font/local";

// ABC Areal Superfamily (variabel): akser wght, slnt og MONO (0 / 50 / 100)
export const areal = localFont({
  src: "./ABCArealSuperfamilyVariable.woff2",
  weight: "400 700",
  variable: "--font-areal",
  display: "swap",
});
