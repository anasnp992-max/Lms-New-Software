import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Fyntric Robotics Academy | AI & Humanoid Robotics Learning Platform',
  description:
    'Bilingual Arabic and English multi-tenant SaaS platform by Fyntric Tech IT Solutions teaching children aged 7-12 AI, Humanoid Robotics, Computer Vision, Sensors, 3D X-Ray, AR, and VR.',
  openGraph: {
    title: 'Fyntric Robotics Academy | AI & Humanoid Robotics Learning Platform',
    description:
      'Bilingual Arabic and English multi-tenant SaaS platform by Fyntric Tech IT Solutions for Egypt & GCC schools.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fyntric Robotics Academy',
    description:
      'AI & Humanoid Robotics Learning Platform for children aged 7–12 by Fyntric Tech IT Solutions.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className="min-h-screen bg-[#F8FAFC] text-[#0F1F4B] antialiased selection:bg-[#1D4ED8] selection:text-white"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
