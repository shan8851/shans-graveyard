import { Fragment, useMemo, useState } from "react";
import { graves, mossFor, type Grave } from "./graves";
import { signpost, stone, turf, unmarked } from "./paint";
import { Pixels, tile } from "./Pixels";
import { GravePage } from "./Register";

const STONE = { w: 52, h: 56 };

// The open grave stays on the walk: nobody's in it yet.
const buried = graves
  .filter((g) => g.shape !== "open")
  .map((grave, i) => ({ grave, paint: stone(grave.shape, mossFor(grave), 300 + i) }));

export function Plots() {
  const [open, setOpen] = useState<Grave | null>(null);
  const ground = useMemo(() => ({ turf: tile(turf, 104, 74), unmarked: tile(unmarked, 120, 34) }), []);

  return (
    <main className="plots" style={{ "--px": "3px" }}>
      <header>
        <a className="button" href="#">
          Back to the gate
        </a>
        <h1>Every grave</h1>
        <p>Here lie the ones I can still name, newest first. The rest are at the bottom.</p>
      </header>

      <ul className="rows" style={{ backgroundImage: ground.turf }}>
        {buried.map(({ grave, paint }, i) => (
          <Fragment key={grave.id}>
            {grave.year !== buried[i - 1]?.grave.year && (
              <li className="signpost">
                <Pixels paint={signpost} w={42} h={48} />
                <h2>{grave.year}</h2>
              </li>
            )}
            <li>
              <button type="button" className="grave" data-shape={grave.shape} onClick={() => setOpen(grave)}>
                <Pixels paint={paint} w={STONE.w} h={STONE.h} />
                <span className="carving">
                  <strong>{grave.name}</strong>
                  <em>{grave.epitaph}</em>
                </span>
              </button>
            </li>
          </Fragment>
        ))}
      </ul>

      <section aria-labelledby="unmarked">
        <h2 id="unmarked">Unmarked</h2>
        <p>The deleted repos. Countless, nameless, and probably for the best.</p>
        <div className="unmarked" aria-hidden="true" style={{ backgroundImage: ground.unmarked }} />
      </section>

      {open && <GravePage grave={open} onClose={() => setOpen(null)} />}
    </main>
  );
}
