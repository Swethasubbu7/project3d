import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '3D Generator',
  description: 'Transform 2D images into stunning 3D models using AI',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} bg-white text-gray-800 h-full`}>
        {/* Root Flex Container */}
        <div className="flex flex-col h-full">
          {/* Navbar */}
          <Navbar />

          <div className="flex flex-1">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden p-4 md:p-6 lg:p-8">
              {children}
            </main>
          </div>
        </div>

        {/* Global Toaster */}
        <Toaster />
      </body>
    </html>
  );
}
