import { useState, useMemo } from 'react';
import { Search, FileText, Bookmark, Activity } from 'lucide-react'; // Removed Info and HeartPulse
import data from '../data.json';
import { IData, IRhythm } from '../types/data';

const typedData: IData = data as IData; // Cast data to IData

const ReferenceGuide = () => {
  const [search, setSearch] = useState('');

  const filteredData = useMemo(() => {
    const lowerCaseSearch = search.toLowerCase();

    const termResults = (typedData.key_terms || []).filter(item =>
      item.term.toLowerCase().includes(lowerCaseSearch) ||
      item.definition.toLowerCase().includes(lowerCaseSearch)
    ).map(item => ({ type: 'Term', title: item.term, content: item.definition }));

    const rhythmResults = (typedData.rhythms || []).filter((item: IRhythm) =>
      item.name.toLowerCase().includes(lowerCaseSearch) ||
      item.ecg_features.rate.toLowerCase().includes(lowerCaseSearch) ||
      item.ecg_features.rhythm.toLowerCase().includes(lowerCaseSearch) ||
      item.clinical_info.pathophysiology.toLowerCase().includes(lowerCaseSearch) ||
      item.clinical_info.causes.some((cause: string) => cause.toLowerCase().includes(lowerCaseSearch)) ||
      item.management?.actions?.some((action: string) => action.toLowerCase().includes(lowerCaseSearch))
    ).map((item: IRhythm) => ({ type: 'Rhythm', title: item.name, content: item.management?.actions?.join(', ') || '' }));

    return [...termResults, ...rhythmResults]; // Combine both results
  }, [search, typedData.key_terms, typedData.rhythms]); // Added dependencies

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <FileText className="text-green-600" />
          Quick Reference
        </h1>

        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search terms, rhythms, treatments..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4">
        {filteredData.length > 0 ? ( // Use filteredData here
          filteredData.map((item, idx) => (
            <div 
              key={idx} 
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:border-green-200 transition-colors group"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  {item.type === 'Term' ? (
                      <Bookmark size={16} className="text-green-500" />
                  ) : (
                      <Activity size={16} className="text-red-500" />
                  )}
                  {item.title}
                </h3>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${item.type === 'Term' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {item.type}
                </span>
              </div>
              <p className="text-gray-600 leading-relaxed text-sm">
                {item.content}
              </p>
            </div>
          ))
        ) : (
          <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
            No terms found matching "{search}"
          </div>
        )}
      </div>
    </div>
  );
};

export default ReferenceGuide;