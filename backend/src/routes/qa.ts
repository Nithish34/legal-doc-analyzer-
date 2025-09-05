import { Router } from 'express';
import { retrieve } from '../services/embedding.js';
import { generateText } from '../services/aiProvider.js';

export const qaRouter = Router();

qaRouter.post('/qa', async (req, res, next) => {
  try {
    const { sessionId, question } = req.body || {};
    if (!sessionId || !question) {
      return res.status(400).json({ error: 'sessionId and question required' });
    }

    const top = retrieve(sessionId, question, 5);
    if (top.length === 0) {
      return res.json({
        answer: 'I cannot find relevant information in the provided document.',
        sources: [],
        disclaimer: 'Informational only; not legal advice.'
      });
    }

    const contextStr = top
      .map(c => `[Clause ${c.clauseIndex}] ${c.text.replace(/\s+/g, ' ').slice(0, 800)}`)
      .join('\n');

    const prompt = `You are a legal document simplification assistant.
Answer ONLY using the provided clauses. If not present, say you cannot find it.
Plain language. Avoid definitive legal advice.

Question: ${question}

Clauses:
${contextStr}

Answer:`;

    const rawAnswer = await generateText({ prompt, temperature: 0.1 });
    res.json({
      answer: rawAnswer.trim(),
      sources: top.map(t => ({ clauseIndex: t.clauseIndex, score: Number(t.score.toFixed(3)) })),
      disclaimer: 'Informational only; not legal advice.'
    });
  } catch (e) {
    next(e);
  }
});