// Stub embedding & retrieval (replace with real model + vector DB)
import crypto from 'crypto';
import { Clause } from '../utils/types.js';

export interface StoredEmbedding {
  clauseIndex: number;
  vector: number[];
  text: string;
}

const sessionStore = new Map<string, StoredEmbedding[]>();

export function ensureSession(sessionId: string) {
  if (!sessionStore.has(sessionId)) sessionStore.set(sessionId, []);
}

export function embedText(text: string): number[] {
  // Non-cryptographic pseudo embedding: hash -> deterministic floats
  const hash = crypto.createHash('sha256').update(text).digest();
  const arr: number[] = [];
  for (let i = 0; i < 64; i += 4) {
    const slice = hash.readUInt32BE(i);
    arr.push((slice % 1000) / 1000);
  }
  return arr;
}

export function storeClauses(sessionId: string, clauses: Clause[]) {
  ensureSession(sessionId);
  const embeddings = clauses.map(c => ({
    clauseIndex: c.index,
    vector: embedText(c.text),
    text: c.text
  }));
  sessionStore.set(sessionId, embeddings);
}

function cosine(a: number[], b: number[]) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-9);
}

export function retrieve(sessionId: string, query: string, k = 5) {
  const store = sessionStore.get(sessionId) || [];
  const qVec = embedText(query);
  const scored = store.map(e => ({
    clauseIndex: e.clauseIndex,
    score: cosine(qVec, e.vector),
    text: e.text
  }));
  return scored.sort((a, b) => b.score - a.score).slice(0, k);
}