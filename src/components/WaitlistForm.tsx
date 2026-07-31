"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

type Status = "idle" | "loading" | "success" | "error";

const SPARKLE_COLORS = ["#c9c5f5", "#f1cfe6", "#e8d5f2", "#f8d4e8", "#101010"];

function AnimatedCount({ value }: { value: number }) {
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { stiffness: 90, damping: 18 });
  const display = useTransform(spring, (latest) => Math.round(latest));
  const [text, setText] = useState("0");

  useEffect(() => {
    motionValue.set(value);
  }, [motionValue, value]);

  useEffect(() => {
    const unsubscribe = display.on("change", (latest) => {
      setText(latest.toLocaleString());
    });
    return unsubscribe;
  }, [display]);

  return <span className="tabular-nums">{text}</span>;
}

function SuccessBurst({ burstKey }: { burstKey: number }) {
  const sparks = Array.from({ length: 22 }, (_, i) => {
    const angle = (i / 22) * Math.PI * 2 + (i % 3) * 0.18;
    const distance = 70 + (i % 5) * 22;
    const size = i % 4 === 0 ? 10 : i % 3 === 0 ? 7 : 4;
    const isStar = i % 3 === 0;
    return { angle, distance, size, isStar, color: SPARKLE_COLORS[i % SPARKLE_COLORS.length], delay: (i % 6) * 0.02 };
  });

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-visible">
      {[0, 1, 2].map((ring) => (
        <motion.span
          key={`ring-${burstKey}-${ring}`}
          className="absolute rounded-full"
          style={{
            width: 48,
            height: 48,
            border: `1.5px solid ${ring === 1 ? "#c9c5f5" : "#f1cfe6"}`,
          }}
          initial={{ opacity: 0.7, scale: 0.4 }}
          animate={{ opacity: 0, scale: 3.2 + ring * 0.55 }}
          transition={{
            duration: 1.05,
            delay: ring * 0.08,
            ease: [0.16, 1, 0.3, 1],
          }}
        />
      ))}

      {sparks.map((spark, i) => (
        <motion.span
          key={`${burstKey}-spark-${i}`}
          className="absolute flex items-center justify-center"
          initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
          animate={{
            opacity: 0,
            x: Math.cos(spark.angle) * spark.distance,
            y: Math.sin(spark.angle) * spark.distance - 12,
            scale: [0.4, 1.15, 0.2],
            rotate: spark.isStar ? 120 : 40,
          }}
          transition={{
            duration: 0.95,
            delay: spark.delay,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          {spark.isStar ? (
            <svg
              width={spark.size + 4}
              height={spark.size + 4}
              viewBox="0 0 24 24"
              fill={spark.color}
              aria-hidden
            >
              <path d="M12 0C12.6 6.5 17.5 11.4 24 12C17.5 12.6 12.6 17.5 12 24C11.4 17.5 6.5 12.6 0 12C6.5 11.4 11.4 6.5 12 0Z" />
            </svg>
          ) : (
            <span
              className="rounded-full"
              style={{
                width: spark.size,
                height: spark.size,
                background: spark.color,
              }}
            />
          )}
        </motion.span>
      ))}
    </div>
  );
}

export default function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [count, setCount] = useState(0);
  const [shake, setShake] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCount() {
      try {
        const res = await fetch("/api/waitlist", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled && typeof data.count === "number") {
          setCount(data.count);
        }
      } catch {
        // Keep previous count until a successful read or join.
      }
    }

    loadCount();
    const interval = window.setInterval(loadCount, 15000);
    const onFocus = () => loadCount();
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  function showInvalid() {
    setStatus("error");
    setShake(true);
    setMessage("Please enter a valid email address");
    window.setTimeout(() => setShake(false), 500);
    window.setTimeout(() => {
      setStatus((current) => (current === "error" ? "idle" : current));
    }, 2200);
    inputRef.current?.focus();
  }

  async function onSubmit(event?: FormEvent) {
    event?.preventDefault();
    if (status === "loading" || status === "success") return;

    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      showInvalid();
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setShake(true);
        setMessage(data.error || "Something went wrong");
        window.setTimeout(() => setShake(false), 500);
        return;
      }

      setCount(data.count);
      setBurstKey((key) => key + 1);
      setStatus("success");
      setMessage("Check your email — you're on the list.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network hiccup — try again");
    }
  }

  const isError = status === "error";
  const isSuccess = status === "success";

  return (
    <div className="relative w-full" style={{ maxWidth: 460 }}>
      <AnimatePresence>{burstKey > 0 && <SuccessBurst burstKey={burstKey} />}</AnimatePresence>

      <form onSubmit={onSubmit} className="w-full">
        <motion.div
          layout
          className={`relative flex w-full items-center overflow-hidden transition-colors ${shake ? "animate-shake" : ""}`}
          style={{
            background: "#ffffff",
            borderRadius: 18,
            padding: 6,
            minHeight: 64,
            width: "100%",
            border: isError
              ? "1px solid rgba(239,68,68,0.35)"
              : isSuccess
                ? "1px solid rgba(201,197,245,0.7)"
                : "1px solid rgba(0,0,0,0.06)",
            boxShadow: isError
              ? "0 1px 2px rgba(0,0,0,0.04)"
              : isSuccess
                ? "0 1px 2px rgba(0,0,0,0.04), 0 20px 50px -16px rgba(201,197,245,0.55)"
                : "0 1px 2px rgba(0,0,0,0.04), 0 16px 40px -12px rgba(0,0,0,0.08)",
          }}
          animate={
            isSuccess
              ? { scale: [1, 1.02, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isSuccess ? (
              <motion.div
                key="success"
                className="flex w-full items-center justify-center gap-3 px-3 py-2"
                initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                transition={{ type: "spring", stiffness: 280, damping: 22 }}
              >
                <motion.span
                  className="relative flex h-9 w-9 items-center justify-center rounded-full"
                  style={{ background: "#101010" }}
                  initial={{ scale: 0, rotate: -50 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 16, delay: 0.05 }}
                  aria-hidden
                >
                  <motion.svg
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    fill="none"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.45, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <motion.path
                      d="M4 9.2L7.2 12.4L14 5.2"
                      stroke="white"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </motion.svg>
                </motion.span>
                <motion.p
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.18, duration: 0.35 }}
                  style={{
                    fontSize: "15.5px",
                    fontWeight: 500,
                    color: "#0f0f13",
                    letterSpacing: "-0.01em",
                  }}
                >
                  You&apos;re on the list
                </motion.p>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                className="flex w-full items-center"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12, filter: "blur(6px)", scale: 0.98 }}
                transition={{ duration: 0.28 }}
              >
                <label className="sr-only" htmlFor="email">
                  Email address
                </label>
                <input
                  ref={inputRef}
                  id="email"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "error") {
                      setStatus("idle");
                      setMessage("");
                    }
                  }}
                  placeholder="Enter your email..."
                  className="h-full min-w-0 flex-1 border-0 bg-transparent px-4 outline-none"
                  style={{
                    height: 52,
                    fontSize: "15.5px",
                    color: "#101010",
                    letterSpacing: "-0.01em",
                    fontWeight: 400,
                  }}
                  disabled={status === "loading"}
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex shrink-0 select-none items-center justify-center gap-[10px] transition-colors hover:bg-[#1a1a1a] active:scale-[0.98] disabled:cursor-default disabled:opacity-90"
                  style={{
                    height: 46,
                    padding: "0 20px 0 22px",
                    borderRadius: 13,
                    background: "#101010",
                    color: "white",
                    fontSize: "14.5px",
                    fontWeight: 500,
                    letterSpacing: "-0.01em",
                    border: "1px solid rgba(255,255,255,0.08)",
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.15)",
                    transition: "all 0.2s ease",
                    whiteSpace: "nowrap",
                  }}
                >
                  {status === "loading" ? (
                    <>
                      <span
                        className="inline-block rounded-full border-2 border-white/30 border-t-white"
                        style={{
                          width: 14,
                          height: 14,
                          animation: "spin 0.7s linear infinite",
                        }}
                      />
                      <span>Please wait</span>
                    </>
                  ) : (
                    <>
                      <span>Get Notified</span>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="shrink-0"
                        aria-hidden
                      >
                        <path
                          d="M3.5 8H12.5M12.5 8L8.75 4.25M12.5 8L8.75 11.75"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </>
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </form>

      <motion.p
        layout
        className="mt-3 w-full px-1 text-center sm:text-left"
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: "#6e6e7c",
          letterSpacing: "-0.01em",
        }}
        animate={
          burstKey > 0
            ? { scale: [1, 1.06, 1], color: ["#6e6e7c", "#0f0f13", "#6e6e7c"] }
            : { scale: 1 }
        }
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <span style={{ color: "#0f0f13", fontWeight: 600 }}>
          <AnimatedCount value={count} />
        </span>{" "}
        {count === 1 ? "person" : "people"} on the waitlist
      </motion.p>

      <AnimatePresence>
        {status === "error" && message && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="mt-2 w-full px-1 text-center sm:text-left"
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 500,
                color: "#ef4444",
                letterSpacing: "-0.01em",
              }}
            >
              {message}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSuccess && message && (
          <motion.div
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ delay: 0.25, duration: 0.4 }}
            className="mt-2 w-full px-1 text-center sm:text-left"
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 500,
                color: "#0f0f13",
                letterSpacing: "-0.01em",
              }}
            >
              {message}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
