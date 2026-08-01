"use client";

import { useEffect, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";

const FLOATERS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  return {
    id: i,
    left: `${48 + Math.cos(angle) * (18 + (i % 5) * 6)}%`,
    top: `${52 + Math.sin(angle) * (16 + (i % 4) * 5)}%`,
    size: i % 4 === 0 ? 10 : i % 3 === 0 ? 7 : 4,
    color: ["#c9c5f5", "#f1cfe6", "#e8d5f2", "#c2bfcf"][i % 4],
    duration: 5.5 + (i % 6) * 0.7,
    delay: (i % 8) * 0.35,
    driftX: (i % 2 === 0 ? 1 : -1) * (10 + (i % 5) * 4),
    driftY: (i % 3 === 0 ? -1 : 1) * (12 + (i % 4) * 5),
    isStar: i % 3 === 0,
  };
});

export default function AmbientMotion() {
  const [ready, setReady] = useState(false);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 60, damping: 20 });
  const y = useSpring(rawY, { stiffness: 60, damping: 20 });
  const glow = useMotionTemplate`radial-gradient(420px circle at ${x}px ${y}px, rgba(201,197,245,0.22), rgba(241,207,230,0.12) 35%, transparent 65%)`;

  useEffect(() => {
    setReady(true);

    function onMove(event: MouseEvent) {
      rawX.set(event.clientX);
      rawY.set(event.clientY);
    }

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [rawX, rawY]);

  return (
    <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden>
      <motion.div
        className="absolute inset-0"
        style={{ background: glow, opacity: ready ? 1 : 0 }}
      />

      {FLOATERS.map((floater) => (
        <motion.span
          key={floater.id}
          className="absolute flex items-center justify-center"
          style={{
            left: floater.left,
            top: floater.top,
            color: floater.color,
          }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{
            opacity: [0.15, 0.7, 0.2],
            scale: [0.85, 1.15, 0.9],
            x: [0, floater.driftX, 0],
            y: [0, floater.driftY, 0],
            rotate: floater.isStar ? [0, 35, 0] : [0, 12, 0],
          }}
          transition={{
            duration: floater.duration,
            delay: floater.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {floater.isStar ? (
            <svg
              width={floater.size + 2}
              height={floater.size + 2}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 0C12.6 6.5 17.5 11.4 24 12C17.5 12.6 12.6 17.5 12 24C11.4 17.5 6.5 12.6 0 12C6.5 11.4 11.4 6.5 12 0Z" />
            </svg>
          ) : (
            <span
              className="rounded-full"
              style={{
                width: floater.size,
                height: floater.size,
                background: floater.color,
              }}
            />
          )}
        </motion.span>
      ))}

      <div
        className="comet-orbit absolute"
        style={{
          width: "min(760px, 56vw)",
          height: "min(760px, 56vw)",
          left: "50%",
          top: "58%",
        }}
      >
        <span className="comet" />
      </div>

      <div
        className="comet-orbit comet-orbit-slow absolute"
        style={{
          width: "min(1250px, 84vw)",
          height: "min(1250px, 84vw)",
          left: "50%",
          top: "58%",
        }}
      >
        <span className="comet comet-soft" />
      </div>
    </div>
  );
}
