
import React, { useEffect, useState } from 'react';
import { TopicDetail, TrendTopic } from '../types';
import { fetchTopicDetail } from '../services/geminiService';
import { X, ExternalLink, Activity, Globe, Link2, Map, Clock, Share2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface TopicDetailViewProps {
  topic: TrendTopic;
  onClose: () => void;
}

export const TopicDetailView: React.FC<TopicDetailViewProps> = ({ topic, onClose }) => {
  const [detail, setDetail] = useState<TopicDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchTopicDetail(topic);
        setDetail(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [topic]);

  if (!detail && loading) {
    return (
      <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center">
        <div className="bg-slate-900 border border-slate-700 p-8 rounded-xl flex flex-col items-center gap-4 border-b-4 border-b-blue-600 shadow-2xl">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-200 font-bold uppercase tracking-widest text-xs mono">Synchronizing Social Data...</p>
        </div>
      </div>
    );
  }

  if (!detail) return null;

  // Sort social impressions from most to least
  const sortedImpressions = [...detail.socialImpressions].sort((a, b) => b.count - a.count);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-slate-950 border-l border-slate-800 h-full overflow-y-auto shadow-2xl animate-in slide-in-from-right duration-300">
        <div className="sticky top-0 bg-slate-900 border-b border-slate-800 p-6 flex justify-between items-center z-10">
          <div>
            <span className={`px-2 py-0.5 text-[10px] font-black rounded uppercase mb-2 inline-block tracking-tighter ${
              detail.status === 'Breaking' ? 'bg-red-500/20 text-red-500 border border-red-500/50' :
              detail.status === 'New' ? 'bg-blue-500/20 text-blue-500 border border-blue-500/50' : 'bg-slate-800 text-slate-400'
            }`}>
              {detail.status} Aggregation
            </span>
            <h2 className="text-4xl font-black tracking-tighter text-white lowercase montserrat leading-none mt-1">{detail.topic}</h2>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-800 rounded-full transition-all text-slate-400 border border-slate-800 hover:text-white hover:border-slate-600">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Social Impressions Breakdown */}
          <section className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
            <div className="flex items-center gap-2 mb-6 text-blue-400 font-black uppercase text-xs tracking-[0.2em] montserrat">
              <Share2 size={16} />
              Cross-Social Aggregation
            </div>
            <div className="space-y-4">
              {sortedImpressions.map((imp, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-20 text-[11px] font-black text-slate-400 uppercase tracking-widest">{imp.platform}</div>
                  <div className="flex-1 h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                    <div 
                      className={`h-full transition-all duration-1000 delay-${i * 100} ${
                        imp.platform === 'X' ? 'bg-white' :
                        imp.platform === 'TikTok' ? 'bg-cyan-400' :
                        imp.platform === 'Reddit' ? 'bg-orange-500' :
                        imp.platform === 'Instagram' ? 'bg-pink-500' : 'bg-red-600'
                      }`}
                      style={{ width: `${(imp.count / sortedImpressions[0].count) * 100}%` }}
                    />
                  </div>
                  <div className="w-16 text-right text-xs mono font-bold text-white">
                    {imp.count >= 1000000 ? `${(imp.count/1000000).toFixed(1)}M` : imp.count >= 1000 ? `${(imp.count/1000).toFixed(1)}K` : imp.count}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Summary */}
          <section>
            <div className="flex items-center gap-2 mb-3 text-slate-400 font-black uppercase text-xs tracking-widest montserrat">
              <Activity size={14} />
              Intel Briefing
            </div>
            <p className="text-slate-100 leading-relaxed text-lg font-medium italic border-l-4 border-blue-600 pl-6 py-2">
              {detail.summary}
            </p>
          </section>

          {/* Geographic & Timeline */}
          <div className="grid md:grid-cols-2 gap-8">
            <section className="bg-slate-900/30 p-5 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2 mb-4 text-slate-400 font-black uppercase text-[10px] tracking-widest montserrat">
                <Globe size={14} />
                Global Heatmap
              </div>
              <div className="space-y-4">
                {detail.geographicDistribution.map((geo, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-tighter">
                      <span className="text-slate-400">{geo.region}</span>
                      <span className="text-blue-400 mono">{geo.value}%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                      <div className="bg-blue-600 h-full" style={{ width: `${geo.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-slate-900/30 p-5 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2 mb-4 text-slate-400 font-black uppercase text-[10px] tracking-widest montserrat">
                <Clock size={14} />
                Trend Origin
              </div>
              <div className="space-y-4 border-l border-slate-700 pl-4 py-1">
                {detail.timeline.slice(0, 4).map((event, i) => (
                  <div key={i} className="relative">
                    <div className="absolute -left-[21px] top-1 w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                    <p className="text-[9px] uppercase font-black text-slate-500 mb-0.5 mono tracking-widest">{event.time}</p>
                    <p className="text-[11px] text-slate-200 leading-tight font-bold">{event.event}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sources */}
          <section>
            <div className="flex items-center gap-2 mb-4 text-slate-400 font-black uppercase text-xs tracking-widest montserrat">
              <Link2 size={14} />
              Validated Signal Sources
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {detail.sources.map((src, i) => (
                <a 
                  key={i} 
                  href={src.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-4 bg-slate-900 border border-slate-800 rounded hover:border-blue-500 group transition-all"
                >
                  <div className="overflow-hidden">
                    <p className="text-xs font-black text-white group-hover:text-blue-400 transition-colors uppercase truncate tracking-tight">{src.name}</p>
                    <p className="text-[9px] text-slate-600 uppercase font-black tracking-[0.2em]">{src.type}</p>
                  </div>
                  <ExternalLink size={14} className="text-slate-700 group-hover:text-blue-400 flex-shrink-0" />
                </a>
              ))}
            </div>
          </section>

          {/* Related */}
          <section className="pb-10">
            <div className="flex items-center gap-2 mb-4 text-slate-400 font-black uppercase text-xs tracking-widest montserrat">
              <Map size={14} />
              Related Clusters
            </div>
            <div className="flex flex-wrap gap-2">
              {detail.relatedTopics.map((rel, i) => (
                <span key={i} className="px-3 py-1.5 bg-slate-900 border border-slate-800 text-slate-300 font-bold rounded uppercase text-[10px] tracking-widest hover:border-blue-500 cursor-pointer transition-colors">
                  {rel}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
