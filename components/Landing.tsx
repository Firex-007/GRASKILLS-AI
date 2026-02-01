import React from 'react';
import { Link } from 'react-router-dom';

const Landing: React.FC = () => {
  return (
    <div className="flex flex-col">
      {/* Hero Section - Maximum Impact */}
      <section className="relative w-full py-28 md:py-48 flex flex-col items-center overflow-hidden">
        {/* Advanced Background Blurs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none">
          <div className="absolute top-[5%] left-[10%] w-[500px] h-[500px] bg-indigo-200/40 rounded-full mix-blend-multiply filter blur-[100px] opacity-30 animate-pulse"></div>
          <div className="absolute bottom-[10%] right-[15%] w-[400px] h-[400px] bg-purple-200/40 rounded-full mix-blend-multiply filter blur-[100px] opacity-20 animate-pulse delay-1000"></div>
          <div className="absolute top-[30%] right-[20%] w-[300px] h-[300px] bg-amber-100/30 rounded-full mix-blend-multiply filter blur-[80px] opacity-20"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 text-center flex flex-col items-center animate-fade-in">
          <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-white border border-slate-100 rounded-full text-[10px] font-bold text-indigo-600 uppercase tracking-[0.2em] mb-12 shadow-xl shadow-slate-200/40">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
            </span>
            Accelerated Mastery with Gemini 3
          </div>
          
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-slate-900 tracking-tight leading-[1] mb-10 max-w-5xl">
            The future of learning is <span className="text-gradient">personal.</span>
          </h1>
          
          <p className="max-w-3xl mx-auto text-slate-500 text-xl md:text-2xl leading-relaxed mb-14 font-medium">
            Forget generic courses. Graskills architecturally generates your custom learning path using the world's most advanced AI.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-8">
            <Link
              to="/auth?mode=signup"
              className="btn-gradient px-14 py-6 rounded-[2rem] text-xl font-extrabold text-white shadow-indigo-300/50 shadow-2xl flex items-center gap-4 group"
            >
              Get Started for Free
              <span className="group-hover:translate-x-1.5 transition-transform duration-300">→</span>
            </Link>
            
            <div className="flex items-center gap-5">
              <div className="flex -space-x-4">
                {[12, 15, 20, 25].map(i => (
                  <div key={i} className="w-12 h-12 rounded-full border-4 border-white bg-slate-100 shadow-sm overflow-hidden">
                    <img src={`https://i.pravatar.cc/150?img=${i}`} alt="User" />
                  </div>
                ))}
              </div>
              <div className="flex flex-col items-start">
                <span className="text-slate-900 font-bold text-sm">Join 4,000+ Students</span>
                <span className="text-slate-400 text-xs font-medium">Verified Mastery</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The "Graskills Method" Showcase */}
      <section className="py-32 bg-slate-50/50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div>
              <span className="text-indigo-600 font-black text-xs uppercase tracking-widest block mb-4">How it works</span>
              <h2 className="text-4xl md:text-6xl font-black text-slate-900 leading-[1.1] mb-8">
                From curiosity <br /> to <span className="text-gradient">capability.</span>
              </h2>
              <div className="space-y-12">
                {[
                  { step: '01', title: 'Define your skill', desc: 'Type anything from "Nuclear Physics" to "Origami". Our AI understands any niche.' },
                  { step: '02', title: 'Architecture Generation', desc: 'A 12-week curriculum is built instantly, complete with weekly tasks and hour estimates.' },
                  { step: '03', title: 'Contextual Tutoring', desc: 'Stuck? Your AI tutor knows exactly which week and task you are struggling with.' },
                  { step: '04', title: 'Mastery Verification', desc: 'Pass AI-generated knowledge checks to unlock your progress and earn streaks.' }
                ].map((item, i) => (
                  <div key={i} className="flex gap-8 group">
                    <span className="text-2xl font-black text-slate-200 group-hover:text-indigo-200 transition-colors">{item.step}</span>
                    <div>
                      <h4 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h4>
                      <p className="text-slate-500 font-medium leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 btn-gradient blur-[80px] opacity-10 rounded-full"></div>
              <div className="relative bg-white p-4 rounded-[3rem] shadow-2xl shadow-slate-200 border border-slate-100 transform rotate-3 hover:rotate-0 transition-transform duration-700">
                <div className="bg-slate-50 rounded-[2.5rem] overflow-hidden border border-slate-100">
                   <div className="p-8 border-b border-slate-200 flex justify-between items-center bg-white">
                      <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                        <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                        <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                      </div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Preview: Python Pro</span>
                   </div>
                   <div className="p-8 space-y-6">
                      <div className="h-4 w-3/4 bg-slate-200 rounded-full animate-pulse"></div>
                      <div className="h-4 w-1/2 bg-slate-200 rounded-full animate-pulse delay-100"></div>
                      <div className="h-32 w-full bg-indigo-50/50 rounded-3xl border border-dashed border-indigo-100 flex items-center justify-center">
                         <span className="text-indigo-300 font-black text-xs uppercase tracking-widest">Week 04: Data Mastery</span>
                      </div>
                      <div className="flex gap-3">
                         <div className="h-10 w-32 bg-indigo-600 rounded-xl"></div>
                         <div className="h-10 w-20 bg-slate-100 rounded-xl"></div>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Bento Grid */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-8">
            <div className="max-w-2xl">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 mb-6">Built for the <br /> modern learner.</h2>
              <p className="text-slate-500 text-xl font-medium">We combined neuro-learning principles with state-of-the-art LLMs.</p>
            </div>
            <Link to="/auth?mode=signup" className="text-indigo-600 font-bold hover:underline">See all features ↗</Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             <div className="md:col-span-2 p-12 rounded-[3rem] bg-indigo-600 text-white flex flex-col justify-between overflow-hidden relative group">
                <div className="shimmer-overlay opacity-5"></div>
                <div className="relative z-10">
                   <h3 className="text-3xl font-black mb-6">Contextual Intelligence</h3>
                   <p className="text-indigo-100 text-lg font-medium leading-relaxed max-w-lg mb-8">
                      Unlike generic chat assistants, Graskills Tutoring engine follows your curriculum bit-by-bit. It knows what you read yesterday and what you must master today.
                   </p>
                </div>
                <div className="bg-white/10 p-4 rounded-2xl self-start text-xs font-black tracking-widest">POWERED BY GEMINI PRO</div>
             </div>
             
             <div className="p-10 rounded-[3rem] bg-white border border-slate-100 card-shadow flex flex-col justify-between">
                <div>
                   <div className="text-4xl mb-6">🔥</div>
                   <h3 className="text-2xl font-black text-slate-900 mb-4">Habit Loops</h3>
                   <p className="text-slate-500 font-medium">Daily streaks and hour-tracking designed to gamify your growth without the distractions.</p>
                </div>
                <div className="text-indigo-600 font-bold text-sm mt-8">5-day average streak</div>
             </div>

             <div className="p-10 rounded-[3rem] bg-white border border-slate-100 card-shadow flex flex-col justify-between">
                <div>
                   <div className="text-4xl mb-6">🧠</div>
                   <h3 className="text-2xl font-black text-slate-900 mb-4">Knowledge Verification</h3>
                   <p className="text-slate-500 font-medium">AI generated quizzes that test your understanding, not just your memory.</p>
                </div>
             </div>

             <div className="md:col-span-2 p-12 rounded-[3rem] bg-slate-900 text-white flex flex-col md:flex-row items-center gap-12 group">
                <div className="flex-1">
                   <h3 className="text-3xl font-black mb-6">Skill Explosion</h3>
                   <p className="text-slate-400 text-lg font-medium leading-relaxed">
                      From coding to cooking, philosophy to physics. If it exists as human knowledge, Graskills can teach it to you.
                   </p>
                </div>
                <div className="flex-1 grid grid-cols-2 gap-4 w-full">
                   {['Python', 'Piano', 'Marketing', 'Boxing'].map(tag => (
                      <div key={tag} className="px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-center font-bold text-white group-hover:bg-white/10 transition-colors">
                        {tag}
                      </div>
                   ))}
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Final Push */}
      <section className="py-40 px-6">
        <div className="max-w-6xl mx-auto bg-slate-900 rounded-[4rem] p-16 md:p-32 text-center relative overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)]">
          <div className="absolute inset-0 btn-gradient opacity-10"></div>
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500 rounded-full blur-[120px] opacity-20"></div>
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-purple-500 rounded-full blur-[120px] opacity-20"></div>
          
          <h2 className="text-5xl md:text-7xl font-black text-white mb-10 relative z-10 leading-[1.1]">
            Unlock your <br /> <span className="text-gradient">full potential.</span>
          </h2>
          <p className="text-slate-400 text-xl font-medium mb-16 relative z-10 max-w-2xl mx-auto leading-relaxed">
            Stop wandering through YouTube tutorials. Start your structured journey toward mastery today.
          </p>
          
          <Link
            to="/auth?mode=signup"
            className="inline-flex py-6 px-16 bg-white text-slate-900 font-black rounded-[2rem] hover:scale-105 transition-transform relative z-10 text-xl shadow-2xl shadow-indigo-500/10"
          >
            Create My Free Roadmap
          </Link>
          
          <div className="mt-12 text-slate-500 text-sm font-bold uppercase tracking-widest relative z-10">
            No credit card required • Join 4,000+ Students
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl btn-gradient flex items-center justify-center text-white font-bold text-2xl">G</div>
            <span className="text-xl font-black text-slate-900 tracking-tight">Graskills.ai</span>
          </div>
          <div className="flex gap-12">
            <a href="#" className="text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors">Twitter</a>
            <a href="#" className="text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors">Terms</a>
            <a href="#" className="text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors">Privacy</a>
          </div>
          <p className="text-slate-400 text-sm font-medium">© 2025 Graskills AI. Powered by Gemini.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;