import React, { useRef, useState } from 'react';

interface Props {
  onUpload: (file: File) => void;
  processing: boolean;
}

const UploadPanel: React.FC<Props> = ({ onUpload, processing }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [fileName, setFileName] = useState('');

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
    }
  }

  function submit() {
    const f = inputRef.current?.files?.[0];
    if (f) onUpload(f);
  }

  return (
    <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: 8, marginBottom: '1rem' }}>
      <h3>Upload Document</h3>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.txt"
        onChange={handleFile}
        disabled={processing}
      />
      <div style={{ marginTop: '.5rem' }}>
        <button onClick={submit} disabled={processing || !fileName} style={{ padding: '.5rem 1rem' }}>
          {processing ? 'Processing...' : 'Process'}
        </button>
        {fileName && <span style={{ marginLeft: '1rem', fontSize: '.85rem', color: '#555' }}>{fileName}</span>}
      </div>
    </div>
  );
};

export default UploadPanel;