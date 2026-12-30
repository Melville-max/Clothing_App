import { useStore } from "@/context/StoreContext";
import { CloseButton, Sheet } from "./Sheet";

const tables = [
  {
    title: "Women",
    head: ["Size", "Bust", "Waist", "Hip"],
    rows: [
      ["XS", "82 cm", "64 cm", "90 cm"],
      ["S", "86 cm", "68 cm", "94 cm"],
      ["M", "91 cm", "73 cm", "99 cm"],
      ["L", "97 cm", "79 cm", "105 cm"],
      ["XL", "103 cm", "85 cm", "111 cm"],
    ],
  },
  {
    title: "Men",
    head: ["Size", "Chest", "Waist", "Hip"],
    rows: [
      ["46", "92 cm", "80 cm", "95 cm"],
      ["48", "96 cm", "84 cm", "99 cm"],
      ["50", "100 cm", "88 cm", "103 cm"],
      ["52", "104 cm", "92 cm", "107 cm"],
      ["54", "108 cm", "96 cm", "111 cm"],
    ],
  },
];

export function SizeTables() {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      {tables.map((t) => (
        <table key={t.title} className="w-full border-separate border-spacing-y-1 text-left text-[0.9375rem]">
          <caption className="pb-3 text-left font-display text-2xl">{t.title}</caption>
          <thead>
            <tr>
              {t.head.map((h) => (
                <th key={h} scope="col" className="px-3 py-1.5 text-sm font-medium text-slate">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.rows.map((r) => (
              <tr key={r[0]} className="tabular-nums">
                {r.map((cell, i) =>
                  i === 0 ? (
                    <th key={cell} scope="row" className="rounded-l-control bg-beige/40 px-3 py-2.5 font-medium">
                      {cell}
                    </th>
                  ) : (
                    <td key={i} className="bg-beige/40 px-3 py-2.5 last:rounded-r-control">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  );
}

export function SizeGuide() {
  const { sizeGuideOpen, setSizeGuideOpen } = useStore();
  const close = () => setSizeGuideOpen(false);
  return (
    <Sheet
      open={sizeGuideOpen}
      onClose={close}
      placement="center"
      label="Size guide"
      className="max-w-[52rem]"
    >
      <div className="overflow-y-auto overscroll-contain p-5 md:p-9">
        <div className="mb-3 flex items-start justify-between gap-6">
          <h2 className="type-heading">Size guide</h2>
          <CloseButton onClick={close} />
        </div>
        <p className="mb-8 max-w-[56ch] text-slate">
          Body measurements, taken close without pulling tight. Between two sizes, take the smaller
          in knitwear and the larger in coats.
        </p>
        <SizeTables />
      </div>
    </Sheet>
  );
}
