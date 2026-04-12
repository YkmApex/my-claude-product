import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'PDF Editor - Apple Style',
  description: 'A beautiful PDF editor with Apple design aesthetics',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-apple-gray-50">
        <Navbar />
        <main className="flex-1 flex flex-col pt-14">
          {children}
        </main>
      </body>
    </html>
  );
}
