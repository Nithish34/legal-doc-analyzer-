import { Clause } from '../utils/types.js';

const patterns = [
  { term: 'Indemnity', regex: /indemnif/i, severity: 'High' },
  { term: 'Arbitration', regex: /arbitration/i, severity: 'Medium' },
  { term: 'Termination', regex: /terminat/i, severity: 'Medium' },
  { term: 'Automatic Renewal', regex: /automatic renewal|auto.?renew/i, severity: 'Medium' },
  { term: 'Late Fee', regex: /late fee|late payment/i, severity: 'Low' },
  { term: 'Liability Limitation', regex: /limitation of liability|liability/i, severity: 'High' }
];

export function detectRisks(clauses: Clause[]) {
  const flags: { clauseIndex: number; term: string; description: string; severity: string }[] = [];
  clauses.forEach(c => {
    patterns.forEach(p => {
      if (p.regex.test(c.text)) {
        flags.push({
          clauseIndex: c.index,
            term: p.term,
            description: c.text.slice(0, 180) + (c.text.length > 180 ? '...' : ''),
            severity: p.severity
        });
      }
    });
  });
  return flags;
}

export function glossaryFromClauses(clauses: Clause[]) {
  const termsSet = new Set<string>();
  const glossary: { term: string; definition: string }[] = [];
  const candidateRegex = /\b(indemnify|arbitration|jurisdiction|confidentiality|warranty|liability|assign|severability)\b/gi;
  clauses.forEach(c => {
    const matches = c.text.match(candidateRegex);
    matches?.forEach(m => {
      const key = m.toLowerCase();
      if (!termsSet.has(key)) {
        termsSet.add(key);
        glossary.push({
          term: capitalize(m),
          definition: `Definition placeholder for "${m}".`
        });
      }
    });
  });
  return glossary.slice(0, 25);
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}