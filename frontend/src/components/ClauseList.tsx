import React, { useState, useMemo } from 'react';
import { Clause } from '../types';

interface Props {
  clauses: Clause[];
}

const ClauseList: React.FC<Props> = ({ clauses }) => {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    if (!query) return clauses;
    return clauses.filter(c => c.text.toLowerCase().includes(query.toLowerCase()) ||
      (c.explanation || '').toLowerCase().includes(query.toLowerCase()));
  }, [clauses, query]);

  return (
    <div>
      <h3>Clauses ({filtered.length}/{clauses.length})</h3>
      <input
        placeholder="Filter..."
        value={query}
        onChange={e => setQuery(e.target.value)}
        style={{ marginBottom: '.5rem', width: '100%', padding: '.4rem' }}
      />
      <div style={{ maxHeight: 600, overflowY: 'auto', border: '1px solid #eee', borderRadius: 6, padding: '.5rem' }}>
        {filtered.map(c => (
          <details key={c.index} style={{ marginBottom: '.5rem' }}>
            <summary style={{ cursor: 'pointer' }}>
              Clause {c.index + 1} {c.risks && c.risks.length > 0 && <strong style={{ color: '#c00' }}>⚠</strong>}
            </summary>
            <div style={{ fontSize: '.85rem', whiteSpace: 'pre-wrap', marginTop: '.4rem' }}>{c.text}</div>
            <div style={{ marginTop: '.5rem', background: '#fafafa', padding: '.5rem', borderRadius: 4 }}>
              <strong>Explanation:</strong>
              <div style={{ fontSize: '.85rem', whiteSpace: 'pre-wrap' }}>{c.explanation}</div>
              {c.risks && c.risks.length > 0 && (
                <div style={{ marginTop: '.4rem', color: '#b00', fontSize: '.8rem' }}>
                  Risks: {c.risks.join(', ')}
                </div>
              )}
            </div>
          </details>
        ))}
        {filtered.length === 0 && <div style={{ fontSize: '.85rem' }}>No clauses match.</div>}
      </div>
    </div>
  );
};

export default ClauseList;