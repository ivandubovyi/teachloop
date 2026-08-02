import { Hero } from "@/components/ui/hero-1";

export default function Home() {
  return (
    <main className="min-h-full bg-white">
      <Hero
        title="TeachLoop"
        subtitle="An AI that you teach — it doesn't teach you. Join early access and secure your spot on the waitlist."
        eyebrow="Launching Soon"
        ctaLabel="Get Started"
        ctaHref="/waitlist"
      />
    </main>
  );
}
