
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { generateRoadmap } from '../geminiService';
import { Roadmap } from '../types';

interface RoadmapCreatorProps {
  onRoadmapCreated: (roadmap: Roadmap) => void;
  userId: string;
}

const STEPS = [
  "Initializing AI Architect...",
  "Analyzing skill complexity...",
  "Drafting curriculum...",
  "Finalizing tasks...",
];

// Robust Fallback Generator
const generateFallbackRoadmap = (skill: string): Roadmap => {
  const now = Date.now();
  return {
    id: `fallback-${now}`,
    skillName: skill,
    description: "Accelerated Learning Path (Generated instantly)",
    createdAt: now,
    lastAccessed: now,
    weeks: [
      {
        weekNumber: 1,
        title: "Foundation & Basics",
        tasks: [
          { id: `t-1-${now}`, title: `Core Concepts of ${skill}`, description: "Understand the fundamental principles, history, and terminology.", estimatedHours: 2, completed: false },
          { id: `t-2-${now}`, title: "Environment Setup", description: "Install necessary tools and prepare your workspace.", estimatedHours: 1, completed: false },
          { id: `t-3-${now}`, title: "First Practical Exercise", description: "Complete a simple tutorial or Hello World equivalent.", estimatedHours: 2, completed: false }
        ]
      },
      {
        weekNumber: 2,
        title: "Building Competence",
        tasks: [
          { id: `t-4-${now}`, title: "Intermediate Techniques", description: "Explore more complex features and patterns.", estimatedHours: 3, completed: false },
          { id: `t-5-${now}`, title: "Problem Solving", description: "Apply knowledge to solve 3 specific problems in this domain.", estimatedHours: 4, completed: false }
        ]
      },
      {
        weekNumber: 3,
        title: "Project Work",
        tasks: [
          { id: `t-6-${now}`, title: "Mini-Project Alpha", description: "Build a small, self-contained project using what you've learned.", estimatedHours: 5, completed: false },
          { id: `t-7-${now}`, title: "Peer Review / Self Critique", description: "Analyze your work and identify areas for improvement.", estimatedHours: 2, completed: false }
        ]
      },
      {
        weekNumber: 4,
        title: "Advanced Mastery",
        tasks: [
          { id: `t-8-${now}`, title: "Final Capstone", description: "Execute a comprehensive project demonstrating full competency.", estimatedHours: 8, completed: false },
          { id: `t-9-${now}`, title: "Future Roadmap Planning", description: "Determine next steps for specialization.", estimatedHours: 1, completed: false }
        ]
      }
    ],
    analytics: {
      complexityDistribution: [{ label: 'Fundamentals', value: 30 }, { label: 'Application', value: 70 }],
      learningVelocity: [{ week: 1, intensity: 20 }, { week: 4, intensity: 90 }],
      relatedThemes: [{ title: 'Practice', relevance: 100 }, { title: 'Discipline', relevance: 90 }]
    }
  };
};

const RoadmapCreator: React.FC<RoadmapCreatorProps> = ({ onRoadmapCreated, userId }) => {
  const [skill, setSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [showManualSkip, setShowManualSkip] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const skillParam = params.get('skill');
    if (skillParam) setSkill(skillParam);
  }, [location]);

  // Animation & Timer Logic
  useEffect(() => {
    let interval: any;
    let timer: any;

    if (loading) {
      // Rotate text
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
      }, 2000);

      // Show "Skip" button after 5 seconds if taking too long
      timer = setTimeout(() => {
        if(isMounted.current) setShowManualSkip(true);
      }, 5000);
    } else {
      setLoadingStep(0);
      setShowManualSkip(false);
    }

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [loading]);

  const finalizeRoadmap = (roadmapData: Roadmap) => {
    if (!isMounted.current) return;
    onRoadmapCreated(roadmapData);
    navigate(`/roadmap/${roadmapData.id}`);
  };

  const createRoadmap = async (skillToUse: string) => {
    if (!skillToUse.trim()) return;

    setLoading(true);
    setShowManualSkip(false);

    // RACE CONDITION: AI vs 15s Timer
    // Whichever finishes first wins. If AI is slow, fallback wins.
    const aiPromise = generateRoadmap(skillToUse, userId || 'guest');
    const timeoutPromise = new Promise<Roadmap>((_, reject) => 
        setTimeout(() => reject(new Error("TIMEOUT")), 15000)
    );

    try {
      const result = await Promise.race([aiPromise, timeoutPromise]);
      finalizeRoadmap(result);
    } catch (err) {
      console.warn("Switching to offline generator due to delay/error.");
      // Immediate Fallback
      const fallback = generateFallbackRoadmap(skillToUse);
      finalizeRoadmap(fallback);
    } finally {
       // Navigation happens in finalizeRoadmap, but just in case:
       if(isMounted.current) setLoading(false);
    }
  };

  const handleManualSkip = (e: React.MouseEvent) => {
    e.preventDefault();
    console.log("User manually skipped wait.");
    const fallback = generateFallbackRoadmap(skill);
    finalizeRoadmap(fallback);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createRoadmap(skill);
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 animate-fade-in">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">
          What do you want to <span className="text-gradient">master?</span>
        </h1>
        <p className="mt-4 text-lg text-gray-500 max-w-xl mx-auto">
          Enter a skill. We'll build the curriculum, quizzes, and tracking for you.
        </p>
      </div>

      <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-gray-100 mb-8 relative overflow-hidden transition-all duration-300">
        {loading && (
          <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center animate-fade-in">
            <div className="w-16 h-16 mb-6 relative">
               <div className="absolute inset-0 rounded-full border-4 border-indigo-100"></div>
               <div className="absolute inset-0 rounded-full border-4 border-t-indigo-600 animate-spin"></div>
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">Building Roadmap...</h3>
            <p className="text-indigo-600 font-bold text-sm uppercase tracking-widest animate-pulse mb-6">
              {STEPS[loadingStep]}
            </p>
            
            {showManualSkip && (
                <button 
                    onClick={handleManualSkip}
                    className="mt-4 px-6 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold uppercase tracking-widest rounded-full transition-colors animate-bounce"
                >
                    ⚡ Taking too long? Build Instantly
                </button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="text"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            placeholder="e.g. Python, Digital Marketing, Pottery..."
            className="w-full px-8 py-6 text-2xl font-bold rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all shadow-inner placeholder:text-gray-300"
            disabled={loading}
            autoFocus
          />

          <button
            type="submit"
            disabled={loading || !skill.trim()}
            className="w-full py-5 btn-gradient text-white font-extrabold text-xl rounded-2xl shadow-xl shadow-indigo-200 disabled:opacity-50 hover:scale-[1.01] transition-transform"
          >
            Generate Roadmap 🚀
          </button>
        </form>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['React.js', 'Graphic Design', 'Spanish', 'Investing'].map((item) => (
          <button
            key={item}
            onClick={() => { setSkill(item); createRoadmap(item); }}
            disabled={loading}
            className="p-4 text-center font-bold text-gray-600 bg-white border border-gray-100 rounded-2xl hover:border-indigo-400 hover:text-indigo-600 hover:shadow-lg transition-all text-sm"
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
};

export default RoadmapCreator;
