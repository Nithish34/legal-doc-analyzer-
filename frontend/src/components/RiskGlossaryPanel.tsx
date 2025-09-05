import React from 'react';

interface Props {
  risks: { clauseIndex: number; term: string; description: string; severity: string }[];
  glossary: { term: string; definition: string }[];
}

const RiskGlossaryPanel: React.FC<Props> = ({ risks, glossary }) => {
  return (
    <div style={{ border: '1px solid #ddd', padding: '.75rem', borderRadius: 8, marginBottom: '1rem' }}>
      <h3>Risks</h3>
      {risks.length === 0 && <div style={{ fontSize: '.8rem', color: '#666' }}>No risks flagged.</div>}
      {risks.slice(0, 30).map(r => (
        <div key={`${r.clauseIndex}-${r.term}`} style={{ marginBottom: '.4rem' }}>
          <strong>{r.term}</strong> (Clause {r.clauseIndex + 1}, {r.severity})
          <div style={{ fontSize: '.7rem', color: '#555' }}>{r.description}</div>
        </div>
      ))}

      <h3 style={{ marginTop: '1rem' }}>Glossary</h3>
      {glossary.length === 0 && <div style={{ fontSize: '.8rem', color: '#666' }}>No terms extracted.</div>}
      {glossary.map(g => (
        <div key={g.term} style={{ marginBottom: '.3rem' }}>
          <strong>{g.term}: </strong>
          <span style={{ fontSize: '.75rem' }}>{g.definition}</span>
        </div>
      ))}
    </div>
  );
};

export default RiskGlossaryPanel;