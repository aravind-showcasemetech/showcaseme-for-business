import './globals.css';

export const metadata = {
  title: 'Showcaseme for Business: voice prototype',
  description: 'A shop owner gives a missed call, talks in their own language, and gets a website before the call ends.',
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
