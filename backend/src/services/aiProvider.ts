import axios from 'axios';
import { config } from '../config.js';
import { log } from '../utils/logger.js';

interface GenerateOptions {
  prompt: string;
  temperature?: number;
  modelType?: 'summary' | 'explain';
}

export async function generateText(opts: GenerateOptions): Promise<string> {
  if (config.aiProvider === 'openai') {
    return openAIGenerate(opts.prompt, opts.temperature ?? 0.2);
  }
  if (config.aiProvider === 'vertex') {
    return vertexGenerate(opts.prompt, opts.temperature ?? 0.2);
  }
  log.warn('Unknown AI provider; returning stub text.');
  return '(AI provider not configured)';
}

async function openAIGenerate(prompt: string, temperature: number) {
  if (!config.openaiKey) return '(Missing OPENAI_API_KEY)';
  const resp = await axios.post('https://api.openai.com/v1/chat/completions',
    {
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You simplify legal documents for laypeople. Avoid legal advice; provide plain language.' },
        { role: 'user', content: prompt }
      ],
      temperature
    },
    {
      headers: {
        Authorization: `Bearer ${config.openaiKey}`,
        'Content-Type': 'application/json'
      }
    });
  return resp.data.choices?.[0]?.message?.content || '(No content)';
}

async function vertexGenerate(prompt: string, temperature: number) {
  const token = process.env.VERTEX_ACCESS_TOKEN || ''; // Or fetch via metadata server
  if (!token) return '(Missing Vertex access token)';
  const url = `${config.vertex.baseUrl}/v1/projects/${config.vertex.project}/locations/${config.vertex.location}/publishers/google/models/${config.vertex.model}:generateContent`;
  const resp = await axios.post(url, {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature }
  }, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  const parts = resp.data.candidates?.[0]?.content?.parts || [];
  return parts.map((p: any) => p.text || '').join('\n');
}

export async function summarize(documentText: string) {
  const prompt = `Summarize the following legal document for a non-lawyer.
Sections:
1. Overview
2. Your Obligations
3. Other Party's Obligations
4. Key Dates / Deadlines
5. Fees / Penalties / Financial Points
6. Potential Risks / Unusual Terms
7. Action Items
Plain language, neutral tone. Document:
"""
${documentText}
"""`;
  return generateText({ prompt, temperature: 0.25, modelType: 'summary' });
}

export async function explainClause(clauseText: string) {
  const prompt = `Explain this legal clause simply (10th-grade reading level).
Provide:
- Plain Explanation
- Practical Impact
- Risk Level (Low/Medium/High)
- (Optional) Negotiation Suggestion
Clause:
"""
${clauseText}
"""`;
  return generateText({ prompt, temperature: 0.2, modelType: 'explain' });
}