import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import { site } from "@/lib/site";
import AuthRedirect from "./AuthRedirect";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata: Metadata = {
  title: { default: "CPR Cart LLC | AHA BLS, ACLS and PALS courses", template: "%s | CPR Cart LLC" },
  description: "CPR Cart LLC offers American Heart Association BLS, ACLS and PALS courses.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        <AuthRedirect />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="site-header">
          <div className="shell">
            <Link href="/" className="wordmark">
              CPR Cart
            </Link>
            <nav aria-label="Main">
              <Link href="/#courses">Courses</Link>
              <Link href="/posts">Posts</Link>
              <a href={site.phoneHref} className="header-phone">
                {site.phone}
              </a>
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="shell">
            <p>
              © {new Date().getFullYear()} {site.name}
            </p>
            <Link href="/admin">Owner sign-in</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
