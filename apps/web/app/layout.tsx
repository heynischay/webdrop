import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/space-grotesk/600.css';
import '@fontsource/space-grotesk/700.css';
import { TwinklingSpaceBackground } from '@/components/TwinklingSpaceBackground';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'WebDrop — Ephemeral File & Text Sharing',
  description:
    'WebDrop turns your browser into temporary storage. Drop multiple files, images, or plain text, pick a live time limit, and paste one link into any browser to transfer data instantly.',
  openGraph: {
    title: 'WebDrop — Ephemeral File & Text Sharing',
    description:
      'Share multiple files, images, or plain text with 1h, 3h, or 24h live windows, burn-on-read, and optional server-verified passwords.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WebDrop — Ephemeral File & Text Sharing',
    description:
      'Share multiple files, images, or plain text with 1h, 3h, or 24h live windows, burn-on-read, and optional server-verified passwords.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body
        suppressHydrationWarning
        className="bg-[#0F1017] text-[#E4E4F0] font-sans antialiased selection:bg-[#CABEFF] selection:text-[#31118D]"
      >
        <TwinklingSpaceBackground />
        {children}
      </body>
    </html>
  );
}
