import './globals.css';

// Share previews need absolute links: SITE_URL, else the production address Vercel provides, else localhost.
const siteUrl = process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : `http://localhost:${process.env.PORT || 3000}`);
const description = 'A shop owner gives a missed call, talks in their own language, and gets a website before the call ends.';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Showcaseme for Business: voice prototype',
  description,
  applicationName: 'Showcaseme for Business',
  openGraph: { type: 'website', siteName: 'Showcaseme for Business', title: 'Showcaseme for Business: give a missed call, get a website', description },
  twitter: { card: 'summary_large_image' },
};

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f4f0' },
    { media: '(prefers-color-scheme: dark)', color: '#121116' },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* Loaded by the browser, not at build time, so the app builds and runs offline with system fonts. */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..800&family=Noto+Sans+Ol+Chiki:wght@400..700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
