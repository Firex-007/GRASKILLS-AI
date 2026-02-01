
import React from 'react';
import { Link } from 'react-router-dom';
import { Roadmap, UserStats } from '../types';

interface DashboardProps {
  user: { name: string };
  roadmaps: Roadmap[];
  stats: UserStats;
}

const Dashboard: React.FC<DashboardProps> = ({ user, roadmaps, stats }) => {
  const getProgress = (roadmap: Roadmap) => {
    const totalTasks = roadmap.weeks.reduce((acc, week) => acc + week.tasks.length, 0);
    const completedTasks = roadmap.weeks.reduce((acc, week) => acc + week.tasks.filter(t => t.completed).length, 0);
    return Math.round((completedTasks / totalTasks) * 100) || 0;
  };

  const firstName = user.name.split(' ')[0];

  return (
    <div className="space-y-16 animate-fade-in no-scrollbar">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
           <span className="text-indigo-600 text-[10px] font-black uppercase tracking-[0.3em] mb-3 block">Your Personal Growth Hub</span>
           <h1 className="text-5xl font-black text-slate-900 tracking-tight leading-tight">
             Welcome, <span className="text-gradient">{firstName}</span>.
           </h1>
           <p className="text-slate-400 font-medium mt-4 text-xl max-w-lg">
             I've prepared your workspace. Let's continue architecting your potential today.
           </p>
        </div>
        <Link 
            to="/explore" 
            className="px-8 py-4 btn-gradient text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-100 flex items-center gap-3 transition-transform hover:scale-105"
        >
          Begin New Quest +
        </Link>
      </header>

      {/* Stats Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: 'Growth Time', value: `${stats.totalHours}h`, sub: '+2.4h this week', color: 'bg-white' },
          { label: 'Concept Mastery', value: stats.completedTasks, sub: 'Across your journey', color: 'bg-white' },
          { label: 'Unbroken Chain', value: `${stats.streak} Days`, sub: "Keep building momentum", color: 'btn-gradient text-white shadow-indigo-100 shadow-2xl' }
        ].map((item, i) => (
          <div key={i} className={`${item.color} p-10 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col justify-between h-48 transition-all hover:scale-[1.02]`}>
            <span className={`${item.color.includes('white') ? 'text-slate-400' : 'text-white/60'} text-[10px] font-black uppercase tracking-[0.2em]`}>
              {item.label}
            </span>
            <div>
              <div className="text-4xl font-black tracking-tight">{item.value}</div>
              <div className={`${item.color.includes('white') ? 'text-indigo-500' : 'text-white/80'} text-[10px] font-bold mt-2 uppercase tracking-widest`}>
                {item.sub}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-10">
        <div className="flex justify-between items-center border-b border-slate-100 pb-6">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Active Learning Tracks</h2>
          <span className="text-slate-400 text-xs font-bold">{roadmaps.length} Tracks In Progress</span>
        </div>

        {roadmaps.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-100 rounded-[4rem] p-24 text-center shadow-inner relative overflow-hidden group">
            <div className="absolute inset-0 bg-slate-50/50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="text-7xl mb-10 transform group-hover:scale-110 transition-transform duration-500">🌱</div>
            <h3 className="text-3xl font-black text-slate-900 mb-4">Your workspace is clean, {firstName}.</h3>
            <p className="text-slate-400 max-w-sm mx-auto mb-12 text-lg font-medium">Ready to start something new? I'm ready to generate your first architectural roadmap.</p>
            <Link 
              to="/explore" 
              className="btn-gradient inline-flex items-center px-12 py-5 text-white font-black uppercase tracking-widest text-xs rounded-2xl shadow-2xl shadow-indigo-100 hover:shadow-indigo-200 transition-all"
            >
              Generate First Track
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {roadmaps.map(roadmap => {
              const progress = getProgress(roadmap);
              return (
                <Link 
                  key={roadmap.id} 
                  to={`/roadmap/${roadmap.id}`}
                  className="group bg-white rounded-[3.5rem] border border-slate-100 overflow-hidden hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.06)] transition-all duration-700 transform hover:-translate-y-3 p-10 flex flex-col h-full relative"
                >
                  <div className="flex-grow">
                    <div className="flex justify-between items-start mb-8">
                      <div className="w-16 h-16 rounded-[1.5rem] bg-slate-50 border border-slate-100 flex items-center justify-center text-3xl font-black text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500">
                        {roadmap.skillName.charAt(0)}
                      </div>
                      <span className="text-[10px] font-black text-slate-400 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl uppercase tracking-widest">12 WEEK PATH</span>
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors mb-4 tracking-tight leading-tight">
                      {roadmap.skillName}
                    </h3>
                    <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed font-medium">{roadmap.description}</p>
                  </div>
                  
                  <div className="mt-12">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Mastery progress</span>
                      <span className="text-sm font-black text-indigo-600">{progress}%</span>
                    </div>
                    <div className="w-full bg-slate-50 rounded-full h-2.5 overflow-hidden border border-slate-100/50">
                      <div 
                        className="btn-gradient h-full transition-all duration-1000 ease-in-out relative" 
                        style={{ width: `${progress}%` }}
                      >
                         <div className="shimmer-overlay opacity-50"></div>
                      </div>
                    </div>
                    <div className="mt-8 flex items-center justify-between border-t border-slate-50 pt-6">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        Updated {new Date(roadmap.lastAccessed).toLocaleDateString()}
                      </span>
                      <span className="text-xs font-black text-indigo-600 uppercase tracking-tighter flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                        Continue Quest <span className="text-lg">→</span>
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
