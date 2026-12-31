import { IM_Fell_English } from 'next/font/google';
import { Courier_Prime } from 'next/font/google';
import { Nunito } from 'next/font/google';
import './globals.css';

const imFellEnglish = IM_Fell_English({
  subsets: ['latin'],
  weight: ['400'],
  display: 'swap',
  variable: '--font-heading',
});

const courierPrime = Courier_Prime({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--font-letter',
});

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-ui',
});

export const metadata = {
  title: 'A letter to future you',
  description: 'Write a letter to your future self. Schedule delivery for any date up to 5 years from now. Your words, sealed and delivered on the day you choose.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${imFellEnglish.variable} ${courierPrime.variable} ${nunito.variable}`}>
      <body>{children}</body>
    </html>
  );
}