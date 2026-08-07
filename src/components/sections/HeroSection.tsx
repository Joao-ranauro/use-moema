"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SCARCITY_LABEL } from "@/lib/constants";
import type { CtaOrigem } from "@/lib/posthog";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onInterestClick: (origem: CtaOrigem) => void;
}

export function HeroSection({ onInterestClick }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Dentro do iframe do /admin-lp (heatmap) o vídeo não toca — aborta o
  // download (~1,4 MB) e fica no poster
  useEffect(() => {
    const video = videoRef.current;
    if (window.self !== window.top && video) {
      video.pause();
      video.removeAttribute("autoplay");
      video.querySelector("source")?.remove();
      video.load();
    }
  }, []);

  useGSAP(
    () => {
      if (!sectionRef.current || !videoRef.current) return;

      gsap.to(videoRef.current, {
        scale: 1.1,
        opacity: 0.3,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1.5,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative flex h-[100dvh] items-end overflow-hidden"
    >
      {/* Video Background */}
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        poster="/images/hero-poster.webp"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ willChange: "transform" }}
      >
        <source src="/videos/hero.webm" type="video/webm" />
      </video>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/40" />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6 pb-16 md:px-12 md:pb-24">
        <motion.div
          className="max-w-2xl"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.2, delayChildren: 0.5 } },
          }}
        >
          <motion.h1
            className="relative h-[3.5rem] w-[280px] md:h-[5rem] md:w-[400px]"
            variants={{
              hidden: { opacity: 0, y: 40 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 1, ease: [0.16, 1, 0.3, 1] },
              },
            }}
          >
            <Image
              src="/logos/use-moema-branco.svg"
              alt="use.moema"
              fill
              className="object-contain object-left"
              priority
            />
            <span className="sr-only">
              use.moema — studios e compactos sofisticados em Moema, São Paulo
            </span>
          </motion.h1>

          <motion.p
            className="mt-6 text-h3 font-light text-white/80"
            variants={{
              hidden: { opacity: 0, y: 30 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 1, ease: [0.16, 1, 0.3, 1] },
              },
            }}
          >
            O auge da sofisticação dos compactos.
          </motion.p>

          <motion.p
            className="mt-2 text-caption text-white/50"
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
              },
            }}
          >
            Moema, São Paulo — 100% R2V
          </motion.p>

          {/* CTA primário — laranja é exceção de marca (ver globals.css) */}
          <motion.div
            className="mt-8 flex flex-col items-start gap-4 md:flex-row md:items-center"
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { delay: 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] },
              },
            }}
          >
            <button
              onClick={() => onInterestClick("hero")}
              className="cta-hero group inline-flex w-full cursor-pointer items-center justify-center gap-3 px-10 py-4 text-[13px] font-semibold tracking-[0.08em] uppercase text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:w-auto"
            >
              Tenho interesse
              <span
                aria-hidden
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </button>

            {SCARCITY_LABEL && (
              <span className="pill-escassez inline-flex items-center gap-2 px-4 py-2 text-caption text-white/90">
                <span
                  aria-hidden
                  className="pill-escassez-dot h-1.5 w-1.5 rounded-full"
                />
                {SCARCITY_LABEL}
              </span>
            )}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
