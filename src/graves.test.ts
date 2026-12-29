import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { chapel, graves, WORLD_WIDTH } from "./graves";

describe("the cemetery", () => {
  it("gives every grave its own plot, with no overlaps", () => {
    const plots = [...graves.flatMap((g) => g.plot ?? []), chapel].map(({ x, width }) => ({ start: x, end: x + width }));
    plots.slice(1).forEach((plot, i) => {
      expect(plot.start).toBeGreaterThan(plots[i]?.end ?? 0);
    });
    expect(plots.at(-1)?.end).toBeLessThan(WORLD_WIDTH);
    expect(new Set(graves.map((g) => g.id)).size).toBe(graves.length);
  });

  it("is laid out newest first", () => {
    const years = graves.map((g) => g.year);
    expect(years).toEqual([...years].sort((a, b) => b - a));
  });

  it("only links out over https", () => {
    const links = [...graves.flatMap((g) => g.links), ...chapel.survivors];
    links.forEach(({ href }) => expect(new URL(href).protocol).toBe("https:"));
  });

  it("has every picture it hangs on the wall", () => {
    graves.flatMap((g) => g.gallery ?? []).forEach(({ src }) => expect(existsSync(`public${src}`)).toBe(true));
  });
});
