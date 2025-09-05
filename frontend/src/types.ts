export interface Clause {
  index: number;
  text: string;
  explanation?: string;
  risks?: string[];
}

export interface ProcessResponse {
  summary: string;
  clauses: Clause[];
  glossary: { term: string; definition: string }[];
  riskFlags: { clauseIndex: number; term: string; description: string; severity: string }[];
  meta: { filename: string; sessionId: string; processingMs: number };
}

export interface QAResponse {
  answer: string;
  sources: { clauseIndex: number; score: number }[];
  disclaimer: string;
}