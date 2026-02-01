
import express from 'express';
import cors from 'cors';
import { initDB } from './database.js';
import authRoutes from './routes/auth.js';
import aiRoutes from './routes/ai.js';
import userRoutes from './routes/user.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

async function startServer() {
  const db = await initDB();

  app.use('/api/auth', authRoutes(db));
  app.use('/api/ai', aiRoutes(db));
  app.use('/api/user', userRoutes(db));

  app.listen(PORT, () => {
    console.log(`Graskills Backend running on http://localhost:${PORT}`);
  });
}

startServer();
