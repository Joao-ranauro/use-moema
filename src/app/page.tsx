"use client";

import { useCallback, useState } from "react";
import { capture, type CtaOrigem } from "@/lib/posthog";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { ManifestoSection } from "@/components/sections/ManifestoSection";
import { ResidencesSection } from "@/components/sections/ResidencesSection";
import { InvestmentSection } from "@/components/sections/InvestmentSection";
import { AmenitiesSection } from "@/components/sections/AmenitiesSection";
import { LocationSection } from "@/components/sections/LocationSection";
import { InterestModal } from "@/components/ui/InterestModal";

export default function Home() {
  const [interestOpen, setInterestOpen] = useState(false);

  const openInterest = useCallback((origem: CtaOrigem) => {
    capture("cta_interesse_click", { origem });
    setInterestOpen(true);
  }, []);

  return (
    <>
      <Header onInterestClick={openInterest} />
      <main>
        <HeroSection />
        <LocationSection onInterestClick={openInterest} />
        <ManifestoSection />
        <ResidencesSection />
        <InvestmentSection />
        <AmenitiesSection onInterestClick={openInterest} />
      </main>
      <Footer />
      <InterestModal
        open={interestOpen}
        onClose={() => setInterestOpen(false)}
      />
    </>
  );
}
