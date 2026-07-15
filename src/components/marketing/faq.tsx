import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Reveal } from "./reveal";

const faqs = [
  {
    q: "What diagram formats are supported?",
    a: "PNG and JPG images, PDF documents, draw.io exports (as PNG/JPG), and raw Mermaid source. Hand-drawn whiteboard photos usually work too, as long as labels are legible.",
  },
  {
    q: "How accurate is the analysis?",
    a: "The AI evaluates your architecture across 20+ dimensions using vision models trained on a broad corpus of systems engineering knowledge. Treat it like a very well-read senior engineer: excellent at spotting structural issues, but you should still apply judgment to context it can't see (traffic patterns, team constraints, budget).",
  },
  {
    q: "Is my architecture data private?",
    a: "Yes. Diagrams are stored encrypted, are only accessible to your account, and are never used to train models. You can delete any review — and its uploaded file — permanently at any time.",
  },
  {
    q: "What do I get besides a list of problems?",
    a: "Every review includes prioritized recommendations, architecture trade-off analysis, a suggested cloud architecture, and a redesigned Mermaid diagram you can compare side-by-side with your original and export.",
  },
  {
    q: "Can I export reviews?",
    a: "Yes — every review can be downloaded as a professionally formatted PDF report, ready to attach to a design document or share with your team.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-24">
      <Reveal className="mb-10 text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Frequently asked questions
        </h2>
      </Reveal>
      <Reveal delay={0.1}>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger>{f.q}</AccordionTrigger>
              <AccordionContent>{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </section>
  );
}
