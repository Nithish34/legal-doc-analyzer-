import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE || 'http://localhost:4000';
const apiKey = import.meta.env.VITE_API_KEY;

export const api = axios.create({
  baseURL: baseURL + '/api',
  headers: apiKey ? { 'X-API-Key': apiKey } : {}
});

export async function uploadDocument(file: File, sessionId: string) {
  const form = new FormData();
  form.append('file', file);
  form.append('sessionId', sessionId);
  const { data } = await api.post('/process-doc', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 1000 * 300
  });
  return data;
}

export async function askQuestion(sessionId: string, question: string) {
  const { data } = await api.post('/qa', { sessionId, question });
  return data;
}