import { Router } from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { config } from '../config.js';
import { log } from '../utils/logger.js';
import { cleanText, chunkText, truncateForSummary, segmentClauses } from '../services/textProcessing.js';
import { summarize, explainClause } from '../services/aiProvider.js';
import { detectRisks, glossaryFromClauses } from '../services/riskDetection.js';
import { storeClauses } from '../services/embedding.js';

const upload = multer({ storage: multer.memoryStorage() });

export const processDocRouter = Router();

processDocRouter.post('/process-doc', upload.single('file'), async (req, res, next) => {
  const start = Date.now();
  try {
    const sessionId = (req.body.sessionId || '').trim() || 'sess-' + Date.now();
    if (!req.file) return res.status(400).json({ error: 'Missing file' });

    const ext = (req.file.originalname.split('.').pop() || '').toLowerCase();
    if (!config.allowedFileTypes.includes(ext)) {
      return res.status(400).json({ error: 'File type not allowed' });
    }

    const sizeMB = req.file.size / (1024 * 1024);
    if (sizeMB > config.maxUploadMB) {
      return res.status(413).json({ error: 'File too large' });
    }

    let text = '';
    if (ext === 'pdf') {
      const data = await pdfParse(req.file.buffer);
      text = data.text;
    } else if (ext === 'docx') {
      const result = await mammoth.extractRawText({ buffer: req.file.buffer });
      text = result.value;
    } else {
      text = req.file.buffer.toString('utf8');
    }

    text = cleanText(text);
    if (!text || text.length < 30) return res.status(400).json({ error: 'Document too short or unreadable' });

    const chunks = chunkText(text);
    const summaryInput = truncateForSummary(chunks, config.summaryMaxChars);
    const summary = await summarize(summaryInput);

    const clauses = segmentClauses(text).slice(0, 150); // limit
    for (const c of clauses) {
      // Sequential; optimize by batching or concurrency limit
      c.explanation = await explainClause(c.text);
    }

    const riskFlags = detectRisks(clauses);
    // attach risk tags to each clause
    riskFlags.forEach(r => {
      const clause = clauses.find(c => c.index === r.clauseIndex);
      if (clause) {
        clause.risks = clause.risks || [];
        clause.risks.push(r.term);
      }
    });

    const glossary = glossaryFromClauses(clauses);

    // Embeddings store (stub)
    storeClauses(sessionId, clauses);

    const processingMs = Date.now() - start;

    res.json({
      summary,
      clauses,
      glossary,
      riskFlags,
      meta: {
        filename: req.file.originalname,
        sessionId,
        processingMs
      }
    });
  } catch (e) {
    next(e);
  }
});