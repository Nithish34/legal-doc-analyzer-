import express from 'express';
import cors from 'cors';
import 'express-async-errors';
import { config } from './config.js';
import { apiKeyAuth } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import { processDocRouter } from './routes/processDoc.js';
import { qaRouter } from './routes/qa.js';
import { log } from './utils/logger.js';

const app = express();

app.use(cors({ origin: true }));
app.use(express.json({ limit: '2mb' }));
app.use(apiKeyAuth);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api', processDocRouter);
app.use('/api', qaRouter);

app.use(errorHandler);

app.listen(config.port, () => {
  log.info(`Backend listening on :${config.port}`);
});