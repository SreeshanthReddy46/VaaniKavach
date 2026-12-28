"use client";

import { motion } from "framer-motion";

const STEPS = [
  { num: "01", title: "Simulate", body: "Bulbul v4 Pro speaks each English or Telugu-English test line into real audio." },
  { num: "02", title: "Transcribe", body: "Saaras v4 converts customer and bot speech back into text using domain keyterms." },
  { num: "03", title: "Decide", body: "Sarvam 105B classifies intent while deterministic code enforces company policy." },
  { num: "04", title: "Grade", body: "Rules verify facts and actions; Sarvam Prism scores correctness and polite tone." },
];

export function AboutSection() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-24">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-xs tracking-[0.26em] text-[#6E665C] uppercase">About the Project</p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-[#0F0E0D] sm:text-5xl">
            Most teams build a bot. We test whether it can be trusted.
          </h2>
          <p className="mt-6 text-base leading-relaxed text-[#3A3530]">
            A customer asks a delivery bot in Telugu-English mix:{" "}
            <em className="text-[#0F0E0D]">
              &ldquo;Order cancel cheyyandi, refund eppudu vastundi?&rdquo;
            </em>{" "}
            The bot cancels the order but promises a refund in <strong>2 days</strong> when
            policy says <strong>7 days</strong>. Nobody notices until customers complain.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[#3A3530]">
            VaaniKavach catches those mistakes before launch — returning a clear PASS, REVIEW,
            or FAIL with the exact audio clip and transcript as evidence.
          </p>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2">
          {STEPS.map((step, index) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: index * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-[1.75rem] border border-[#0F0E0D]/12 bg-[#FAF7F2] p-6 transition-colors duration-300 hover:bg-[#F0E9DC]/75"
            >
              <div className="font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.2em] text-[#6E665C]">
                {step.num}
              </div>
              <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold tracking-[-0.02em] text-[#0F0E0D]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#3A3530]">{step.body}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Honest limits */}
      <motion.div
        id="limits"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="mt-16 rounded-[2rem] border border-[#0F0E0D]/12 bg-[#F0E9DC]/55 p-7 sm:p-10"
      >
        <p className="text-xs tracking-[0.26em] text-[#6E665C] uppercase">Honest Limits</p>
        <div className="mt-6 grid gap-6 text-sm leading-relaxed text-[#3A3530] sm:grid-cols-3">
          <div>
            <strong className="block text-[#0F0E0D]">Replay of recorded runs</strong>
            The public site replays real recorded runs so it keeps working with zero API keys online.
          </div>
          <div>
            <strong className="block text-[#0F0E0D]">Synthetic data &amp; AI voices</strong>
            Customer voices are AI-generated with Bulbul v4 Pro. All orders and OTPs (4821) are fake.
          </div>
          <div>
            <strong className="block text-[#0F0E0D]">English bot &amp; text tone</strong>
            Demo bot replies are English-only, and politeness is scored from the transcript text only.
          </div>
        </div>
      </motion.div>
    </section>
  );
}
