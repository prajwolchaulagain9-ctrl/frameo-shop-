import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Photo Frame Studio",
  description: "Upload photos, preview them in frames, and place orders easily.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-[#FFFBF3] text-[#44260F] antialiased`}>
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-[#E6D5C3] py-6 bg-[#F5ECE0]">
            <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row px-4 sm:px-6 lg:px-8 text-[#5C3A21] text-sm">
              <p>© 2026 Frame Studio. All rights reserved.</p>
              <p className="text-amber-800/50 text-xs">Premium Photo Framing — Est. 2026</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
