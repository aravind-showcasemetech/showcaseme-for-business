import './globals.css';

export const metadata = {
  title: 'Showcaseme for Business: voice prototype',
  description: 'A shop owner gives a missed call, talks in their own language, and gets a website before the call ends.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
