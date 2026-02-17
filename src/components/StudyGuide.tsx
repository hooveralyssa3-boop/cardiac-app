import { useState, useRef, useEffect } from 'react';
import { BookOpen, Activity, Layers, Heart, ListOrdered, ChevronDown, ChevronUp, Lightbulb, TrendingUp, Search, FlaskConical } from 'lucide-react'; // Added icons
import data from '../data.json';
import { IData, IAnatomyPhysiology, IEcgBasic, IRhythmInterpretationStep } from '../types/data'; // Import IData and specific interfaces

const typedData: IData = data as IData; // Cast data to IData

const StudyGuide = () => {
  const [selectedEcgComponent, setSelectedEcgComponent] = useState<IEcgBasic>(typedData.ecg_basics[0]);
  const [expandedStep, setExpandedStep] = useState<number | null>(null); // For 6 Steps interactivity
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      const selectedButton = scrollContainerRef.current.querySelector(
        `button[data-id="${selectedEcgComponent.component}"]`
      ) as HTMLElement;
      if (selectedButton) {
        selectedButton.scrollIntoView({ behavior: 'smooth', inline: 'center' });
      }
    }
  }, [selectedEcgComponent]);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
        <BookOpen className="text-blue-600" />
        Study Guide
      </h1>

      {/* Anatomy & Physiology Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2 flex items-center gap-2">
          <Layers className="text-purple-600" size={24} />
          Anatomy & Physiology
        </h2>
        
        <div className="space-y-8">
          {typedData.anatomy_physiology.map((section: IAnatomyPhysiology, idx: number) => (
            <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-blue-900 mb-2">{section.title}</h3>
              <p className="text-gray-600 mb-6 italic">{section.content}</p>
              
              {/* Render image if available, otherwise display message */}
              {section.image ? (
                <div className="flex justify-center my-8">
                  <img src={section.image} alt={section.title} className="w-full max-w-lg rounded-lg shadow-md border border-gray-200" />
                </div>
              ) : (
                <div className="flex justify-center my-8 text-gray-500 italic">
                    (Diagram for {section.title} will appear here when provided)
                </div>
              )}

              <div className="space-y-4">
                {section.steps.map((step, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-sm">
                      {i + 1}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{step.step}</h4>
                      <p className="text-gray-600 text-sm">{step.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ECG Basics Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2 flex items-center gap-2">
          <Activity className="text-green-600" size={24} />
          ECG Basics: Waves, Intervals, Segments
        </h2>
        
        {/* PQRST Wave Image (always visible) */}
        <div className="mb-8 bg-white p-2 rounded-xl border border-gray-200 shadow-sm text-center">
            <img 
                src="/images/rhythms/pqrst_wave.png" 
                alt="PQRST Wave Components" 
                className="w-full max-w-xl mx-auto rounded-lg shadow-inner object-contain" 
            />
            <p className="text-xs text-gray-400 mt-2">Typical ECG Waveform Components</p>
        </div>

        {/* Horizontal Navigation Menu for ECG Components */}
        <div className="relative group mb-8">
            <div 
                ref={scrollContainerRef}
                className="flex gap-3 overflow-x-auto pb-4 px-1 scrollbar-hide snap-x" 
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {typedData.ecg_basics.map((item: IEcgBasic) => (
                <button
                    key={item.component}
                    data-id={item.component} // For auto-scrolling
                    onClick={() => setSelectedEcgComponent(item)}
                    className={`snap-start shrink-0 px-5 py-3 rounded-xl border font-medium transition-all whitespace-nowrap flex items-center gap-2 ${
                    selectedEcgComponent.component === item.component 
                        ? 'bg-green-600 text-white border-green-600 shadow-md transform scale-105' 
                        : 'bg-white text-gray-700 border-gray-200 hover:border-green-300 hover:bg-green-50'
                    }`}
                >
                    {item.component}
                    {selectedEcgComponent.component === item.component && <Heart size={16} className="text-white ml-1 fill-current" />}
                </button>
                ))}
            </div>
        </div>

        {/* Display Selected ECG Component Content */}
        <div className="space-y-8 animate-in fade-in duration-300">
            <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-gray-900">{selectedEcgComponent.component}</h3>
              </div>
              
              <p className="text-gray-700 font-medium mb-3">{selectedEcgComponent.represents}</p>

              <div className="space-y-3 text-sm text-gray-700">
                <p><strong>Normal Characteristics:</strong> {selectedEcgComponent.normal_characteristics}</p>
                <p><strong>Normal Duration:</strong> {selectedEcgComponent.duration_details}</p>
                <p><strong>Clinical Relevance:</strong> {selectedEcgComponent.clinical_relevance}</p>
                {selectedEcgComponent.abnormal_findings && selectedEcgComponent.abnormal_findings.length > 0 && (
                  <div>
                    <strong className="text-red-600">Abnormal Findings:</strong>
                    <ul className="list-disc list-inside space-y-1 mt-1">
                      {selectedEcgComponent.abnormal_findings.map((finding, i) => (
                        <li key={i}>{finding}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
        </div>
        
        {/* NEW INTERACTIVE SECTION: 6 Steps to Reading a Rhythm */}
        <div className="mt-12 bg-white rounded-2xl p-6 shadow-md border border-gray-100">
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <ListOrdered className="text-indigo-600" size={24} />
            6 Steps to Reading a Rhythm
          </h3>
          <div className="space-y-4">
            {typedData.rhythm_interpretation_steps.map((step: IRhythmInterpretationStep, idx: number) => (
              <div key={idx} className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
                <button 
                  className="w-full flex justify-between items-center p-4 text-left font-semibold text-gray-800 hover:bg-gray-100 transition-colors"
                  onClick={() => setExpandedStep(expandedStep === idx ? null : idx)}
                >
                  <span>{step.step}</span>
                  {expandedStep === idx ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
                
                {expandedStep === idx && (
                  <div className="p-4 pt-0 text-gray-700 text-sm animate-in fade-in slide-in-from-top-2 duration-200">
                    <p className="mb-3">{step.description}</p>
                    
                    {step.example_image && (
                        <div className="my-4 flex justify-center">
                            <img src={step.example_image} alt={`${step.step} Example`} className="max-w-xs rounded-lg shadow-md border border-gray-200" />
                        </div>
                    )}

                    <div className="space-y-3 bg-white p-3 rounded-lg border border-gray-100">
                        <p className="flex items-center gap-2">
                            <Lightbulb size={16} className="text-blue-500 shrink-0" />
                            <strong>Key Focus:</strong> {step.key_focus}
                        </p>
                        <div>
                            <p className="flex items-center gap-2 mb-1">
                                <Search size={16} className="text-purple-500 shrink-0" />
                                <strong>Methods:</strong>
                            </p>
                            <ul className="list-disc list-inside ml-4 space-y-1">
                                {step.methods.map((method, i) => <li key={i}>{method}</li>)}
                            </ul>
                        </div>
                        <p className="flex items-center gap-2">
                            <TrendingUp size={16} className="text-green-500 shrink-0" />
                            <strong>Visual Cues:</strong> {step.visual_cues}
                        </p>
                        <p className="flex items-center gap-2">
                            <FlaskConical size={16} className="text-red-500 shrink-0" />
                            <strong>Implications:</strong> {step.implications}
                        </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </section>
    </div>
  );
};

export default StudyGuide;