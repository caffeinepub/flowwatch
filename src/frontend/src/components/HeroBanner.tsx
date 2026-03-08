import { motion } from "motion/react";

export function HeroBanner() {
  return (
    <motion.div
      className="relative w-full overflow-hidden rounded-2xl mb-6"
      style={{ height: "clamp(200px, 35vw, 400px)" }}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      data-ocid="feed.banner.panel"
    >
      {/* Hero image */}
      <img
        src="/assets/generated/hero-banner.dim_1200x400.jpg"
        alt="FlowWatch — mindful video watching"
        className="w-full h-full object-cover"
        loading="eager"
        decoding="async"
      />

      {/* Subtle bottom scrim for text legibility — gentle since image is already dark */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, oklch(0.10 0.025 220 / 0.82) 0%, oklch(0.10 0.02 220 / 0.30) 45%, transparent 100%)",
        }}
      />

      {/* Subtle left edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to right, oklch(0.08 0.02 220 / 0.55) 0%, transparent 55%)",
        }}
      />

      {/* Text content */}
      <div className="absolute inset-0 flex flex-col justify-end px-6 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <p
            className="text-xs font-body font-semibold uppercase tracking-[0.22em] mb-2"
            style={{
              color: "oklch(0.82 0.12 185)",
              textShadow: "0 1px 8px oklch(0.05 0.02 185 / 0.8)",
              letterSpacing: "0.22em",
            }}
          >
            Mindful Watching
          </p>
          <h1
            className="font-display font-bold leading-none"
            style={{
              fontSize: "clamp(2rem, 5.5vw, 3rem)",
              color: "oklch(0.98 0.005 80)",
              textShadow:
                "0 2px 20px oklch(0.05 0.03 220 / 0.9), 0 1px 4px oklch(0.05 0.02 220 / 0.7), 0 0 40px oklch(0.55 0.14 185 / 0.25)",
              letterSpacing: "-0.03em",
            }}
          >
            FlowWatch
          </h1>
        </motion.div>
      </div>
    </motion.div>
  );
}
