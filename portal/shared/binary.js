// Binary helpers used by visuals, the X-ray viewer and the Bits & Bytes lab.
export function intBits(value, width) {
  const n = typeof value === "bigint" ? value : BigInt(Math.trunc(Number(value)) || 0);
  return BigInt.asUintN(width, n).toString(2).padStart(width, "0");
}

export function bitsToSigned(bits) {
  return BigInt.asIntN(bits.length, BigInt("0b" + bits));
}

export function wrapInt(value, width) {
  return BigInt.asIntN(width, BigInt(value));
}

export function floatParts(value, width = 32) {
  const buf = new DataView(new ArrayBuffer(8));
  let bits;
  if (width === 32) {
    buf.setFloat32(0, value);
    bits = buf.getUint32(0).toString(2).padStart(32, "0");
  } else {
    buf.setFloat64(0, value);
    bits = (BigInt(buf.getUint32(0)) * 4294967296n + BigInt(buf.getUint32(4))).toString(2).padStart(64, "0");
  }
  const eLen = width === 32 ? 8 : 11;
  const bias = width === 32 ? 127 : 1023;
  const sign = bits[0];
  const exp = bits.slice(1, 1 + eLen);
  const mant = bits.slice(1 + eLen);
  const stored = width === 32 ? buf.getFloat32(0) : value;
  return { bits, sign, exp, mant, bias, expVal: parseInt(exp, 2) - bias, stored };
}

// Exact decimal expansion of a double, e.g. 0.1 -> 0.1000000000000000055511151231257827...
export function exactDecimal(x, digits = 40) {
  if (!isFinite(x)) return String(x);
  const buf = new DataView(new ArrayBuffer(8));
  buf.setFloat64(0, x);
  const hi = buf.getUint32(0);
  const lo = buf.getUint32(4);
  const sign = hi >>> 31 ? "-" : "";
  const e = (hi >>> 20) & 0x7ff;
  let m = (BigInt(hi & 0xfffff) << 32n) | BigInt(lo);
  let exp;
  if (e === 0) exp = -1074;
  else { m |= 1n << 52n; exp = e - 1075; }
  let num = m;
  let den = 1n;
  if (exp >= 0) num <<= BigInt(exp);
  else den <<= BigInt(-exp);
  const ip = num / den;
  let rem = num % den;
  let frac = "";
  for (let i = 0; i < digits && rem; i++) {
    rem *= 10n;
    frac += (rem / den).toString();
    rem %= den;
  }
  return sign + ip.toString() + (frac ? "." + frac : "") + (rem ? "..." : "");
}

export function hexOf(bits) {
  return BigInt("0b" + bits).toString(16).toUpperCase().padStart(Math.ceil(bits.length / 4), "0");
}

export function utf8Bytes(ch) {
  return Array.from(new TextEncoder().encode(ch));
}
