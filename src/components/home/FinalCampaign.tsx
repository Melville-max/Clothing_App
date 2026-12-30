import { useRef } from "react";
import type { ImageKey } from "@/data/images";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";
import { ButtonLink } from "../Button";
import { Img } from "../Img";

/** Eight frames around an empty centre, which the campaign image fills. */
const TILES: Array<{ name: ImageKey; focus?: [number, number] } | null> = [
  { name: "campaign-ridge" },
  { name: "solent-1", focus: [50, 15] },
  { name: "campaign-duo" },
  { name: "aldwyn-1", focus: [50, 4] },
  null,
  { name: "marlow-1", focus: [50, 38] },
  { name: "campaign-run" },
  { name: "isola-1", focus: [50, 38] },
  { name: "campaign-dune" },
];

/** Pinned finale: the wall of frames parts as the centre photograph takes the screen. */
export function FinalCampaign() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      /** Builds the pinned finale timeline for the given pin length. */
      const build = (end: string) => {
        const split = SplitText.create("[data-finale-title]", {
          type: "lines,words",
          mask: "lines",
          linesClass: "split-line",
        });
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end,
              pin: "[data-finale-stage]",
              scrub: 0.6,
              anticipatePin: 1,
            },
          })
          .fromTo("[data-wall]", { scale: 1 }, { scale: 3.06, duration: 1, ease: "power2.inOut" }, 0)
          .fromTo(
            "[data-finale]",
            { clipPath: "inset(33.65% 33.65% round 74px)" },
            {
              clipPath: "inset(0% 0% round 32px)",
              duration: 1,
              ease: "power2.inOut",
            },
            0,
          )
          .fromTo("[data-finale-shade]", { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.72)
          .from(split.words, { yPercent: 115, duration: 0.3, stagger: 0.05, ease: "power2.out" }, 0.86)
          .fromTo(
            "[data-finale-foot] > *",
            { y: 40, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.25, stagger: 0.06, ease: "power2.out" },
            1.05,
          )
          .to({}, { duration: 0.15 });

        // The wall itself assembles while it scrolls into view.
        gsap.from("[data-tile]", {
          y: (i) => 60 + (i % 3) * 55,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "top top", scrub: true },
        });
        return () => split.revert();
      };

      // Phones: a shorter pin keeps the finale punchy rather than marathon.
      mm.add(`${MOTION_OK} and (min-width: 1024px)`, () => build("+=170%"));
      mm.add(`${MOTION_OK} and (max-width: 1023px)`, () => build("+=115%"));
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="finale" className="pt-10">
      <div data-finale-stage className="on-dark relative h-svh min-h-[34rem] overflow-clip p-(--gutter)">
        <div
          data-wall
          aria-hidden
          className="absolute inset-(--gutter) grid grid-cols-3 grid-rows-3 gap-2 motion-reduce:hidden md:gap-3"
        >
          {TILES.map((tile, i) =>
            tile ? (
              <div key={i} data-tile className="overflow-hidden rounded-card">
                <Img name={tile.name} focus={tile.focus} sizes="32vw" alt="" />
              </div>
            ) : (
              <div key={i} />
            ),
          )}
        </div>

        <div
          data-finale
          className="relative h-full overflow-hidden rounded-panel bg-slate text-ivory will-change-transform"
        >
          <div data-finale-image className="absolute inset-0">
            <Img name="campaign-group" sizes="(min-aspect-ratio: 3/2) 100vw, 150vh" />
          </div>
          <div
            data-finale-shade
            aria-hidden
            className="absolute inset-0 bg-linear-to-t from-navy/92 via-navy/45 to-navy/15"
          />
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-[calc(3rem+var(--safe-bottom))] text-center md:pb-16 lg:left-[44%] lg:items-start lg:text-left">
            <h2 id="finale" data-finale-title className="type-hero max-w-[12ch]">
              And for the walk home
            </h2>
            <div data-finale-foot className="mt-7 flex flex-col items-center gap-7 lg:items-start">
              <p className="max-w-[42ch] text-lg">
                The winter campaign, photographed in the dunes in our longest coats.
              </p>
              <ButtonLink tone="ivory" to="/shop?collection=outerwear-edit">
                Shop the campaign
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
