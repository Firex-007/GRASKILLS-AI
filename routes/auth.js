
import express from 'express';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = 'graskills-secret-key';

// Helper to generate simple IDs without external dependencies
const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

export default function(db) {
  router.post('/signup', async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    try {
      const id = generateId();
      await db.run('INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)', [id, name, email, password]);
      await db.run('INSERT INTO user_stats (user_id, total_hours, current_streak, last_active_date) VALUES (?, 0, 0, NULL)', [id]);
      
      const token = jwt.sign({ id, name, email }, JWT_SECRET);
      res.json({ token, user: { id, name, email } });
    } catch (e) {
      console.error("Signup DB Error:", e);
      if (e.message && e.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'Email already exists.' });
      }
      res.status(500).json({ error: 'Database error occurred.' });
    }
  });

  router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) return res.status(400).json({ error: 'Email/Password required.' });

    try {
      const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Invalid credentials.' });
      }

      const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET);
      res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
    } catch (e) {
      console.error("Login DB Error:", e);
      res.status(500).json({ error: 'Login failed.' });
    }
  });

  router.post('/google-mock', async (req, res) => {
    const { email, name } = req.body;
    if (!email) return res.status(400).json({error: "Email required"});

    try {
        let user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
        if (!user) {
            const id = generateId();
            await db.run('INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)', [id, name, email, 'oauth-user']);
            await db.run('INSERT INTO user_stats (user_id, total_hours, current_streak, last_active_date) VALUES (?, 0, 0, NULL)', [id]);
            user = { id, name, email };
        }
        const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET);
        res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
    } catch (e) {
        console.error("Google Mock Error:", e);
        res.status(500).json({error: "Auth failed."});
    }
  });

  return router;
}
