
import React, { useState, useMemo } from 'react';
import { TrendTopic, Category, Scope } from '../types';
import { Sparkline } from './Sparkline';
import { TrendingUp, TrendingDown, ChevronDown, ChevronUp, Search, Info } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface TrendTableProps {
  data: TrendTopic[];
  onSelectTopic: (topic: TrendTopic) => void;
  loading: boolean;
}

type SortKey = keyof TrendTopic | 'none';

export const TrendTable: React.FC<TrendTableProps> = ({ data, onSelectTopic, loading }) => {
  const [sortKey, setSortKey] = useState<SortKey>('rank');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [filterCategory, setFilterCategory] = useState<Category | 'All'>('All');
  const [filterScope, setFilterScope] = useState<Scope | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const formatTopic = (str: string) => {
    return str.split(' ').map(word => {
      if (word.length === 0) return '';
      return word[0].toUpperCase() + word.slice(1).toLowerCase();
    }).join(' ');
  };

  const filteredAndSortedData = useMemo(() => {
    let result = [...data];
    if (searchQuery) {
      result = result.filter(t => t.topic.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (filterCategory !== 'All') {
      result = result.filter(t => t.category === filterCategory);
    }
    if (filterScope !== 'All') {
      result = result.filter(t => t.scope === filterScope);
    }
    if (sortKey !== 'none' && sortKey !== 'socialImpressions') {
      result.sort((a, b) => {
        const valA = a[sortKey as keyof TrendTopic];
        const valB = b[sortKey as keyof TrendTopic];
        if (typeof valA === 'string' && typeof valB === 'string') {
          return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return sortOrder === 'asc' ? (valA as any) - (valB as any) : (valB as any) - (valA as any);
      });
    }
    return result;
  }, [data, sortKey, sortOrder, filterCategory, filterScope, searchQuery]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortOrder('asc'); }
  };

  const SortIcon = ({ colKey }: { colKey: SortKey }) => {
    if (sortKey !== colKey) return <ChevronDown size={14} className="opacity-20" />;
    return sortOrder === 'asc' ? <ChevronUp size={14} className="text-blue-500" /> : <ChevronDown size={14} className="text-blue-500" />;
  };

  const formatImpressions = (impressions: any[]) => {
    const total = impressions.reduce((sum, imp) => sum + imp.count, 0);
    if (total >= 1000000) return `${(total / 1000000).toFixed(1)}M`;
    if (total >= 1000) return `${(total / 1000).toFixed(1)}K`;
    return total.toString();
  };

  return (
    <div className="flex flex-col h-full fade-in">
      <div className="flex flex-wrap items-center gap-4 p-4 border-b border-slate-700 bg-slate-950 sticky top-0 z-20">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text"
            placeholder="FILTER SIGNAL BUFFER..."
            className="w-full bg-slate-900 border border-slate-600 rounded px-10 py-2.5 text-white text-xs font-mono tracking-widest focus:outline-none focus:border-blue-400 transition-all placeholder:text-slate-600 shadow-inner"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['Category', 'Scope'].map((filter) => (
            <select 
              key={filter}
              className="bg-slate-900 border border-slate-600 text-white px-4 py-2.5 rounded text-[10px] font-black uppercase tracking-widest focus:outline-none focus:border-blue-400 cursor-pointer shadow-lg"
              value={filter === 'Category' ? filterCategory : filterScope}
              onChange={(e) => filter === 'Category' ? setFilterCategory(e.target.value as any) : setFilterScope(e.target.value as any)}
            >
              <option value="All">{filter.toUpperCase()}S: ALL</option>
              {Object.values(filter === 'Category' ? Category : Scope).map(val => <option key={val} value={val}>{val.toUpperCase()}</option>)}
            </select>
          ))}
        </div>
      </div>

      <div className="overflow-auto flex-1 bg-slate-950">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 z-10 bg-slate-900 text-white font-black uppercase text-[11px] tracking-widest border-b-2 border-slate-700">
            <tr>
              <th className="px-6 py-5 cursor-pointer hover:bg-slate-800" onClick={() => handleSort('rank')}>
                <div className="flex items-center gap-1"># <SortIcon colKey="rank" /></div>
              </th>
              <th className="px-6 py-5 cursor-pointer hover:bg-slate-800" onClick={() => handleSort('topic')}>
                <div className="flex items-center gap-1">Trend Signal <SortIcon colKey="topic" /></div>
              </th>
              <th className="px-6 py-5 cursor-pointer hover:bg-slate-800" onClick={() => handleSort('category')}>
                <div className="flex items-center gap-1">Domain <SortIcon colKey="category" /></div>
              </th>
              <th className="px-6 py-5 cursor-pointer hover:bg-slate-800 text-right" onClick={() => handleSort('scope')}>
                <div className="flex items-center gap-1 justify-end">Range <SortIcon colKey="scope" /></div>
              </th>
              <th className="px-6 py-5 cursor-pointer hover:bg-slate-800 text-right" onClick={() => handleSort('score')}>
                <div className="flex items-center gap-1 justify-end">Index <SortIcon colKey="score" /></div>
              </th>
              <th className="px-6 py-5 cursor-pointer hover:bg-slate-800 text-right" onClick={() => handleSort('percentageChange')}>
                <div className="flex items-center gap-1 justify-end">Delta <SortIcon colKey="percentageChange" /></div>
              </th>
              <th className="px-6 py-5">Age</th>
              <th className="px-6 py-5">Trajectory</th>
              <th className="px-6 py-5 text-right">Impact</th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-slate-900">
            {loading && data.length === 0 ? (
              Array.from({ length: 12 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td colSpan={9} className="px-6 py-6 border-b border-slate-800"><div className="h-8 skeleton rounded opacity-10 w-full"></div></td>
                </tr>
              ))
            ) : (
              filteredAndSortedData.map((t, idx) => (
                <tr 
                  key={t.id} 
                  className="hover:bg-blue-600/[0.08] transition-all cursor-pointer group border-b border-slate-800"
                  onClick={() => onSelectTopic(t)}
                >
                  <td className="px-6 py-6 text-slate-300 mono text-xs font-black">{String(t.rank).padStart(2, '0')}</td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-4">
                      <img 
                        src={`https://loremflickr.com/100/100/${t.topic.toLowerCase().split(' ').join(',')}?lock=${idx}`}
                        className="w-10 h-10 rounded-full border-2 border-slate-700 object-cover group-hover:border-blue-500 transition-colors shadow-lg bg-slate-800"
                        alt=""
                      />
                      <div className="flex flex-col">
                        <span className="text-white font-black tracking-tight text-[15px] montserrat group-hover:text-blue-400 transition-colors">
                          {formatTopic(t.topic)}
                        </span>
                        <span className={`text-[9px] font-black uppercase mt-1 tracking-widest ${t.status === 'Breaking' ? 'text-rose-500' : 'text-blue-500'}`}>
                          {t.status}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <span className="text-slate-100 text-[11px] font-black uppercase tracking-widest">{t.category}</span>
                  </td>
                  <td className="px-6 py-6 text-right">
                    <span className="text-slate-200 text-[9px] px-2 py-1 rounded border border-slate-600 bg-slate-900 font-black uppercase tracking-widest">{t.scope}</span>
                  </td>
                  <td className="px-6 py-6 text-right">
                    <div className="flex items-center gap-3 justify-end">
                      <span className="text-white mono font-black text-sm">{t.score}</span>
                      <div className="w-12 h-1.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                        <div 
                          className={`h-full ${t.score > 80 ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]' : t.score > 60 ? 'bg-amber-500' : 'bg-slate-400'}`} 
                          style={{ width: `${t.score}%` }} 
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-right">
                    <div className={`flex items-center gap-1 mono text-xs font-black justify-end ${t.percentageChange >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {t.percentageChange > 0 ? '+' : ''}{t.percentageChange}%
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <span className="text-slate-100 text-[10px] font-black uppercase tracking-tighter">
                      {formatDistanceToNow(t.timestamp).toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-6">
                    <Sparkline data={t.history} color={t.percentageChange >= 0 ? '#34d399' : '#f43f5e'} />
                  </td>
                  <td className="px-6 py-6 text-right">
                    <div className="flex items-center gap-2 text-white justify-end font-black mono text-xs">
                      {formatImpressions(t.socialImpressions)}
                      <Info size={12} className="text-slate-500 group-hover:text-blue-400 transition-colors" />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
