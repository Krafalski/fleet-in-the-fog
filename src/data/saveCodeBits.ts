// The bit-level writer and reader behind the save code (data/saveCode.ts), and the letters it's written in.
// Small numbers take few bits: `count` uses Elias gamma coding, where n takes 2·log2(n+1)+1 bits, so 0 is one bit,
// 1 and 2 are three, 3 to 6 are five. Most of a save is small numbers (a day later, 4 guesses, no hints).

export class BitWriter {
  private bytes: number[] = [];
  private bit = 0; // bits used in the last byte

  // `width` bits of `value`, highest first.
  bits(value: number, width: number): this {
    for (let i = width - 1; i >= 0; i--) this.push((value >> i) & 1);
    return this;
  }
  flag(on: boolean): this { return this.bits(on ? 1 : 0, 1); }
  // A whole number from 0 up (Elias gamma of n + 1).
  count(n: number): this {
    if (!Number.isInteger(n) || n < 0) throw new Error(`can't write ${n}`);
    const v = n + 1;
    const width = 32 - Math.clz32(v);
    return this.bits(0, width - 1).bits(v, width);
  }
  // Any whole number: 0, -1, 1, -2, 2… become 0, 1, 2, 3, 4… (zigzag), then counted.
  signed(n: number): this { return this.count(n < 0 ? -2 * n - 1 : 2 * n); }
  finish(): Uint8Array { return Uint8Array.from(this.bytes); }

  private push(b: number) {
    if (this.bit === 0) this.bytes.push(0);
    if (b) this.bytes[this.bytes.length - 1] |= 0x80 >> this.bit;
    this.bit = (this.bit + 1) % 8;
  }
}

export class BitReader {
  private at = 0; // bits read
  private readonly bytes: Uint8Array;

  constructor(bytes: Uint8Array) {
    this.bytes = bytes;
  }

  bits(width: number): number {
    let v = 0;
    for (let i = 0; i < width; i++) v = (v << 1) | this.pull();
    return v;
  }
  flag(): boolean { return this.bits(1) === 1; }
  count(): number {
    let zeros = 0;
    while (this.pull() === 0) if (++zeros > 30) throw new Error('number too long');
    return ((1 << zeros) | this.bits(zeros)) - 1;
  }
  signed(): number { const z = this.count(); return z % 2 ? -(z + 1) / 2 : z / 2; }

  private pull(): number {
    const byte = this.bytes[this.at >> 3];
    if (byte === undefined) throw new Error('the code ends too soon');
    const b = (byte >> (7 - (this.at & 7))) & 1;
    this.at++;
    return b;
  }
}

// Bytes as letters, digits, - and _ (URL-safe base64, no padding): nothing that needs escaping when pasted.
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export function toLetters(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    const chars = i + 2 < bytes.length ? 4 : i + 1 < bytes.length ? 3 : 2;
    for (let c = 0; c < chars; c++) out += LETTERS[(n >> (18 - 6 * c)) & 63];
  }
  return out;
}

export function fromLetters(text: string): Uint8Array {
  const out: number[] = [];
  let acc = 0, held = 0;
  for (const ch of text) {
    const v = LETTERS.indexOf(ch);
    if (v < 0) throw new Error(`"${ch}" isn't part of a save code`);
    acc = (acc << 6) | v;
    held += 6;
    if (held >= 8) { held -= 8; out.push((acc >> held) & 0xff); acc &= (1 << held) - 1; }
  }
  return Uint8Array.from(out);
}
