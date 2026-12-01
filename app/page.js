import UnderlineLink from '@/components/UnderlineLink';
import DotGridBackground from '@/components/DotGridBackground';
import { SITE_DESCRIPTION, baseOpenGraph, baseTwitter } from '@/lib/seo';

export const metadata = {
  alternates: { canonical: '/' },
  openGraph: {
    ...baseOpenGraph,
    type: 'website',
    url: '/',
    title: 'Yavuz Dağdelen',
    description: SITE_DESCRIPTION,
  },
  twitter: {
    ...baseTwitter,
    title: 'Yavuz Dağdelen',
    description: SITE_DESCRIPTION,
  },
};

export default function Home() {
  return (
    <div className="w-full h-dvh min-h-dvh bg-[#ffd400] text-black overflow-hidden relative">
      {/* Dot grid background that reacts to the pointer */}
      <DotGridBackground className="absolute inset-0 w-full h-full z-0" />

      {/* Content Overlay - pointer-events-none so mouse can interact with canvas */}
      <div className="relative z-10 w-full h-full px-5 md:px-[5%] pt-32 lg:pt-42 pointer-events-none flex flex-col pb-safe">
        {/* Main Content Area */}
        <div className="mt-4">
          <h1 className="text-4xl md:text-[8vw] leading-none font-extrabold tracking-tight">
            Merh<span className="glyph-a">a</span>b<span className="glyph-a">a</span>*
          </h1>
          <h2 className="text-4xl md:text-[8vw] leading-tight md:leading-none font-extrabold tracking-tight">
            I <UnderlineLink href="/work" className="inline-block text-black cursor-pointer pointer-events-auto underline-offset-[6px] md:underline-offset-[10px]"><span className="glyph-d">d</span>esign</UnderlineLink> & <UnderlineLink href="/blog" className="inline-block text-black cursor-pointer pointer-events-auto underline-offset-[6px] md:underline-offset-[10px]">write</UnderlineLink>.
          </h2>
        </div>



        <p className="text-xl md:text-3xl text-black font-extrabold mt-auto pb-8 md:pb-12">*Hello</p>
      </div>

    </div>
  );
}

