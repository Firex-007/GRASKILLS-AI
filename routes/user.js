
import express from 'express';

const router = express.Router();

export default function(db) {
  router.get('/dashboard/:userId', async (req, res) => {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    try {
      // Get Roadmaps
      const roadmaps = await db.all('SELECT * FROM roadmaps WHERE user_id = ? ORDER BY last_accessed DESC', [userId]);
      
      // Get Task Count
      const completedTasks = await db.get('SELECT COUNT(*) as count FROM user_tasks WHERE user_id = ?', [userId]);
      
      // Get Stats
      let stats = await db.get('SELECT * FROM user_stats WHERE user_id = ?', [userId]);
      if (!stats) {
        // Fallback if stats don't exist
        stats = { total_hours: 0, current_streak: 0, last_active_date: null };
      }

      // Safely parse roadmaps
      const parsedRoadmaps = roadmaps.map(r => {
        try {
          const parsed = JSON.parse(r.roadmap_json);
          // Ensure it has an id from the DB record if missing (though it should be in JSON)
          return { ...parsed, id: r.id }; 
        } catch (e) {
          console.error("Skipping corrupted roadmap:", r.id);
          return null;
        }
      }).filter(r => r !== null);

      res.json({
        roadmaps: parsedRoadmaps,
        stats: {
          completedTasks: completedTasks ? completedTasks.count : 0,
          totalHours: stats.total_hours || 0,
          streak: stats.current_streak || 0,
          lastActive: stats.last_active_date ? new Date(stats.last_active_date).getTime() : Date.now()
        }
      });
    } catch (e) {
      console.error("Dashboard Error:", e);
      res.status(500).json({ error: "Failed to load dashboard data. Please try again later." });
    }
  });

  router.post('/task/complete', async (req, res) => {
    const { userId, roadmapId, taskId, hours } = req.body;
    
    if (!userId || !roadmapId || !taskId) {
        return res.status(400).json({ error: "Missing required fields for task completion." });
    }

    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const now = Date.now();

    try {
      // 1. Record the task
      await db.run(
        'INSERT INTO user_tasks (user_id, roadmap_id, task_id, hours, completed_at) VALUES (?, ?, ?, ?, ?)',
        [userId, roadmapId, taskId, hours || 0, now]
      );
      
      // 2. Update Roadmap JSON to show completion
      const roadmap = await db.get('SELECT roadmap_json FROM roadmaps WHERE id = ?', [roadmapId]);
      if (roadmap) {
        try {
          const data = JSON.parse(roadmap.roadmap_json);
          data.weeks = data.weeks.map(w => ({
            ...w,
            tasks: w.tasks.map(t => t.id === taskId ? { ...t, completed: true } : t)
          }));
          await db.run('UPDATE roadmaps SET roadmap_json = ?, last_accessed = ? WHERE id = ?', [JSON.stringify(data), now, roadmapId]);
        } catch (parseError) {
          console.error("Failed to update roadmap JSON for task completion", parseError);
        }
      }

      // 3. Update Stats (Streak & Hours)
      const currentStats = await db.get('SELECT * FROM user_stats WHERE user_id = ?', [userId]);
      
      let newStreak = 1;
      let newTotalHours = (hours || 0);

      if (currentStats) {
        newTotalHours += (currentStats.total_hours || 0);
        
        const lastActive = currentStats.last_active_date;
        if (lastActive === today) {
          // Already active today, streak keeps same
          newStreak = currentStats.current_streak;
        } else if (lastActive) {
          // Check if yesterday
          const lastDate = new Date(lastActive);
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          
          // Compare dates properly
          if (lastDate.toISOString().split('T')[0] === yesterday.toISOString().split('T')[0]) {
            newStreak = (currentStats.current_streak || 0) + 1;
          } else {
            // Missed a day
            newStreak = 1;
          }
        }
        
        await db.run(
          'UPDATE user_stats SET total_hours = ?, current_streak = ?, last_active_date = ? WHERE user_id = ?',
          [newTotalHours, newStreak, today, userId]
        );
      } else {
        // Create if missing (edge case)
        await db.run(
          'INSERT INTO user_stats (user_id, total_hours, current_streak, last_active_date) VALUES (?, ?, ?, ?)',
          [userId, newTotalHours, newStreak, today]
        );
      }

      res.json({ success: true, newStats: { totalHours: newTotalHours, streak: newStreak } });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Failed to update task progress. Please try again.' });
    }
  });

  return router;
}
