import type { Metadata } from "next";
// Root layout for the public site only. `/studio` has its own root layout so
// that the reset below — which styles bare `html`, `body`, `*`, `a`, `svg` —
// never reaches Sanity Studio, whose own theme leaves those selectors alone.
import "./globals.scss";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Montserrat } from "next/font/google";
import localFont from "next/font/local";
import { PageTransition } from "@/components/layout/PageTransition/PageTransition";
import { GlassPointer } from "@/components/ui/GlassPointer/GlassPointer";
import {
  gaMeasurementId,
  googleSiteVerification,
  isIndexable,
  siteDescription,
  siteName,
  siteUrl,
} from "@/constants/seo";

// Exposed as a CSS variable so `--font-sans` can point at the hashed family
// `next/font` generates — naming "Montserrat" directly resolves to nothing.
const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
});

// The Figma serif: ITC Bodoni 72 Oldstyle, self-hosted under the studio's web
// licence. The three faces were extracted from the licensed TrueType
// Collection and converted to WOFF2 (browsers cannot read a .ttc). Book and
// Bold carry every weight the design uses; nothing in between, so a 500 or 600
// resolves to the nearest real face rather than a synthesised one.
const bodoni72 = localFont({
  src: [
    {
      path: "./fonts/bodoni-72-oldstyle-book.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/bodoni-72-oldstyle-book-italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "./fonts/bodoni-72-oldstyle-bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-bodoni-72",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // Each route sets its own `title`; the template appends the brand so every
  // page gets a distinct, self-describing document title (WCAG 2.4.2).
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  // Inherited by every route that does not set its own; `pageMetadata` fills
  // in the per-page title, description and canonical on top of these.
  openGraph: {
    type: "website",
    siteName,
    locale: "en_US",
    url: "/",
    title: siteName,
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: siteDescription,
  },
  // Safari turns bare digits in the footer's phone number into tel: links of
  // its own, which rewrites the markup crawlers see.
  formatDetection: { telephone: false, address: false, email: false },
  ...(googleSiteVerification
    ? { verification: { google: googleSiteVerification } }
    : {}),
  robots: isIndexable
    ? undefined
    : {
        index: false,
        follow: false,
        nocache: true,
        googleBot: { index: false, follow: false, noimageindex: true },
      },
};

export default function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${bodoni72.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        {children}
        {modal}
        <PageTransition />
        <GlassPointer />
      </body>
      {/* Gated on the indexing switch as well as the ID, so preview deploys
          never report their traffic into the production property. */}
      {isIndexable && gaMeasurementId ? (
        <GoogleAnalytics gaId={gaMeasurementId} />
      ) : null}
    </html>
  );
}
