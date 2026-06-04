import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MTG Commander',
  description: 'Play Magic: The Gathering Commander with friends',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
