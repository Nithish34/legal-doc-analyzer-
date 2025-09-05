import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  aiProvider: process.env.AI_PROVIDER || 'openai',
  openaiKey: process.env.OPENAI_API_KEY || '',
  vertex: {
    project: process.env.VERTEX_PROJECT_ID || '',
    location: process.env.VERTEX_LOCATION || 'us-central1',
    model: process.env.VERTEX_MODEL_NAME || 'gemini-1.5-pro',
    baseUrl: process.env.VERTEX_API_BASE || 'https://vertexai.googleapis.com'
  },
  maxUploadMB: parseInt(process.env.MAX_UPLOAD_MB || '12', 10),
  allowedFileTypes: (process.env.ALLOWED_FILE_TYPES || 'pdf,docx,txt').split(','),
  logLevel: process.env.LOG_LEVEL || 'info',
  apiKey: process.env.AUTH_API_KEY || '',
  summaryMaxChars: parseInt(process.env.SUMMARY_MAX_CHARS || '16000', 10),
  embedModel: process.env.EMBED_MODEL || 'openai-text-embedding-3-small'
};