import React, { useState } from 'react';

interface QAEntry {
  q: string;
  a: string;
  sources: any[];
}

interface Props {
  onAsk: (question: string) => void;
  history: QAEntry[];
}

const QnA: React.FC<Props> = ({ onAsk, history }) => {
  const [question, setQuestion] = useState('');
  const [pending, setPending] = useState(false);

  async function submit() {
    if (!question.trim()) return;
    setPending(true);
    await onAsk(question.trim());
    setQuestion('');
    setPending(false);
  }

  return (
    <div style={{ border: '1px solid #ddd', padding: '.75rem', borderRadius: 8, marginTop: '1rem' }}>
      <h3>Ask About the Document</h3>
      <textarea
        rows={3}
        placeholder="e.g., Can the agreement be terminated early?"
        value={question}
        onChange={e => setQuestion(e.target.value)}
        style={{ width: '100%', padding: '.5rem', resize: 'vertical' }}
      />
      <div style={{ marginTop: '.4rem' }}>
        <button disabled={pending || !question.trim()} onClick={submit} style={{ padding: '.4rem .9rem' }}>
          {pending ? 'Thinking...' : 'Ask'}
        </button>
      </div>
      <div style={{ marginTop: '1rem', maxHeight: 250, overflowY: 'auto' }}>
        {history.slice().reverse().map((h, i) => (
          <div key={i} style={{ marginBottom: '.8rem' }}>
            <div style={{ fontWeight: 600 }}>Q: {h.q}</div>
            <div style={{ fontSize: '.85rem', whiteSpace: 'pre-wrap' }}>A: {h.a}</div>
            {h.sources && h.sources.length > 0 && (
              <div style={{ fontSize: '.65rem', marginTop: '.2rem', color: '#555' }}>
                Sources: {h.sources.map(s => s.clauseIndex + 1).join(', ')}
              </div>
            )}
          </div>
        ))}
        {history.length === 0 && <div style={{ fontSize: '.8rem', color: '#666' }}>No questions yet.</div>}
      </div>
    </div>
  );
};

export default QnA;