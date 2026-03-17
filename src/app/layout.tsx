import "./globals.css";
import { Inter } from "next/font/google";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "HoopFinder",
  description: "Find and join local basketball games near you",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} min-h-screen text-gray-900 bg-gradient-to-br from-blue-100 via-white to-blue-200`}
        >
        {/* Navigation Bar */}
        <header className="sticky top-0 z-10 w-full py-4 bg-white/70 backdrop-blur-md border-b border-blue-100 shadow-sm">
          <nav className="max-w-6xl mx-auto flex items-center justify-between px-6">
            <Link
              href="/"
              className="text-2xl font-extrabold text-blue-700 tracking-tight hover:text-blue-800 transition"
            >
              🏀 HoopFinder
            </Link>
            <div className="flex gap-4 text-sm font-medium">
              <Link
                href="/"
                className="text-gray-700 hover:text-blue-700 transition"
              >
                Home
              </Link>
              <Link
                href="/auth"
                className="text-gray-700 hover:text-blue-700 transition"
              >
                Sign In
              </Link>
            </div>
          </nav>
        </header>

        {/* Main Page Content */}
        <main className="max-w-6xl mx-auto px-6 py-10">{children}</main>

        {/* Footer */}
        <footer className="mt-20 py-6 text-center text-sm text-gray-500 border-t border-blue-100">
          © {new Date().getFullYear()} HoopFinder • Built with Next.js + Supabase
        </footer>
      </body>
    </html>
  );
}