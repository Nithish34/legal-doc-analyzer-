import { Clause } from '../utils/types.js';

export function cleanText(raw: string): string {
  return raw.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').trim();
}

export function segmentClauses(raw: string): Clause[] {
  const segments = raw
    .split(/\n{2,}/)
    .map(s => s.trim())
    .filter(s => s.length > 25);

  const clauses: Clause[] = [];
  segments.forEach((seg, i) => {
    clauses.push({ index: i, text: seg });
  });
  return clauses;
}

export function truncateForSummary(chunks: string[], maxChars: number): string {
  let acc = '';
  for (const c of chunks) {
    if (acc.length + c.length + 8 > maxChars) break;
    acc += c + '\n\n';
  }
  return acc;
}

export function chunkText(raw: string, size = 2800): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < raw.length; i += size) {
    chunks.push(raw.slice(i, i + size));
  }
  return chunks;
}