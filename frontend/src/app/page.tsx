"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { AboutSection } from "@/components/AboutSection";
import { Footer } from "@/components/Footer";
import { GyroscopeCursor } from "@/components/GyroscopeCursor";
import { Hero } from "@/components/Hero";
import { IntroSplash } from "@/components/IntroSplash";
import { Navbar } from "@/components/Navbar";
import { ReplayLab } from "@/components/ReplayLab";
import { SarvamWaveMarquee } from "@/components/SarvamWaveMarquee";

export default function HomePage() {
  const [introDone, setIntroDone] = useState(false);

  return (
    <MotionConfig reducedMotion="user" transition={{ ease: [0.22, 1, 0.36, 1] }}>
      <div className="min-h-screen bg-[#FAF7F2] text-[#0F0E0D]">
        <GyroscopeCursor />
        {!introDone && <IntroSplash onComplete={() => setIntroDone(true)} />}

        <div
          className={`transition-opacity duration-700 ${
            introDone ? "opacity-100" : "opacity-0"
          }`}
        >
          <Navbar />
          <main>
            <Hero />
            <SarvamWaveMarquee />
            <ReplayLab />
            <AboutSection />
          </main>
          <Footer />
        </div>
      </div>
    </MotionConfig>
  );
}
