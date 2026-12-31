import { Merriweather } from 'next/font/google';
import { DM_Sans } from 'next/font/google';
import './globals.css';

const merriweather = Merriweather({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  display: 'swap',
  variable: '--font-serif',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-sans',
});

export const metadata = {
  title: 'A letter to future you',
  description: 'Write a letter to your future self. Schedule delivery for any date up to 5 years from now. Your words, sealed and delivered on the day you choose.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${merriweather.variable} ${dmSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}