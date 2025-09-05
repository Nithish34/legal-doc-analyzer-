import React, { useState } from 'react';
import { uploadDocument, askQuestion } from './api/client';
import { Clause, ProcessResponse, QAResponse } from './types';
import UploadPanel from './components/UploadPanel';
import Summary from './components/Summary';
import ClauseList from './components/ClauseList';
import RiskGlossaryPanel from './components/RiskGlossaryPanel';
import QnA from './components/QnA';

const App: React.FC = () => {
  const [sessionId] = useState(() => crypto.randomUUID());
  const [processing, setProcessing] = useState(false);
  const [data, setData] = useState<ProcessResponse | null>(null);
  const [qaHistory, setQaHistory] = useState<{ q: string; a: string; sources: any[] }[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload(file: File) {
    setError(null);
    setProcessing(true);
    try {
      const res: ProcessResponse = await uploadDocument(file, sessionId);
      setData(res);
    } catch (e: any) {
      setError(e?.response?.data?.error || e.message);
    } finally {
      setProcessing(false);
    }
  }

  async function onAsk(question: string) {
    if (!data) return;
    try {
      const resp: QAResponse = await askQuestion(sessionId, question);
      setQaHistory(h => [...h, { q: question, a: resp.answer, sources: resp.sources }]);
    } catch (e: any) {
      setQaHistory(h => [...h, { q: question, a: 'Error retrieving answer', sources: [] }]);
    }
  }

  return (
    <div style={{ fontFamily: 'Inter, sans-serif', padding: '1rem', maxWidth: 1400, margin: '0 auto' }}>
      <header style={{ marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>LegalEaseAI</h1>
        <p style={{ color: '#666' }}>Plain-language insights. Not legal advice.</p>
      </header>

      <UploadPanel onUpload={handleUpload} processing={processing} />
      {error && <div style={{ color: 'red', margin: '1rem 0' }}>Error: {error}</div>}

      {data && (
        <>
          <Summary summary={data.summary} meta={data.meta} />
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
            <div style={{ flex: 2 }}>
              <ClauseList clauses={data.clauses} />
            </div>
            <div style={{ flex: 1 }}>
              <RiskGlossaryPanel risks={data.riskFlags} glossary={data.glossary} />
              <QnA onAsk={onAsk} history={qaHistory} />
            </div>
          </div>
        </>
      )}

      {!data && !processing && (
        <div style={{ marginTop: '2rem', color: '#444' }}>
          <em>Upload a document to begin.</em>
        </div>
      )}

      <footer style={{ marginTop: '3rem', fontSize: '0.8rem', color: '#777' }}>
        Informational use only. Outputs may be inaccurate. © {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default App;