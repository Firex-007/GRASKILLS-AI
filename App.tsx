
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useParams, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import RoadmapCreator from './components/RoadmapCreator';
import RoadmapView from './components/RoadmapView';
import Landing from './components/Landing';
import Auth from './components/Auth';
import { Roadmap, UserStats } from './types';
import { getDashboardData, completeTaskOnServer } from './geminiService';

const INITIAL_STATS: UserStats = {
  totalHours: 0,
  completedTasks: 0,
  streak: 0,
  lastActive: Date.now()
};

function App() {
  const [user, setUser] = useState<any>(() => {
    const savedUser = localStorage.getItem('graskills_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [stats, setStats] = useState<UserStats>(INITIAL_STATS);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      if (user.isGuest) {
        const localRoadmaps = localStorage.getItem('graskills_guest_roadmaps');
        const localStats = localStorage.getItem('graskills_guest_stats');
        if (localRoadmaps) setRoadmaps(JSON.parse(localRoadmaps));
        if (localStats) setStats(JSON.parse(localStats));
      } else {
        fetchUserData(user.id);
      }
    }
  }, [user]);

  const fetchUserData = async (userId: string) => {
    if (!userId) return;
    try {
      setServerError(null);
      const data = await getDashboardData(userId);
      setRoadmaps(data.roadmaps);
      setStats(data.stats);
    } catch (err: any) {
      console.error("Failed to fetch user data.", err);
      // Don't log user out, just show error
      setServerError(err.message || "Failed to connect to backend");
    }
  };

  const handleAuthSuccess = (userData: any) => {
    setUser(userData);
    localStorage.setItem('graskills_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setRoadmaps([]);
    setStats(INITIAL_STATS);
    localStorage.removeItem('graskills_user');
  };

  const handleAddRoadmap = (newRoadmap: Roadmap) => {
    const updatedRoadmaps = [newRoadmap, ...roadmaps];
    setRoadmaps(updatedRoadmaps);
    
    if (user?.isGuest) {
        localStorage.setItem('graskills_guest_roadmaps', JSON.stringify(updatedRoadmaps));
    }
    // For logged in user, backend handles persistence, we just update local state
  };

  const handleTaskToggle = async (roadmapId: string, taskId: string) => {
    let taskHours = 0;
    let taskCompleted = false;

    // Optimistic UI Update
    const newRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id !== roadmapId) return roadmap;
      
      const newWeeks = roadmap.weeks.map(week => ({
        ...week,
        tasks: week.tasks.map(task => {
          if (task.id === taskId) {
            if (!task.completed) {
              taskHours = task.estimatedHours;
              taskCompleted = true;
              return { ...task, completed: true };
            }
            return task;
          }
          return task;
        })
      }));
      return { ...roadmap, weeks: newWeeks, lastAccessed: Date.now() };
    });

    setRoadmaps(newRoadmaps);

    if (taskCompleted) {
        // Calculate optimistic stats
        const now = Date.now();
        const lastActiveDate = new Date(stats.lastActive);
        const today = new Date(now);
        
        let newStreak = stats.streak;
        // Simple client side streak check (very basic)
        if (lastActiveDate.getDate() !== today.getDate()) {
            newStreak += 1;
        }

        const newStats = {
            ...stats,
            completedTasks: stats.completedTasks + 1,
            totalHours: stats.totalHours + taskHours,
            streak: newStreak > 0 ? newStreak : 1, 
            lastActive: now
        };
        setStats(newStats);
        
        if (user?.isGuest) {
             localStorage.setItem('graskills_guest_roadmaps', JSON.stringify(newRoadmaps));
             localStorage.setItem('graskills_guest_stats', JSON.stringify(newStats));
        } else if (user?.id) {
            try {
                const response = await completeTaskOnServer(user.id, roadmapId, taskId, taskHours);
                if (response.newStats) {
                    setStats(prev => ({
                        ...prev,
                        completedTasks: prev.completedTasks + 1,
                        totalHours: response.newStats.totalHours,
                        streak: response.newStats.streak,
                        lastActive: Date.now()
                    }));
                }
            } catch (err) {
                console.error("Failed to sync task completion", err);
            }
        }
    }
  };

  const RoadmapPage = () => {
    const { id } = useParams<{ id: string }>();
    const roadmap = roadmaps.find(r => r.id === id);
    if (!roadmap) return <div className="text-center py-20 font-black text-slate-300 uppercase tracking-widest">Roadmap Not Found</div>;
    return (
      <RoadmapView 
        roadmap={roadmap} 
        onTaskToggle={(taskId) => handleTaskToggle(roadmap.id, taskId)}
        onStatsUpdate={() => {}}
      />
    );
  };

  return (
    <Router>
      {serverError && !user?.isGuest && (
        <div className="bg-red-600 text-white text-center py-2 px-4 text-sm font-bold animate-fade-in fixed top-0 w-full z-[100] shadow-lg">
          ⚠️ Connection Error: {serverError}
          <button onClick={() => user?.id && fetchUserData(user.id)} className="ml-4 underline hover:text-red-200">Retry</button>
        </div>
      )}
      
      <div className={user?.isGuest ? "mt-8" : ""}>
        <Layout user={user} stats={stats} onLogout={handleLogout}>
            <Routes>
            <Route path="/" element={user ? <Dashboard user={user} roadmaps={roadmaps} stats={stats} /> : <Landing />} />
            <Route path="/auth" element={user ? <Navigate to="/" /> : <Auth onAuthSuccess={handleAuthSuccess} />} />
            <Route path="/explore" element={user ? <RoadmapCreator onRoadmapCreated={handleAddRoadmap} userId={user.id} /> : <Navigate to="/auth" />} />
            <Route path="/roadmap/:id" element={user ? <RoadmapPage /> : <Navigate to="/auth" />} />
            </Routes>
        </Layout>
      </div>
    </Router>
  );
}

export default App;
