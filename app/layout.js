import { IM_Fell_English, Caveat, Nunito } from 'next/font/google';
import './globals.css';

const head = IM_Fell_English({ subsets: ['latin'], weight: '400', variable: '--head' });
const hand = Caveat({ subsets: ['latin'], variable: '--hand' });
const ui = Nunito({ subsets: ['latin'], variable: '--ui' });

export const metadata = {
  title: 'A letter to future you',
  description: 'Write it now. Receive it later.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${head.variable} ${hand.variable} ${ui.variable}`}>
      <body>{children}</body>
    </html>
  );
}