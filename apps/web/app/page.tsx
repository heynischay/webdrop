import { AppFooter } from '@/components/AppFooter';
import { AppHeader } from '@/components/AppHeader';
import { DropSimulator } from '@/components/DropSimulator';
import { FeaturesSection } from '@/components/FeaturesSection';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-dots-dark">
      <AppHeader />

      <main className="flex-1">
        {/* Split Two-Column Hero */}
        <section className="max-w-[1200px] mx-auto px-4 md:px-8 pt-12 pb-16 md:pt-16 md:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col items-start gap-6">
              <span
                role="status"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#CABEFF] text-[#31118D] text-[12px] leading-[16px] font-semibold"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>No signup or account required</span>
              </span>

              <h1 className="font-display text-[32px] leading-[38px] md:text-[54px] md:leading-[60px] tracking-[-0.02em] font-bold text-[#E4E4F0] text-balance">
                Share files and text through your browser.
              </h1>

              <p className="text-[16px] leading-[24px] text-[#B4B1C4] max-w-prose text-pretty">
                WebDrop turns your browser into temporary storage. Drop multiple files, images, or plain text, pick a live time limit, and paste one link into any browser to transfer data instantly.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/create"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[6px] bg-[#CABEFF] text-[#31118D] text-[14px] leading-[20px] font-semibold hover:bg-[#5B46B8] hover:text-[#D4CAFF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CABEFF] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Create a Drop</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>

                <Link
                  href="/read"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[6px] bg-[#14151E] border border-[#363447] text-[#E4E4F0] text-[14px] leading-[20px] font-semibold hover:bg-[#232432] hover:border-[#88859A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CABEFF] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Open a Drop</span>
                </Link>
              </div>
            </div>

            {/* Interactive Drop Packaging & Unpacking Simulator */}
            <div className="lg:col-span-5">
              <DropSimulator />
            </div>
          </div>
        </section>

        {/* Features & Specials Bento Grid */}
        <FeaturesSection />

        {/* 3-Step Flow Strip */}
        <section className="max-w-[1200px] mx-auto px-4 md:px-8 py-16">
          <div className="bg-[#191A25] border border-[#363447] rounded-[8px] p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
              <div className="flex flex-col gap-1.5">
                <span className="font-mono text-[12px] leading-[16px] text-[#CABEFF]">Step 1</span>
                <h3 className="text-[16px] leading-[22px] font-semibold tracking-[-0.1px] text-[#E4E4F0]">
                  Add files, images, or text
                </h3>
                <p className="text-[14px] leading-[21px] text-[#B4B1C4] text-balance">
                  Combine multiple files and notes in one drop.
                </p>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="font-mono text-[12px] leading-[16px] text-[#CABEFF]">Step 2</span>
                <h3 className="text-[16px] leading-[22px] font-semibold tracking-[-0.1px] text-[#E4E4F0]">
                  Set limit &amp; security
                </h3>
                <p className="text-[14px] leading-[21px] text-[#B4B1C4]">
                  Pick 1h, 3h, or 24h, plus burn on read or password.
                </p>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="font-mono text-[12px] leading-[16px] text-[#CABEFF]">Step 3</span>
                <h3 className="text-[16px] leading-[22px] font-semibold tracking-[-0.1px] text-[#E4E4F0]">
                  Paste link on any browser
                </h3>
                <p className="text-[14px] leading-[21px] text-[#B4B1C4]">
                  Recipients read text or download files immediately.
                </p>
              </div>
            </div>

            <Link
              href="/create"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[6px] bg-[#CABEFF] text-[#31118D] text-[14px] leading-[20px] font-semibold hover:bg-[#5B46B8] hover:text-[#D4CAFF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CABEFF] transition-colors duration-150 shrink-0 whitespace-nowrap"
            >
              <span>Create a Drop Now</span>
            </Link>
          </div>
        </section>
      </main>

      <AppFooter />
    </div>
  );
}
