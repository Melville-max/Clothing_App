import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { PageIntro } from "@/components/PageIntro";
import { SizeTables } from "@/components/SizeGuide";
import { scrollToY } from "@/lib/scroll";

export function ServicesPage() {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const timer = window.setTimeout(() => {
      const target = document.getElementById(hash.slice(1));
      if (target) scrollToY(target.getBoundingClientRect().top + window.scrollY - 100);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [hash, key]);

  const block = "rounded-panel bg-beige/35 p-6 md:p-12";

  return (
    <>
      <PageIntro title="Client services">
        <p>Delivery, sizing and care, in plain terms.</p>
      </PageIntro>
      <div className="grid gap-(--gutter) px-(--gutter) pb-28">
        <section id="delivery" className={block}>
          <h2 className="type-heading">Delivery and returns</h2>
          <div className="mt-6 grid gap-6 text-lg md:grid-cols-2 md:gap-14">
            <p className="max-w-[52ch]">
              Orders are packed folded in tissue, with coats on a hanger. You will see the delivery
              options and dates for your address at checkout.
            </p>
            <p className="max-w-[52ch]">
              Try things on at home. If something is not right, send it back unworn with its labels
              attached and we will exchange or refund it.
            </p>
          </div>
        </section>
        <section id="sizing" className={block}>
          <h2 className="type-heading mb-8">Sizing</h2>
          <SizeTables />
        </section>
        <section id="care" className={block}>
          <h2 className="type-heading">Garment care</h2>
          <dl className="mt-8 grid gap-8 text-lg md:grid-cols-3">
            {[
              ["Coats and tailoring", "Brush after wear and rest for a day on a shaped hanger. Dry clean once a season at most."],
              ["Knitwear", "Hand wash cool with wool soap, press out the water in a towel and dry flat, away from sun."],
              ["Shirts and dresses", "Wash cool and inside out. Iron while slightly damp, using a cloth over satin."],
            ].map(([term, text]) => (
              <div key={term}>
                <dt className="type-name">{term}</dt>
                <dd className="mt-2 text-slate">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section id="contact" className={block}>
          <h2 className="type-heading">Contact</h2>
          <p className="mt-6 max-w-[52ch] text-lg">
            For help with fit, an order or a repair, write to{" "}
            <a href="mailto:hello@oakory.example" className="inline-block py-1 link-draw is-on">
              hello@oakory.example
            </a>
            .
          </p>
        </section>
      </div>
    </>
  );
}
