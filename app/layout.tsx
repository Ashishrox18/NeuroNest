import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'NeuroNest — AI Mental Wellness for Indian Exam Warriors',
  description: 'Science-backed, gamified mental wellness companion for NEET, JEE, GATE, CAT, UPSC & 20+ Indian competitive exams. Track stress, journal daily, chat with AI.',
  keywords: ['NEET', 'JEE', 'UPSC', 'CAT', 'mental wellness', 'stress management', 'Indian students', 'exam preparation'],
  openGraph: {
    title: 'NeuroNest — AI Mental Wellness for Exam Warriors',
    description: 'Your AI companion for mental wellness during competitive exam preparation.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300;12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <main id="main-content">
          {children}
        </main>
      </body>
    </html>
  );
}
