
import React from 'react';
import { TrendTopic } from '../types';
import { Crown, TrendingUp, Zap } from 'lucide-react';

interface TopTrendsProps {
  topics: TrendTopic[];
  onSelect: (topic: TrendTopic) => void;
  loading: boolean;
}

const getImageUrl = (query: string, index: number) => {
  const keywords = query.toLowerCase().split(' ').join(',');
  // Using a more reliable keyword-based redirect service for context-specific images
  return `https://loremflickr.com/800/600/${keywords}?lock=${index}`;
};

export const TopTrends: React.FC<TopTrendsProps> = ({ topics, onSelect, loading }) => {
  const top5 = topics.slice(0, 5);

  if (loading && topics.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 sm:p-6 bg-slate-900/40 border-b border-slate-700">
        <div className="md:col-span-2 h-48 skeleton rounded-xl"></div>
        {[1, 2, 3].map(i => <div key={i} className="h-48 skeleton rounded-xl"></div>)}
      </div>
    );
  }

  if (top5.length === 0) return null;

  const king = top5[0];
  const others = top5.slice(1);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 sm:p-6 bg-slate-950 border-b border-slate-700 fade-in">
      {/* King of the Mountain */}
      <div 
        onClick={() => onSelect(king)}
        className="md:col-span-5 group relative overflow-hidden bg-slate-900 p-6 sm:p-8 rounded-2xl cursor-pointer hover:scale-[1.01] transition-all duration-500 shadow-2xl border border-slate-700"
      >
        <div 
          className="absolute inset-0 z-0 opacity-50 group-hover:opacity-70 transition-opacity duration-700"
          style={{ 
            backgroundImage: `linear-gradient(to bottom, rgba(15, 23, 42, 0.2), rgba(15, 23, 42, 0.95)), url('${getImageUrl(king.topic, 0)}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
        <div className="relative z-10 flex flex-col h-full justify-between min-h-[160px]">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-amber-500 rounded-lg shadow-lg shadow-amber-500/20">
                <Crown size={20} className="text-white" strokeWidth={2.5} />
              </div>
              <span className="montserrat text-[10px] font-black uppercase tracking-[0.3em] text-amber-400">King of the Mountain</span>
            </div>
            <h2 className="montserrat text-2xl sm:text-4xl font-black text-white leading-[1.1] mb-4 group-hover:tracking-tight transition-all duration-500 drop-shadow-lg">
              {king.topic}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-emerald-500 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full flex items-center gap-2 shadow-lg shadow-emerald-500/20">
              <TrendingUp size={16} className="text-white" />
              <span className="mono text-xs sm:text-sm font-black text-white">+{king.percentageChange}%</span>
            </div>
            <span className="text-slate-100 text-[9px] sm:text-xs font-black uppercase tracking-[0.2em] bg-slate-950/60 backdrop-blur-md px-2 sm:px-3 py-1 rounded border border-slate-600 shadow-lg">{king.category}</span>
          </div>
        </div>
      </div>

      {/* Other Top 4 */}
      <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {others.map((topic, idx) => (
          <div 
            key={topic.id}
            onClick={() => onSelect(topic)}
            className="group relative overflow-hidden bg-slate-900 border border-slate-700 p-4 sm:p-5 rounded-2xl cursor-pointer hover:border-blue-500 transition-all shadow-xl"
          >
            <div 
              className="absolute inset-0 z-0 opacity-40 group-hover:opacity-60 transition-opacity duration-500"
              style={{ 
                backgroundImage: `linear-gradient(to right, rgba(15, 23, 42, 0.9), rgba(15, 23, 42, 0.5)), url('${getImageUrl(topic.topic, idx + 1)}')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            />
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <span className="mono text-xs font-black text-blue-500">#0{idx + 2}</span>
                <Zap size={14} className="text-amber-500 fill-amber-500" />
              </div>
              <h3 className="montserrat text-base sm:text-lg font-black text-white group-hover:text-blue-400 transition-colors leading-tight drop-shadow-md">
                {topic.topic}
              </h3>
              <p className="mt-3 sm:mt-4 text-[10px] font-black text-emerald-400 mono tracking-tighter bg-emerald-950/60 w-fit px-2 py-0.5 rounded border border-emerald-500/20">+{topic.percentageChange}% GAIN</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
