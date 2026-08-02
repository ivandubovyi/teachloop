import type { Metadata } from "next";
import WaitlistForm from "@/components/WaitlistForm";
import AmbientMotion from "@/components/AmbientMotion";
import { BadgeStar, OrbitStar } from "@/components/StarIcon";

export const metadata: Metadata = {
  title: "TeachLoop — Join the waitlist",
  description:
    "TeachLoop is an AI that you teach — it doesn't teach you. Join the waitlist for early access.",
};

const socials = [
  {
    name: "Instagram",
    href: "#",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden
      >
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0 1.441c-3.17 0-3.529.013-4.77.07-2.62.12-3.856 1.36-3.975 3.974-.057 1.243-.069 1.59-.069 4.773s.012 3.53.069 4.773c.12 2.613 1.356 3.854 3.975 3.975 1.241.056 1.6.069 4.77.069 3.17 0 3.529-.013 4.77-.069 2.616-.12 3.855-1.36 3.975-3.975.057-1.243.069-1.59.069-4.773s-.012-3.53-.069-4.773c-.12-2.614-1.359-3.854-3.975-3.974-1.241-.057-1.6-.07-4.77-.07zm0 3.594a5.802 5.802 0 1 1 0 11.604 5.802 5.802 0 0 1 0-11.604zm0 9.568a3.766 3.766 0 1 0 0-7.532 3.766 3.766 0 0 0 0 7.532zm6.063-9.845a1.36 1.36 0 1 1-2.72 0 1.36 1.36 0 0 1 2.72 0z" />
      </svg>
    ),
  },
  {
    name: "TikTok",
    href: "#",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden
      >
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.16 15.34 6.34 6.34 0 0 0 9.5 21.67a6.34 6.34 0 0 0 6.34-6.33V8.79a8.2 8.2 0 0 0 4.79 1.52V6.84a4.86 4.86 0 0 1-1.04-.15z" />
      </svg>
    ),
  },
  {
    name: "X",
    href: "#",
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.717-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
      </svg>
    ),
  },
] as const;

export default function WaitlistPage() {
  return (
    <main
      className="relative flex min-h-screen w-full flex-col items-center overflow-hidden antialiased"
      style={{
        backgroundColor: "#fbfafb",
        fontFamily:
          "var(--font-body), -apple-system, BlinkMacSystemFont, 'Geist', sans-serif",
      }}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          aria-hidden
          className="blob-left absolute"
          style={{
            width: 800,
            height: 800,
            left: -180,
            bottom: -180,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 50% 50%, #c9c5f5 0%, rgba(201,197,245,0.9) 18%, rgba(201,197,245,0) 68%)",
            opacity: 0.9,
            filter: "blur(80px)",
          }}
        />
        <div
          aria-hidden
          className="blob-right absolute"
          style={{
            width: 900,
            height: 900,
            right: -200,
            top: -150,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 35% 35%, #f8d4e8 0%, #f1cfe6 22%, #e8d5f2 48%, rgba(232,213,242,0) 72%)",
            opacity: 0.8,
            filter: "blur(80px)",
          }}
        />
      </div>

      <AmbientMotion />

      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden">
        <div
          className="orbit-outer absolute rounded-full"
          style={{
            width: "min(1250px, 84vw)",
            height: "min(1250px, 84vw)",
            aspectRatio: "1 / 1",
            left: "50%",
            top: "58%",
            border: "1.2px dashed rgba(16,16,20,0.08)",
          }}
        >
          <div
            className="absolute star-pulse"
            style={{ left: -7, top: "50%", transform: "translateY(-50%)" }}
          >
            <OrbitStar size={14} color="#c2bfcf" />
          </div>
          <div
            className="absolute star-pulse star-pulse-delay-1"
            style={{ right: -7, top: "50%", transform: "translateY(-50%)" }}
          >
            <OrbitStar size={14} color="#c2bfcf" />
          </div>
          <div
            className="absolute star-pulse star-pulse-delay-2"
            style={{ left: "50%", bottom: -7, transform: "translateX(-50%)" }}
          >
            <OrbitStar size={14} color="#c2bfcf" />
          </div>
        </div>

        <div
          className="orbit-inner absolute rounded-full"
          style={{
            width: "min(760px, 56vw)",
            height: "min(760px, 56vw)",
            aspectRatio: "1 / 1",
            left: "50%",
            top: "58%",
            border: "1.2px dashed rgba(16,16,20,0.08)",
          }}
        >
          <div
            className="absolute star-pulse star-pulse-delay-1"
            style={{ left: -7, top: "50%", transform: "translateY(-50%)" }}
          >
            <OrbitStar size={14} color="#c2bfcf" />
          </div>
          <div
            className="absolute star-pulse star-pulse-delay-2"
            style={{ right: -7, top: "50%", transform: "translateY(-50%)" }}
          >
            <OrbitStar size={14} color="#c2bfcf" />
          </div>
          <div
            className="absolute star-pulse"
            style={{ left: "50%", bottom: -7, transform: "translateX(-50%)" }}
          >
            <OrbitStar size={14} color="#c2bfcf" />
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[720px] flex-col items-center px-6 pt-[140px] pb-[72px] sm:pt-[168px] sm:pb-[84px]">
        <div
          className="rise-in inline-flex items-center gap-[10px] rounded-full"
          style={{
            background: "#efecf2",
            padding: "5px 18px 5px 5px",
            border: "1px solid rgba(0,0,0,0.04)",
          }}
        >
          <div
            className="badge-star-spin flex shrink-0 items-center justify-center rounded-full"
            style={{ width: 28, height: 28, background: "#ffffff" }}
          >
            <BadgeStar size={16} color="#101010" />
          </div>
          <span
            style={{
              fontSize: 14,
              fontWeight: 500,
              color: "#1e1e24",
              letterSpacing: "-0.01em",
              lineHeight: 1,
            }}
          >
            TeachLoop is launching soon
          </span>
        </div>

        <h1
          className="rise-in rise-in-delay-1 text-center"
          style={{
            marginTop: 28,
            fontWeight: 600,
            fontSize: "clamp(36px, 6vw, 60px)",
            lineHeight: 0.98,
            letterSpacing: "-0.045em",
            color: "#0f0f13",
          }}
        >
          <span className="block">TeachLoop</span>
          <span className="block">You teach it.</span>
        </h1>

        <p
          className="rise-in rise-in-delay-2 text-center"
          style={{
            marginTop: 22,
            maxWidth: 360,
            fontSize: "16.5px",
            fontWeight: 400,
            lineHeight: 1.55,
            color: "#6e6e7c",
            letterSpacing: "-0.01em",
          }}
        >
          An AI that you teach — it doesn&apos;t teach you. Secure your spot on
          the waitlist.
        </p>

        <div
          className="rise-in rise-in-delay-3 flex w-full flex-col items-center"
          style={{ marginTop: 32, maxWidth: 460, width: "100%" }}
        >
          <WaitlistForm />
        </div>

        <div
          className="rise-in rise-in-delay-4 flex flex-wrap items-center justify-center gap-5"
          style={{ marginTop: 72 }}
        >
          <span
            style={{
              fontSize: 14,
              fontWeight: 400,
              color: "#6e6e7c",
              letterSpacing: "-0.01em",
            }}
          >
            Follow us
          </span>
          <div className="flex items-center" style={{ gap: 16 }}>
            {socials.map((social) => (
              <a
                key={social.name}
                href={social.href}
                aria-label={social.name}
                className="group flex items-center justify-center rounded-full transition-colors hover:!text-[#101010]"
                style={{ width: 28, height: 28, color: "#5e5e6b" }}
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
