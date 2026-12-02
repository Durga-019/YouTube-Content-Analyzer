import React, { useState } from 'react';
import { 
  Building2, 
  User, 
  MapPin, 
  Calendar, 
  Package, 
  Compass, 
  Search, 
  Sparkles,
  TrendingUp,
  Tag
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { EntityItem, CategoryClassification } from '../types';

interface EntitiesCategoryTabProps {
  entities: EntityItem[];
  category: CategoryClassification;
}

export const EntitiesCategoryTab: React.FC<EntitiesCategoryTabProps> = ({
  entities,
  category
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLabel, setSelectedLabel] = useState<string>('ALL');

  const entityLabels = ['ALL', ...Array.from(new Set(entities.map(e => e.label)))];

  const filteredEntities = entities.filter(e => {
    const matchesSearch = e.text.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLabel = selectedLabel === 'ALL' || e.label === selectedLabel;
    return matchesSearch && matchesLabel;
  });

  const getEntityIcon = (label: string) => {
    switch (label) {
      case 'PERSON': return <User className="w-3.5 h-3.5 text-rose-400" />;
      case 'ORGANIZATION': return <Building2 className="w-3.5 h-3.5 text-blue-400" />;
      case 'LOCATION': return <MapPin className="w-3.5 h-3.5 text-emerald-400" />;
      case 'DATE': return <Calendar className="w-3.5 h-3.5 text-amber-400" />;
      case 'PRODUCT': return <Package className="w-3.5 h-3.5 text-purple-400" />;
      default: return <Tag className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  const getEntityBadgeStyle = (label: string) => {
    switch (label) {
      case 'PERSON': return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
      case 'ORGANIZATION': return 'bg-blue-500/15 text-blue-300 border-blue-500/30';
      case 'LOCATION': return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      case 'DATE': return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      case 'PRODUCT': return 'bg-purple-500/15 text-purple-300 border-purple-500/30';
      default: return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  // Prepare category chart data
  const categoryChartData = Object.entries(category.all_scores)
    .filter(([_, score]) => score > 0.01)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([cat, score]) => ({
      name: cat.length > 16 ? cat.slice(0, 14) + '...' : cat,
      fullName: cat,
      confidence: Math.round(score * 100)
    }));

  return (
    <div className="space-y-6">
      
      {/* Category Classification Banner */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          
          <div className="space-y-2 flex-1">
            <div className="flex items-center space-x-2">
              <Compass className="w-5 h-5 text-amber-400" />
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Video Topic & Category Classification
              </span>
            </div>

            <div className="flex items-center space-x-3">
              <h2 className="text-2xl font-bold text-white tracking-tight">
                {category.predicted_category}
              </h2>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {Math.round(category.confidence * 100)}% Confidence
              </span>
            </div>

            {/* Contributing Terms */}
            {category.contributing_terms.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs text-slate-400 mr-1">Classification Signals:</span>
                {category.contributing_terms.map((term, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-xs font-mono border border-slate-700/80"
                  >
                    {term}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Category Confidence Distribution Chart */}
          <div className="w-full lg:w-72 h-36">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} layout="vertical" margin={{ top: 0, right: 15, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" tick={{ fontSize: 9 }} unit="%" />
                <YAxis type="category" dataKey="name" stroke="#94a3b8" tick={{ fontSize: 9 }} width={75} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                  formatter={(val: any, name: any, item: any) => [`${val}% Confidence`, item.payload.fullName]}
                />
                <Bar dataKey="confidence" fill="#f59e0b" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>
      </div>

      {/* Named Entities Table Section */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <span>Named Entity Recognition (NER)</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {entities.length} Detected Entities
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Identifies recognized People, Organizations, Locations, Dates, and Products across the text.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {/* Label Filter */}
            <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs overflow-x-auto">
              {entityLabels.map(label => (
                <button
                  key={label}
                  onClick={() => setSelectedLabel(label)}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                    selectedLabel === label
                      ? 'bg-slate-800 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="relative flex-1 sm:w-48">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Filter entities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Entities Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3">Entity Name</th>
                <th className="p-3">Category / Type</th>
                <th className="p-3">Occurrences</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredEntities.length > 0 ? (
                filteredEntities.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-semibold text-white font-mono">{item.text}</td>
                    <td className="p-3">
                      <span className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${getEntityBadgeStyle(item.label)}`}>
                        {getEntityIcon(item.label)}
                        <span>{item.label}</span>
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-slate-200">{item.count}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="p-6 text-center text-slate-500 text-xs">
                    No named entities found for this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
