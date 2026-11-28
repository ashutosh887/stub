import { RACE, dollars, inWords } from "@/lib/race";

export function RaceStatement() {
  const { before, after } = RACE;
  const rows = before.points.map((point, i) => ({ before: point, after: after.points[i] }));
  const writers = inWords(RACE.writers);
  return (
    <figure className="min-w-0">
      <div className="overflow-hidden rounded-lg border border-line bg-ink shadow-sm">
        <div className="flex items-baseline justify-between gap-4 border-b border-line px-5 py-3.5">
          <span className="font-semibold text-fg">
            {writers[0].toUpperCase() + writers.slice(1)} writers, one {dollars(RACE.startUsd)}{" "}
            budget
          </span>
          <span className="text-xs text-fg-mute">Aurora DSQL</span>
        </div>
        <table className="w-full text-left text-sm [font-variant-numeric:tabular-nums]">
          <thead>
            <tr className="border-b border-line bg-surface text-xs text-fg-mute">
              <th scope="col" className="px-5 py-2 font-medium">
                Write
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                No CHECK
              </th>
              <th scope="col" className="px-5 py-2 text-right font-medium">
                With CHECK
              </th>
            </tr>
          </thead>
          <tbody className="font-mono text-[13px]">
            {rows.map(({ before: b, after: a }) => {
              const refused = a.write > 0 && a.committedRuns === 0;
              return (
                <tr key={b.write} className="border-b border-line last:border-b-0">
                  <td className="px-5 py-[7px] text-fg-mute">
                    {b.write === 0 ? "Start" : `${b.write}`}
                  </td>
                  <td className={`px-3 py-[7px] text-right ${b.usd < 0 ? "text-deny" : "text-fg"}`}>
                    {dollars(b.usd)}
                  </td>
                  <td className="px-5 py-[7px] text-right">
                    {refused ? (
                      <span className="text-deny">
                        refused {a.codes.join(" ")}
                        <span className="ml-3 text-fg">{dollars(a.usd)}</span>
                      </span>
                    ) : (
                      <span className="text-fg">{dollars(a.usd)}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <figcaption className="mt-3 text-[13px] leading-relaxed text-fg-mute">
        Each writer spends {dollars(RACE.amountUsd)} with a raw UPDATE that skips the app&apos;s
        check. All {before.runs} runs without the CHECK ended at {dollars(before.finals[0])}, and
        all {after.runs} with it at {dollars(after.finals[0])}.
      </figcaption>
    </figure>
  );
}
