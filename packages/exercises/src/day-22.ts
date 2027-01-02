import { hash, seeded } from './data';

export interface Snowflake {
  /** One arm, pointing up from the origin, as an SVG path. Draw it once for each of `rotations`. */
  arm: string;
  /** In degrees. */
  rotations: number[];
  hue: number;
}

/** The flake fits a `viewBox` of -100 -100 200 200. The same name always gives the same one. */
export function snowflake(name: string): Snowflake {
  const person = name.trim().toLowerCase();
  const random = seeded(hash(person));
  const branches = 3 + Math.min(person.length, 12) / 3 + random() * 2;
  const parts = ['M0 0V-90'];
  for (let i = 1; i <= branches; i++) {
    const from = Math.round(12 + (i / (branches + 1)) * 72);
    const length = Math.round((8 + random() * 24) * (1 - from / 130));
    const rise = Math.round(length * (0.4 + random() * 0.6));
    parts.push(`M${-length} ${-from - rise}L0 ${-from}L${length} ${-from - rise}`);
  }
  return {
    arm: parts.join(''),
    rotations: [0, 60, 120, 180, 240, 300],
    hue: 180 + Math.round(random() * 60),
  };
}

export const snowflakeFileName = (name: string) =>
  `snowflake-${
    name
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-') || 'unnamed'
  }.svg`;

/** Saves an SVG element from the page as a file. */
export function downloadSvg(svg: SVGSVGElement, fileName: string) {
  const text = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
