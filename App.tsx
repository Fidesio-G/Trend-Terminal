
import React, { useState, useEffect, useCallback } from 'react';
import { TrendTopic } from './types';
import { fetchTrendingTopics } from './services/geminiService';
import { TrendTable } from './components/TrendTable';
import { TopTrends } from './components/TopTrends';
import { TopicDetailView } from './components/TopicDetailView';
import { TrendingUp, Settings, HelpCircle, LogIn, Menu, X, Sliders } from 'lucide-react';

const App: React.FC = () => {
  const [topics, setTopics] = useState<TrendTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<TrendTopic | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const loadData = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    else setRefreshing(true);
    try {
      const data = await fetchTrendingTopics();
      const sorted = [...data].sort((a, b) => a.rank - b.rank);
      setTopics(sorted);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to fetch trends:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(true);
    const interval = setInterval(() => loadData(false), 300000);
    return () => clearInterval(interval);
  }, [loadData]);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className="flex h-screen bg-slate-950 text-white overflow-hidden font-sans">
      {/* Dynamic Sidebar - Hidden on left */}
      <aside className={`fixed inset-y-0 left-0 w-72 bg-slate-950 border-r border-slate-700 z-50 transition-transform duration-500 ease-in-out transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} shadow-[20px_0_50px_rgba(0,0,0,0.8)]`}>
        <div className="h-16 border-b border-slate-700 flex items-center justify-between px-6 bg-slate-900">
          <div className="flex items-center gap-3">
            <Sliders size={18} className="text-blue-500" />
            <span className="montserrat text-xs font-black uppercase tracking-[0.3em] text-white">Navigation</span>
          </div>
          <button onClick={toggleSidebar} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-all">
            <X size={20} />
          </button>
        </div>
        <div className="p-8 space-y-12">
          <div className="space-y-6">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] px-2">Data Sub-Pages</p>
            <nav className="flex flex-col gap-3">
              <button className="flex items-center gap-4 w-full p-4 hover:bg-slate-900 text-slate-300 hover:text-white rounded-xl border border-transparent hover:border-slate-700 font-black text-xs uppercase tracking-widest transition-all">
                <Settings size={20} /> Settings
              </button>
              <button className="flex items-center gap-4 w-full p-4 hover:bg-slate-900 text-slate-300 hover:text-white rounded-xl border border-transparent hover:border-slate-700 font-black text-xs uppercase tracking-widest transition-all">
                <HelpCircle size={20} /> Help Center
              </button>
              <button className="flex items-center gap-4 w-full p-4 hover:bg-slate-900 text-slate-300 hover:text-white rounded-xl border border-transparent hover:border-slate-700 font-black text-xs uppercase tracking-widest transition-all">
                <LogIn size={20} /> Log In
              </button>
            </nav>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-950">
        {/* Header - Reduced sizes for mobile */}
        <header className="h-14 sm:h-16 border-b border-slate-700 px-4 sm:px-8 flex items-center justify-between bg-slate-950/95 backdrop-blur-2xl z-40">
          <div className="flex items-center gap-2 sm:gap-6">
            <button 
              onClick={toggleSidebar}
              className="p-1.5 sm:p-3 bg-slate-900 hover:bg-slate-800 rounded-lg sm:rounded-xl text-white transition-all border border-slate-600 hover:border-blue-500 shadow-xl"
            >
              <Menu size={16} className="sm:w-5 sm:h-5" strokeWidth={3} />
            </button>
            
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="p-1 sm:p-1.5 bg-blue-600 rounded sm:rounded-lg shadow-lg shadow-blue-600/30">
                <TrendingUp size={16} className="text-white sm:w-6 sm:h-6" strokeWidth={3} />
              </div>
              <h1 className="montserrat text-sm sm:text-2xl font-black tracking-tighter text-white uppercase italic leading-none whitespace-nowrap">
                Trend Terminal
              </h1>
              <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-slate-900 rounded border border-slate-700">
                <div className={`w-2 h-2 rounded-full ${refreshing ? 'bg-blue-500 animate-spin' : 'bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`} />
                <span className="text-[10px] font-black text-slate-200 uppercase tracking-[0.2em]">
                  {refreshing ? 'DECRYPTING BUFFER' : 'SIGNAL AGGREGATOR ACTIVE'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-8">
            <div className="hidden md:flex flex-col items-end">
              <p className="text-[9px] text-slate-500 uppercase font-black tracking-[0.3em] leading-none mb-1">Last Update cycle</p>
              <p className="text-sm text-blue-400 mono font-black">{lastUpdate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
            </div>
            {/* Sync Link removed */}
            <div className="flex items-center gap-2 text-blue-400 mono font-black text-[10px]">
              {lastUpdate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </header>

        {/* Scrollable View */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <TopTrends topics={topics} onSelect={setSelectedTopic} loading={loading} />
          
          <div className="flex-1 min-h-[600px] border-t-2 border-slate-800">
            <TrendTable data={topics} onSelectTopic={setSelectedTopic} loading={loading} />
          </div>
        </div>

        {/* Dynamic Status Footer */}
        <footer className="h-10 border-t border-slate-700 bg-slate-950 flex items-center justify-between px-4 sm:px-8 text-[10px] font-mono font-black text-slate-500 uppercase tracking-[0.3em]">
          <div className="flex gap-4 sm:gap-12 items-center">
            <div className="hidden xs:block"><span className="text-blue-500">CORE:</span> TRENDS_V4_SECURE</div>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-slate-600 hidden sm:inline">THROUGHPUT:</span> 
              <div className="w-16 sm:w-24 h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div className="h-full bg-blue-500 w-4/5 animate-pulse"></div>
              </div>
            </div>
          </div>
          <div className="flex gap-4 sm:gap-10">
            <span className="text-emerald-500 drop-shadow-[0_0_4px_rgba(16,185,129,0.3)]">INTEGRITY_VERIFIED</span>
          </div>
        </footer>
      </main>

      {/* Detail Overlay */}
      {selectedTopic && (
        <TopicDetailView 
          topic={selectedTopic} 
          onClose={() => setSelectedTopic(null)} 
        />
      )}
    </div>
  );
};

export default App;
