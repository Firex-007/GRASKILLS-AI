
import express from 'express';
import { generateRoadmapAI, generateQuizAI } from '../gemini_backend.js';

const router = express.Router();
const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

export default function(db) {
  router.post('/generate-roadmap', async (req, res) => {
    const { skill, userId } = req.body;

    if (!skill) return res.status(400).json({ error: "Skill required" });

    try {
      // 1. Generate Content
      const { roadmap, analytics } = await generateRoadmapAI(skill);
      
      if (!roadmap || !roadmap.weeks) throw new Error("AI Generation failed structure validation");

      // 2. Prepare Data
      const id = generateId();
      const roadmapData = {
        ...roadmap,
        id,
        analytics,
        weeks: (roadmap.weeks || []).map(w => ({
          ...w,
          tasks: (w.tasks || []).map(t => ({ ...t, id: generateId(), completed: false }))
        }))
      };
      
      // 3. Save to DB (Fire and forget catch)
      if (userId && userId !== 'guest') {
        try {
            await db.run(
              'INSERT INTO roadmaps (id, user_id, skill_name, roadmap_json, created_at, last_accessed) VALUES (?, ?, ?, ?, ?, ?)',
              [id, userId, skill, JSON.stringify(roadmapData), Date.now(), Date.now()]
            );
        } catch (dbErr) {
            console.error("Failed to save roadmap to DB, but sending to user:", dbErr);
        }
      }

      res.json(roadmapData);
    } catch (e) {
      console.error("Roadmap Route Error:", e);
      res.status(500).json({ error: e.message || "Failed to generate roadmap." });
    }
  });

  router.post('/generate-quiz', async (req, res) => {
    const { skill, taskTitle, taskDescription } = req.body;
    try {
      const quiz = await generateQuizAI(skill, taskTitle, taskDescription);
      res.json(quiz);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Quiz generation failed." });
    }
  });

  return router;
}
