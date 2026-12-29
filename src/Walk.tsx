import { useEffect, useMemo, useRef, useState } from "react";
import { chapel, graves, mossFor, WORLD_WIDTH, type Grave } from "./graves";
import { chapelArt, fence, gate, ground, hills, ink, moon, stars, stone, tree, walker } from "./paint";
import { Pixels, tile } from "./Pixels";
import { GravePage, Register } from "./Register";

const TILE = 480;
const FAR_HEIGHT = 80;
const NEAR_HEIGHT = 60;

function artPixel() {
  return Math.max(2, Math.min(5, Math.floor(window.innerHeight / 185)));
}

const steps = [walker(0), walker(1)] as const;
const oldTree = tree(12);
const youngTree = tree(31);
const walkable = graves.flatMap((g, i) => (g.plot ? [{ grave: g, plot: g.plot, paint: stone(g.shape, mossFor(g), 100 + i) }] : []));

export function Walk() {
  const [px, setPx] = useState(artPixel);
  const [open, setOpen] = useState<Grave | "chapel" | null>(null);
  const path = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);

  const layers = useMemo(
    () => ({
      stars: tile(stars, 320, 130),
      far: tile(hills(ink.far, 3, 70, 3), TILE, FAR_HEIGHT),
      near: tile(hills(ink.near, 5, 44, 4), TILE, NEAR_HEIGHT),
      fence: tile(fence, 64, 30),
    }),
    [],
  );

  useEffect(() => {
    const onResize = () => setPx(artPixel());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const el = path.current;
    const stage = scene.current;
    if (!el || !stage) return;
    let last = el.scrollLeft;
    let frame = 0;

    // Written straight to CSS variables: re-rendering React on every scroll tick would be daft.
    const place = () => {
      frame = 0;
      const at = el.scrollLeft;
      const end = el.scrollWidth - el.clientWidth;
      stage.style.setProperty("--walked", `${at}px`);
      stage.style.setProperty("--progress", String(end > 0 ? at / end : 0));
      if (Math.abs(at - last) > 1) stage.dataset.facing = at < last ? "left" : "right";
      stage.dataset.step = String(Math.floor(at / (px * 9)) % 2);
      last = at;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      event.preventDefault();
      el.scrollLeft += event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaY * 32 : event.deltaY;
    };
    // On a phone, people swipe up to move forward. Let that walk too, with a bit of glide.
    let finger: { x: number; y: number } | null = null;
    let speed = 0;
    let glide = 0;
    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      cancelAnimationFrame(glide);
      speed = 0;
      finger = touch ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch || !finger) return;
      const dx = finger.x - touch.clientX;
      const dy = finger.y - touch.clientY;
      finger = { x: touch.clientX, y: touch.clientY };
      if (Math.abs(dy) <= Math.abs(dx)) return;
      speed = dy * 1.6;
      el.scrollLeft += speed;
    };
    const onTouchEnd = () => {
      finger = null;
      const coast = () => {
        speed *= 0.94;
        el.scrollLeft += speed;
        if (Math.abs(speed) > 1) glide = requestAnimationFrame(coast);
      };
      if (Math.abs(speed) > 1) coast();
    };
    place();
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: true });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(glide);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", onWheel);
    };
  }, [px]);

  const walk = (direction: 1 | -1) => {
    const el = path.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * Math.min(el.clientWidth * 0.7, px * 130), behavior: calm ? "auto" : "smooth" });
  };

  return (
    <div className="scene" ref={scene} style={{ "--px": `${px}px` }}>
      <div className="layer stars" style={{ backgroundImage: layers.stars }} />
      <Pixels paint={moon} w={56} h={56} className="moon" />
      <div className="layer far" style={{ backgroundImage: layers.far }} />
      <div className="layer near" style={{ backgroundImage: layers.near }} />
      <div className="layer fence" style={{ backgroundImage: layers.fence }} />

      <main className="path" ref={path} tabIndex={0} aria-label="The cemetery. Scroll sideways to walk.">
        <div className="world" style={{ width: `calc(var(--px) * ${WORLD_WIDTH})` }}>
          <Pixels paint={ground} w={WORLD_WIDTH} h={52} className="ground" />

          <header className="welcome">
            <h1>Shan's Graveyard</h1>
            <p>I build things all the time. I tell nobody. Here they lie.</p>
            <button type="button" className="enter" onClick={() => walk(1)}>
              Go in
            </button>
          </header>

          <div className="plot" style={{ left: `calc(var(--px) * 176)` }}>
            <Pixels paint={gate} w={110} h={96} />
            <p className="gate-sign">
              Repos built: countless
              <br />
              People told: 3.5
            </p>
          </div>

          <Pixels paint={youngTree} w={90} h={90} className="tree" style={{ left: "calc(var(--px) * 694)" }} />
          <Pixels paint={oldTree} w={130} h={120} className="tree" style={{ left: "calc(var(--px) * 1159)" }} />

          {walkable.map(({ grave: g, plot, paint }) => (
            <button
              key={g.id}
              type="button"
              className="plot grave"
              data-shape={g.shape}
              style={{ left: `calc(var(--px) * ${plot.x})`, width: `calc(var(--px) * ${plot.width})` }}
              onClick={() => setOpen(g)}
            >
              <Pixels paint={paint} w={plot.width} h={plot.height} />
              {g.gallery?.slice(0, 3).map((ghost) => (
                <img key={ghost.src} className="ghost" src={ghost.src} alt="" />
              ))}
              <span className="carving">
                <strong>{g.name}</strong>
                <span>{g.dates}</span>
                <em>{g.epitaph}</em>
              </span>
            </button>
          ))}

          <button
            type="button"
            className="plot grave chapel"
            style={{ left: `calc(var(--px) * ${chapel.x})` }}
            onClick={() => setOpen("chapel")}
          >
            <Pixels paint={chapelArt} w={chapel.width} h={chapel.height} />
            <span className="chapel-sign">{chapel.name}</span>
          </button>
        </div>
      </main>

      <div className="walker" aria-hidden="true">
        <div className="glow" />
        <Pixels paint={steps[0]} w={27} h={30} />
        <Pixels paint={steps[1]} w={27} h={30} />
      </div>

      <nav className="controls" aria-label="Walk">
        <a href="#plots">Every grave</a>
        <button type="button" onClick={() => walk(-1)}>
          <span aria-hidden="true">◀ </span>Back
        </button>
        <button type="button" onClick={() => walk(1)}>
          Walk on<span aria-hidden="true"> ▶</span>
        </button>
      </nav>

      {open === "chapel" && (
        <Register title={chapel.name} onClose={() => setOpen(null)}>
          <p>{chapel.intro}</p>
          <ul className="survivors">
            {chapel.survivors.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noreferrer">
                  {s.label}
                </a>
                <span>{s.note}</span>
              </li>
            ))}
          </ul>
        </Register>
      )}

      {open && open !== "chapel" && <GravePage grave={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
