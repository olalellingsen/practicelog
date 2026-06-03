import type { Metadata } from "next";
import { Geist, Figtree, Raleway } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

const raleway = Raleway({subsets:['latin'],variable:'--font-sans'});

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Practicelog",
  description: "Track your practice sessions",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={cn("h-full", "font-sans", raleway.variable)}>
      <body className={`${geist.className} min-h-full`}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
