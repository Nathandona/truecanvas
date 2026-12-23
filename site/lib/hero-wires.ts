interface Wire {
  id: string;
  d: string;
  /** Length in px */
  length: number;
  /** Small circles where the wire plugs in. The last one is where it arrives. */
  ports: [number, number][];
  /** When the change enters this wire, and how long it takes to cross it, in ms */
  start: number;
  duration: number;
}

const SPEED = 1.35; // px per ms
/** The new value is mostly typed (see typed.tsx) before the change sets off */
const LEAD = 240;
const wire = (id: string, d: string, length: number, ports: [number, number][], start = 0): Wire => ({ id, d, length, ports, start: start + LEAD, duration: Math.max(180, Math.round(length / SPEED)) });

const phone = wire("phone", "M600 588H392Q376 588 376 604V786Q376 802 360 802H338", 450, [[338, 802]]);
const french = wire("french", "M600 530H1048Q1064 530 1064 514V444Q1064 428 1080 428H1102", 585, [[1102, 428]]);

/** From the value in the code to the button of every version. Coordinates are those of the hero stage. */
export const WIRES: Wire[] = [
  wire("laptop", "M600 530H392Q376 530 376 514V246Q376 230 360 230H162", 710, [[162, 230]]),
  phone,
  wire("dark", "M168 802H102", 66, [[168, 802], [102, 802]], phone.duration),
  wire("closer", "M600 588H392Q376 588 376 604V834Q376 850 392 850H416", 490, [[416, 850]]),
  french,
  wire("tablet", "M1272 428H1340", 68, [[1272, 428], [1340, 428]], french.duration),
  wire("photo", "M600 588H1048Q1064 588 1064 604V774Q1064 790 1080 790H1108", 690, [[1108, 790]]),
  wire("split", "M600 588H1048Q1064 588 1064 604V834Q1064 850 1048 850H983", 790, [[983, 850]]),
];

/** When the change reaches a version, in ms after it was made. */
export function arrival(id: string) {
  const found = WIRES.find((w) => w.id === id);
  return found ? found.start + found.duration * 0.86 : 0;
}
