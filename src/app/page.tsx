import { Navbar } from "@/components/marketing/navbar";
import { Hero } from "@/components/marketing/hero";
import { Features } from "@/components/marketing/features";
import { Preview } from "@/components/marketing/preview";
// Pricing is disabled while the product is fully free.
// To re-enable paid tiers: uncomment here, in the JSX below,
// and restore the "Pricing" links in navbar.tsx and footer.tsx.
// import { Pricing } from "@/components/marketing/pricing";
import { Testimonials } from "@/components/marketing/testimonials";
import { Faq } from "@/components/marketing/faq";
import { Cta } from "@/components/marketing/cta";
import { Footer } from "@/components/marketing/footer";

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Preview />
        {/* <Pricing /> — disabled while fully free */}
        <Testimonials />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
