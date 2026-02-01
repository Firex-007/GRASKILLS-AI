
import React from 'react';
import { SkillAnalytics } from '../types';

interface SkillVisualizerProps {
  analytics: SkillAnalytics;
}

const SkillVisualizer: React.FC<SkillVisualizerProps> = ({ analytics }) => {
  const { complexityDistribution, learningVelocity, relatedThemes } = analytics;

  // Pie chart calculation
  let cumulativePercent = 0;
  const pieColors = ['#6366f1', '#a855f7', '#ec4899', '#f59e0b'];

  const getCoordinatesForPercent = (percent: number) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  // Learning velocity line graph calculation
  const maxIntensity = Math.max(...learningVelocity.map(v => v.intensity));
  const points = learningVelocity.map((v, i) => {
    const x = (i / (learningVelocity.length - 1)) * 200;
    const y = 80 - (v.intensity / maxIntensity) * 60;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Complexity Pie Chart */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">Skill Complexity Map</h4>
          <div className="flex items-center gap-8">
            <div className="relative w-32 h-32">
              <svg viewBox="-1 -1 2 2" className="transform -rotate-90 w-full h-full">
                {complexityDistribution.map((item, i) => {
                  const startPercent = cumulativePercent;
                  cumulativePercent += item.value / 100;
                  const [startX, startY] = getCoordinatesForPercent(startPercent);
                  const [endX, endY] = getCoordinatesForPercent(cumulativePercent);
                  const largeArcFlag = item.value > 50 ? 1 : 0;
                  const pathData = `M ${startX} ${startY} A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY} L 0 0`;
                  
                  return <path key={i} d={pathData} fill={pieColors[i % pieColors.length]} />;
                })}
              </svg>
              <div className="absolute inset-4 bg-white rounded-full flex items-center justify-center border border-slate-50 shadow-inner">
                 <span className="text-[10px] font-black text-slate-900">100%</span>
              </div>
            </div>
            <div className="space-y-2 flex-grow">
              {complexityDistribution.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-[10px] font-bold">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: pieColors[i % pieColors.length] }}></div>
                    <span className="text-slate-500">{item.label}</span>
                  </div>
                  <span className="text-slate-900">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Learning Intensity Graph */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden relative">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">Learning Velocity Projection</h4>
          <svg viewBox="0 0 200 100" className="w-full h-24 overflow-visible">
            <defs>
              <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path 
              d={`M 0,100 L 0,${learningVelocity[0].intensity} ${points} L 200,100 Z`} 
              fill="url(#lineGrad)" 
            />
            <polyline
              fill="none"
              stroke="#6366f1"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
            />
          </svg>
          <div className="flex justify-between mt-4 text-[8px] font-black text-slate-300 uppercase tracking-widest">
            <span>Week 01</span>
            <span>Week 06</span>
            <span>Week 12</span>
          </div>
        </div>
      </div>

      {/* Related Themes Tags */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">Suggested Exploration Themes</h4>
        <div className="flex flex-wrap gap-3">
          {relatedThemes.map((theme, i) => (
            <div 
              key={i} 
              className="px-5 py-2.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs font-bold text-slate-600 hover:border-indigo-200 hover:text-indigo-600 transition-all cursor-default"
            >
              <span className="opacity-40 mr-2">#</span>{theme.title}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SkillVisualizer;
