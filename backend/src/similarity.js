import crypto from "crypto";

export function fingerprint(text) {
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);

  const grams = [];

  // BIGRAMS (2 mots)
  for (let i = 0; i < words.length - 1; i++) {
    grams.push(`${words[i]} ${words[i + 1]}`);
  }

  return grams.map(g =>
    crypto.createHash("sha256").update(g).digest("hex")
  );
}

export function jaccard(a, b) {
  const A = new Set(a);
  const B = new Set(b);

  const intersection = [...A].filter(x => B.has(x)).length;
  const union = new Set([...A, ...B]).size;

  return union === 0 ? 0 : Math.round((intersection / union) * 100);
}
