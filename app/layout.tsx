import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShipGate — release readiness, with receipts",
  description:
    "A release-readiness dashboard for small teams shipping AI-built software. Every gate carries its evidence.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <a className="brand" href="/">
            <span className="brand-mark" aria-hidden="true">⛩</span> ShipGate
          </a>
          <span className="header-note">Release readiness, with receipts</span>
        </header>
        <main className="page">{children}</main>
        <footer className="site-footer">
          ShipGate — built for the AWS Amplify “Amplify Your Ideas” hackathon. State lives in your browser; no account, no tracking.
        </footer>
      </body>
    </html>
  );
}
