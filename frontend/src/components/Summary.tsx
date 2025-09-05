import React from 'react';

interface Props {
  summary: string;
  meta: { filename: string; sessionId: string; processingMs: number };
}

const Summary: React.FC<Props> = ({ summary, meta }) => {
  return (
    <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: 8, marginBottom: '1rem' }}>
      <h2>Plain-Language Summary</h2>
      <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{summary}</div>
      <div style={{ marginTop: '.75rem', fontSize: '.75rem', color: '#666' }}>
        File: {meta.filename} • Session: {meta.sessionId} • Time: {meta.processingMs}ms
      </div>
    </div>
  );
};

export default Summary;