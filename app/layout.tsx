import type { Metadata } from 'next';
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AppShell } from '@/components/layout/AppShell';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'VITRION AI | Beyond Monitoring. Into Intelligence.',
    template: '%s · VITRION AI',
  },
  description:
    'VITRION 3.0 — AI-powered Engine Health Intelligence, Interactive 3D Digital Twin Visualization, and Predictive Maintenance Research Platform using synthetic telemetry.',
  keywords: [
    'VITRION AI',
    'Digital Twin',
    'Engine Health Monitoring',
    'Predictive Maintenance',
    'Explainable AI',
    'Telemetry',
    'Prognostics',
  ],
  openGraph: {
    title: 'VITRION AI — Beyond Monitoring. Into Intelligence.',
    description:
      'Explore a new dimension of engine health monitoring through intelligent data analysis, interactive 3D digital twins, and transparent predictive insights.',
    type: 'website',
    siteName: 'VITRION AI',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VITRION AI — Engine Health Intelligence & Digital Twin',
    description:
      'VITRION 3.0 research demonstrator for interactive 3D digital twins, grey-box telemetry analysis, and explainable diagnostics.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[#F4F7F6] text-[#142F36] font-sans antialiased selection:bg-[#DDF5EC] selection:text-[#142F36]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
