
import React, { useState } from 'react';
import { Roadmap, Task } from '../types';
import QuizModal from './QuizModal';
import TutorChat from './TutorChat';
import SkillVisualizer from './SkillVisualizer';

interface RoadmapViewProps {
  roadmap: Roadmap;
  onTaskToggle: (taskId: string) => void;
  onStatsUpdate: (hours: number) => void;
}

const RoadmapView: React.FC<RoadmapViewProps> = ({ roadmap, onTaskToggle, onStatsUpdate }) => {
  const [activeWeek, setActiveWeek] = useState(1);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [quizTask, setQuizTask] = useState<Task | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [tooltipTaskId, setTooltipTaskId] = useState<string | null>(null);

  const totalTasks = roadmap.weeks.reduce((acc, week) => acc + week.tasks.length, 0);
  const completedTasks = roadmap.weeks.reduce((acc, week) => acc + week.tasks.filter(t => t.completed).length, 0);
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleQuizComplete = (success: boolean) => {
    if (success && quizTask) {
      onTaskToggle(quizTask.id);
      onStatsUpdate(quizTask.estimatedHours);
    }
    setQuizTask(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-7xl mx-auto">
      {/* Sidebar: Weeks Navigation */}
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm sticky top-24">
          <div className="mb-6">
            <h2 className="text-xl font-extrabold text-gray-900 mb-2 leading-tight">{roadmap.skillName}</h2>
            <p className="text-gray-500 text-xs font-medium line-clamp-3">{roadmap.description}</p>
          </div>
          
          <div className="space-y-4 pt-6 border-t border-gray-50">
            <div className="flex justify-between items-center text-[10px] font-black text-gray-400 uppercase tracking-widest">
              <span>Progress</span>
              <span className="text-indigo-600">{progressPercent}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-indigo-600 h-full transition-all duration-1000 ease-in-out" 
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            {roadmap.analytics && (
                <button 
                onClick={() => setShowAnalytics(!showAnalytics)}
                className={`w-full py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${showAnalytics ? 'bg-indigo-600 text-white shadow-lg' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}`}
                >
                {showAnalytics ? 'View Timeline' : 'View Insights'}
                </button>
            )}
          </div>

          <div className="mt-8 space-y-2 h-[400px] overflow-y-auto no-scrollbar pr-2">
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1 sticky top-0 bg-white z-10 py-1">Weeks</div>
            {roadmap.weeks.map(week => {
              const weekCompleted = week.tasks.filter(t => t.completed).length;
              const weekTotal = week.tasks.length;
              const weekProgress = weekTotal > 0 ? Math.round((weekCompleted / weekTotal) * 100) : 0;
              const isFull = weekProgress === 100;
              const isActive = activeWeek === week.weekNumber && !showAnalytics;

              return (
                <button
                  key={week.weekNumber}
                  onClick={() => { setActiveWeek(week.weekNumber); setShowAnalytics(false); }}
                  className={`w-full text-left px-4 py-3 rounded-2xl flex flex-col transition-all duration-200 border ${
                    isActive
                      ? 'bg-slate-800 text-white border-slate-800 shadow-lg scale-105' 
                      : 'bg-white hover:bg-gray-50 text-gray-600 border-transparent hover:border-gray-100'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-bold w-6 h-6 flex items-center justify-center rounded-lg ${
                        isActive ? 'bg-white/20' : 'bg-gray-100 text-gray-400'
                      }`}>
                        {week.weekNumber}
                      </span>
                      <span className="font-bold text-xs truncate max-w-[100px]">{week.title}</span>
                    </div>
                    {isFull && <span className="text-green-400 text-xs">✓</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="lg:col-span-6">
        {showAnalytics && roadmap.analytics ? (
          <div className="animate-fade-in">
             <SkillVisualizer analytics={roadmap.analytics} />
          </div>
        ) : (
          <div className="bg-white p-6 md:p-10 rounded-[2.5rem] border border-gray-100 shadow-xl min-h-[600px] animate-fade-in">
            <header className="flex flex-col gap-2 mb-8 border-b border-gray-50 pb-6">
              <span className="text-indigo-600 text-[10px] font-black uppercase tracking-widest">
                Week {activeWeek}
              </span>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">
                {roadmap.weeks[activeWeek - 1].title}
              </h1>
            </header>

            <div className="space-y-6">
              {roadmap.weeks[activeWeek - 1].tasks.map((task, idx) => (
                <div 
                  key={task.id}
                  className="relative group animate-slide-up"
                  style={{ animationDelay: `${idx * 50}ms` }}
                  onMouseEnter={() => setTooltipTaskId(task.id)}
                  onMouseLeave={() => setTooltipTaskId(null)}
                >
                   {/* Task Card */}
                   <div className={`p-6 rounded-3xl border transition-all duration-300 ${
                     task.completed 
                       ? 'bg-green-50/30 border-green-100' 
                       : 'bg-white border-gray-100 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-50'
                   }`}>
                     <div className="flex justify-between items-start mb-3">
                       <h3 className={`font-bold text-lg ${task.completed ? 'text-green-800 line-through decoration-2' : 'text-slate-800'}`}>
                         {task.title}
                       </h3>
                       <span className="text-[10px] font-bold bg-slate-100 px-2 py-1 rounded-lg text-slate-500 whitespace-nowrap">
                         {task.estimatedHours}h
                       </span>
                     </div>
                     
                     <p className="text-sm text-slate-500 leading-relaxed mb-6">
                        {task.description}
                     </p>

                     <div className="flex gap-3">
                        {!task.completed ? (
                            <>
                                <button
                                    onClick={() => setQuizTask(task)}
                                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md shadow-indigo-200 flex items-center justify-center gap-2"
                                >
                                    <span>⚡</span> Verify Knowledge
                                </button>
                                <button
                                    onClick={() => setSelectedTask(task)}
                                    className="px-4 py-3 border border-indigo-100 text-indigo-600 hover:bg-indigo-50 rounded-xl font-bold text-xs transition-colors"
                                    title="Ask AI Tutor"
                                >
                                    💬
                                </button>
                            </>
                        ) : (
                            <div className="w-full py-3 bg-green-100 text-green-700 text-xs font-bold rounded-xl text-center flex items-center justify-center gap-2">
                                <span>🎉</span> Completed
                            </div>
                        )}
                     </div>
                   </div>

                   {/* Custom Tooltip (Visible on Hover) */}
                   {tooltipTaskId === task.id && !task.completed && (
                       <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-2 px-4 rounded-lg shadow-xl whitespace-nowrap z-20 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity delay-500">
                          Complete quiz to verify
                          <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45"></div>
                       </div>
                   )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tutor Sidebar */}
      <div className="lg:col-span-3 hidden lg:block">
        <TutorChat 
          skill={roadmap.skillName} 
          activeWeek={activeWeek} 
          activeTask={selectedTask ? selectedTask.title : (roadmap.weeks[activeWeek-1].tasks[0]?.title || 'General')} 
        />
      </div>

      {quizTask && (
        <QuizModal 
          skill={roadmap.skillName}
          taskTitle={quizTask.title}
          taskDescription={quizTask.description}
          onComplete={handleQuizComplete}
          onClose={() => setQuizTask(null)}
        />
      )}
    </div>
  );
};

export default RoadmapView;
