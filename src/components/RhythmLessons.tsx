import { useState, useRef, useEffect } from 'react';
import { Activity, AlertTriangle, Stethoscope, Heart, CheckCircle, Brain, Syringe } from 'lucide-react';
import data from '../data.json';
import { IData, IRhythm } from '../types/data'; // Import IData and IRhythm
import { RhythmStrip } from './RhythmGenerator'; // Add this import

const typedData: IData = data as IData; // Cast data to IData

const RhythmLessons = () => {
  const [selectedId, setSelectedId] = useState<string>(typedData.rhythms[0].id);
  const selectedRhythm = typedData.rhythms.find((r: IRhythm) => r.id === selectedId) || typedData.rhythms[0];
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Optional: Auto-scroll logic if needed
  }, [selectedId]);

  return (
    <div className="max-w-7xl mx-auto p-4 lg:p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-red-100 text-red-600 rounded-full">
          <Heart size={28} className="fill-current" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Rhythm Lessons</h1>
      </div>

      {/* Horizontal Scroll Menu */}
      <div className="relative group mb-8">
        <div 
            ref={scrollContainerRef}
            className="flex gap-3 overflow-x-auto pb-4 px-1 scrollbar-hide snap-x" 
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
            {typedData.rhythms.map((rhythm: IRhythm) => (
            <button
                key={rhythm.id}
                onClick={() => setSelectedId(rhythm.id)}
                className={`snap-start shrink-0 px-5 py-3 rounded-xl border font-medium transition-all whitespace-nowrap flex items-center gap-2 ${
                selectedId === rhythm.id 
                    ? 'bg-red-600 text-white border-red-600 shadow-md transform scale-105' 
                    : 'bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:bg-red-50'
                }`}
            >
                {rhythm.name}
                {selectedId === rhythm.id && <CheckCircle size={16} className="text-white ml-1" />}
            </button>
            ))}
        </div>
        
        {/* Visual Fade indicators for scroll */}
        <div className="absolute top-0 right-0 h-full w-12 bg-gradient-to-l from-gray-50 to-transparent pointer-events-none lg:hidden" />
      </div>

      {/* Content Area - Full Width */}
      <div className="w-full">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Header */}
          <div className="p-8 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <h2 className="text-3xl font-bold text-gray-900">{selectedRhythm.name}</h2>
              <span className="px-4 py-1.5 bg-gray-900 text-white rounded-full text-sm font-bold shadow-sm">
                {selectedRhythm.category}
              </span>
            </div>
          </div>

          <div className="p-8 space-y-8">
            {/* Rhythm Strip */}
            <div className="bg-white p-1 rounded-xl border border-gray-200 shadow-inner ring-4 ring-gray-50">
              <RhythmStrip 
                rhythmType={selectedRhythm.name} 
                imagePath={selectedRhythm.image} 
                className="h-56 w-full" 
              />
              <div className="flex justify-between items-center px-4 py-2 bg-gray-50 rounded-b-lg border-t border-gray-100">
                <p className="text-xs text-gray-400 font-mono">*Lead II View</p>
                <p className="text-xs font-bold text-gray-500">25mm/s</p>
              </div>
            </div>

            {/* ECG Characteristics Grid */}
            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2 text-lg">
                <Activity size={20} className="text-blue-600" /> 
                ECG Features
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                  <span className="block text-gray-400 text-xs uppercase font-bold mb-1">Rate</span>
                  <span className="font-bold text-gray-900 text-lg">{selectedRhythm.ecg_features.rate}</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                  <span className="block text-gray-400 text-xs uppercase font-bold mb-1">Rhythm</span>
                  <span className="font-bold text-gray-900 text-lg">{selectedRhythm.ecg_features.rhythm}</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                  <span className="block text-gray-400 text-xs uppercase font-bold mb-1">P Wave</span>
                  <span className="font-medium text-gray-900">{selectedRhythm.ecg_features.p_wave}</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                  <span className="block text-gray-400 text-xs uppercase font-bold mb-1">PR Interval</span>
                  <span className="font-medium text-gray-900">{selectedRhythm.ecg_features.pr_interval}</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm sm:col-span-2 lg:col-span-2">
                  <span className="block text-gray-400 text-xs uppercase font-bold mb-1">QRS Complex</span>
                  <span className="font-medium text-gray-900">{selectedRhythm.ecg_features.qrs_complex}</span>
                </div>
              </div>
            </div>

            {/* Pathophysiology & Clinical Info */}
            <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100">
              <h3 className="font-bold text-blue-900 mb-6 flex items-center gap-2 text-lg">
                <Brain size={20} /> 
                Pathophysiology & Clinical Picture
              </h3>
              
              <div className="mb-6">
                <p className="text-gray-800 text-lg leading-relaxed font-medium">
                  {selectedRhythm.clinical_info.pathophysiology}
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-bold text-blue-800 text-sm mb-3 uppercase tracking-wide">Common Causes</h4>
                  <ul className="space-y-2">
                    {selectedRhythm.clinical_info.causes.map((cause, i) => (
                      <li key={i} className="flex items-start gap-2 text-gray-700 text-sm">
                        <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 shrink-0" />
                        {cause}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-blue-800 text-sm mb-3 uppercase tracking-wide">Symptoms</h4>
                  <ul className="space-y-2">
                    {selectedRhythm.clinical_info.symptoms.map((symptom, i) => (
                      <li key={i} className="flex items-start gap-2 text-gray-700 text-sm">
                        <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 shrink-0" />
                        {symptom}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-blue-100">
                 <h4 className="font-bold text-red-700 text-sm mb-3 uppercase tracking-wide flex items-center gap-2">
                    <AlertTriangle size={14} /> Potential Complications
                 </h4>
                 <ul className="space-y-2">
                    {selectedRhythm.clinical_info.complications.map((comp, i) => (
                      <li key={i} className="flex items-start gap-2 text-red-800 text-sm font-medium">
                        <span className="w-1.5 h-1.5 bg-red-400 rounded-full mt-1.5 shrink-0" />
                        {comp}
                      </li>
                    ))}
                  </ul>
              </div>
            </div>

            {/* Management Section */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Medical Management */}
              <div className="bg-orange-50/50 rounded-2xl p-6 border border-orange-100">
                <h3 className="font-bold text-orange-900 mb-4 flex items-center gap-2 text-lg">
                  <Syringe size={20} /> 
                  Medical Management
                </h3>
                <div className="space-y-6">
                  <div>
                    <span className="font-bold text-orange-800 text-xs uppercase tracking-wide block mb-2">Actions</span>
                    <ul className="space-y-2">
                      {selectedRhythm.management?.actions?.map((action, i) => (
                        <li key={i} className="text-gray-800 text-sm flex gap-2">
                          <CheckCircle size={14} className="mt-0.5 text-orange-500 shrink-0" />
                          {action}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <span className="font-bold text-orange-800 text-xs uppercase tracking-wide block mb-2">Medications</span>
                    <ul className="space-y-2">
                      {selectedRhythm.management?.medications?.map((med, i) => (
                        <li key={i} className="text-gray-800 text-sm flex gap-2">
                          <CheckCircle size={14} className="mt-0.5 text-orange-500 shrink-0" />
                          {med}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Nursing Priorities */}
              <div className="bg-green-50/50 rounded-2xl p-6 border border-green-100">
                <h3 className="font-bold text-green-900 mb-4 flex items-center gap-2 text-lg">
                  <Stethoscope size={20} /> 
                  Nursing Priorities
                </h3>
                <ul className="space-y-3">
                  {selectedRhythm.management?.nursing_priorities?.map((priority, i) => (
                    <li key={i} className="flex gap-3 text-gray-800 text-sm bg-white p-3 rounded-lg border border-green-100 shadow-sm">
                      <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs font-bold shrink-0">
                        {i + 1}
                      </div>
                      {priority}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RhythmLessons;