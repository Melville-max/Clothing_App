import { ButtonLink } from "@/components/Button";
import { PageIntro } from "@/components/PageIntro";
import { ParallaxImage } from "@/components/ParallaxImage";
import { SplitReveal } from "@/components/SplitReveal";
import type { ImageKey } from "@/data/images";
import { cn } from "@/utils/cn";

const chapters: Array<{ title: string; body: string; image: ImageKey }> = [
  {
    title: "Cloth first",
    body: "A design begins on the cutting table with a length of cloth, never a sketch alone. We drape it, wear it and wash it before we decide what it wants to be.",
    image: "atelier-machine",
  },
  {
    title: "Cut for movement",
    body: "Patterns are fitted on people who walk, sit and reach. Sleeves are set so the shoulder stays quiet, and coats are given enough skirt for a full stride.",
    image: "campaign-ridge",
  },
  {
    title: "Finished by hand",
    body: "Buttonholes, hems and linings get the slow work, because that is where a garment gives way first. The inside should be as good to look at as the outside.",
    image: "atelier-needle",
  },
];

export function StoryPage() {
  return (
    <>
      <PageIntro title="Clothes that keep their nerve">
        <p>
          OAKORY makes a small wardrobe of coats, tailoring and knitwear, and keeps making it
          better. The name comes from the oak: slow to grow and very hard to wear out.
        </p>
      </PageIntro>
      <div className="px-(--gutter)">
        <ParallaxImage
          name="campaign-duo"
          sizes="100vw"
          eager
          className="h-[78svh] rounded-panel"
        />
      </div>
      <div className="px-page grid gap-24 py-24 md:gap-40 md:py-40">
        {chapters.map((c, i) => (
          <section key={c.title} className="grid items-center gap-8 md:grid-cols-2 md:gap-[7vw]">
            <ParallaxImage
              name={c.image}
              sizes="(min-width: 768px) 45vw, 92vw"
              className={cn("aspect-[4/5]", i % 2 === 1 && "md:order-2")}
            />
            <div>
              <SplitReveal className="type-title">{c.title}</SplitReveal>
              <p className="mt-6 max-w-[44ch] text-lg text-slate">{c.body}</p>
            </div>
          </section>
        ))}
      </div>
      <div className="px-(--gutter) pb-(--gutter)">
        <div className="px-page flex flex-col items-start gap-8 rounded-panel bg-beige py-20 md:flex-row md:items-end md:justify-between">
          <SplitReveal className="type-title max-w-[14ch]">See it in the cloth</SplitReveal>
          <ButtonLink to="/shop?collection=essential">Shop essentials</ButtonLink>
        </div>
      </div>
    </>
  );
}
