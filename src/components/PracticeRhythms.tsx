import { useState, useMemo } from 'react';
import data from '../data.json';
import { HeartPulse, ChevronDown, ChevronUp, RotateCcw, Edit3, CheckCircle, XCircle, Lightbulb, Search, TrendingUp } from 'lucide-react';
import { 
  IData, 
  IPracticeRhythm, 
  IInterpretationStepAnswerMultiChoice, 
  IMultipleChoiceOption,
  IRhythmInterpretationStep
} from '../types/data';

const typedData: IData = data as IData; // Cast data to IData

type PracticeAnswerKey = 'rate' | 'rhythm' | 'p_wave' | 'pr_interval' | 'qrs_duration' | 'qt_interval' | 'overall_interpretation' | 'nursing_action';

interface UserAnswers {
  [rhythmId: string]: {
    [field in PracticeAnswerKey]: string; // Use mapped type for strict keys
  };
}

interface RevealedStepsState {
  [rhythmId: string]: Array<PracticeAnswerKey | 'all'>;
}

const PracticeRhythms = () => {
  const [userAnswers, setUserAnswers] = useState<UserAnswers>(() => {
    const initial: UserAnswers = {};
    typedData.practice_rhythms.forEach(rhythm => {
      initial[rhythm.id] = {
        rate: '', rhythm: '', p_wave: '', pr_interval: '',
        qrs_duration: '', qt_interval: '', overall_interpretation: '', nursing_action: '',
      };
    });
    return initial;
  });

  const [revealedSteps, setRevealedSteps] = useState<RevealedStepsState>({});

  const rhythmInterpretationReminders = useMemo(() => {
    return typedData.rhythm_interpretation_steps.reduce((acc, stepData) => {
      // Normalize step names for lookup
      let fieldName: PracticeAnswerKey | '' = '';
      if (stepData.step.includes('Heart Rate')) fieldName = 'rate';
      else if (stepData.step.includes('Heart Rhythm')) fieldName = 'rhythm';
      else if (stepData.step.includes('P Waves')) fieldName = 'p_wave';
      else if (stepData.step.includes('PR Interval')) fieldName = 'pr_interval';
      else if (stepData.step.includes('QRS Duration')) fieldName = 'qrs_duration';
      else if (stepData.step.includes('QT Interval')) fieldName = 'qt_interval';
      // 'overall_interpretation' and 'nursing_action' don't have direct step data, so they'll be undefined here

      if (fieldName) {
        acc[fieldName] = stepData;
      }
      return acc;
    }, {} as Partial<Record<PracticeAnswerKey, IRhythmInterpretationStep>>);
  }, []);

  const handleUserAnswerChange = (rhythmId: string, field: PracticeAnswerKey, value: string) => {
    setUserAnswers(prevAnswers => ({
      ...prevAnswers,
      [rhythmId]: {
        ...prevAnswers[rhythmId],
        [field]: value,
      },
    }));
  };

  const resetUserAnswers = (rhythmId: string) => {
    setUserAnswers(prevAnswers => ({
      ...prevAnswers,
      [rhythmId]: {
        rate: '', rhythm: '', p_wave: '', pr_interval: '',
        qrs_duration: '', qt_interval: '', overall_interpretation: '', nursing_action: '',
      },
    }));
    setRevealedSteps(prev => ({
      ...prev,
      [rhythmId]: []
    }));
  };

  const toggleRevealStep = (rhythmId: string, field: PracticeAnswerKey) => {
    setRevealedSteps(prev => {
      const currentRevealed = prev[rhythmId] || [];
      if (currentRevealed.includes(field)) {
        return { ...prev, [rhythmId]: currentRevealed.filter(f => f !== field) };
      } else {
        return { ...prev, [rhythmId]: [...currentRevealed, field] };
      }
    });
  };

  const toggleRevealAll = (rhythmId: string) => {
    setRevealedSteps(prev => {
      const currentRevealed = prev[rhythmId] || [];
      if (currentRevealed.includes('all')) {
        return { ...prev, [rhythmId]: [] }; // Hide all
      } else {
        return {
          ...prev,
          [rhythmId]: ['rate', 'rhythm', 'p_wave', 'pr_interval', 'qrs_duration', 'qt_interval', 'overall_interpretation', 'nursing_action', 'all'] as Array<PracticeAnswerKey | 'all'> // Explicitly cast the array
        };
      }
    });
  };

  const compareAnswers = (userSelectedId: string, correctOptionId: string) => {
    return userSelectedId === correctOptionId;
  };

  const AnswerRow = ({ label, field, rhythm }: { label: string; field: PracticeAnswerKey; rhythm: IPracticeRhythm; }) => {
    const stepData: IInterpretationStepAnswerMultiChoice = rhythm.interpretation_steps_answers[field];
    const userAnswerId = userAnswers[rhythm.id]?.[field] || '';
    
    const isRevealed = revealedSteps[rhythm.id]?.includes('all') || revealedSteps[rhythm.id]?.includes(field);
    const isCorrect = compareAnswers(userAnswerId, stepData.correct_id);

    // Get reminder for this step using the normalized field name
    const reminder = rhythmInterpretationReminders[field]; 
    
    return (
      <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 mb-4">
        <label className="block text-sm font-bold text-gray-800 mb-2 flex items-center">
          <Edit3 size={16} className="mr-2 text-blue-500 shrink-0" />
          {label}:
        </label>

        {/* Reminders section */}
        {reminder && (
          <div className="bg-blue-50 p-3 rounded-md border border-blue-200 text-blue-800 text-xs mb-3">
            <p className="font-semibold flex items-center gap-1 mb-1">
              <Lightbulb size={14} /> Focus: {reminder.key_focus}
            </p>
            {/* Always show methods and cues for the active step */}
            <>
                <p className="flex items-center gap-1 mb-1">
                    <Search size={14} /> Methods: {reminder.methods.join(', ')}
                </p>
                <p className="flex items-center gap-1">
                    <TrendingUp size={14} /> Cues: {reminder.visual_cues}
                </p>
            </>
          </div>
        )}

        <div className="space-y-2">
          {stepData.options.map((option: IMultipleChoiceOption) => (
            <div key={option.id} className="flex items-center">
              <input
                type="radio"
                id={`${rhythm.id}-${field}-${option.id}`}
                name={`${rhythm.id}-${field}`}
                value={option.id}
                checked={userAnswerId === option.id}
                onChange={() => handleUserAnswerChange(rhythm.id, field, option.id)}
                className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"
              />
              <label htmlFor={`${rhythm.id}-${field}-${option.id}`} className="ml-2 block text-sm text-gray-700">
                {option.text}
              </label>
            </div>
          ))}
        </div>

        <div className="flex justify-end mt-3">
          <button
            onClick={() => toggleRevealStep(rhythm.id, field)}
            className="text-xs text-blue-600 hover:text-blue-800 focus:outline-none flex items-center gap-1"
          >
            {isRevealed ? (
              <>
                <ChevronUp size={14} /> Hide Answer
              </>
            ) : (
              <>
                <ChevronDown size={14} /> Reveal Answer
              </>
            )}
          </button>
        </div>
        
        {isRevealed && (
          <div className="mt-3 text-sm border-t border-gray-200 pt-3">
            <p className="font-semibold text-gray-800">Expert Answer:</p>
            <div className="bg-gray-100 p-2 rounded-md border border-gray-200 flex items-start gap-2">
              {stepData.correct_id ? (
                isCorrect ? (
                  <CheckCircle size={20} className="text-green-500 shrink-0 mt-0.5" />
                ) : (
                  <XCircle size={20} className="text-red-500 shrink-0 mt-0.5" />
                )
              ) : null}
              <span>
                {stepData.options.find(opt => opt.id === stepData.correct_id)?.text || 'No expert answer provided.'}
              </span>
            </div>
            {isRevealed && stepData.correct_rationale && (
              <div className="mt-2 text-xs text-green-700">
                  <p className="font-semibold mb-1">Rationale:</p>
                  <p>{stepData.correct_rationale}</p>
              </div>
            )}
             {isRevealed && !isCorrect && userAnswerId && stepData.options.find(opt => opt.id === userAnswerId)?.rationale_for_distractor && (
              <div className="mt-2 text-xs text-red-700">
                  <p className="font-semibold mb-1">Your Answer Rationale:</p>
                  <p>{stepData.options.find(opt => opt.id === userAnswerId)?.rationale_for_distractor}</p>
              </div>
            )}
            {isRevealed && reminder && ( // Show full reminder details if revealed
                <div className="mt-2 text-xs text-blue-700">
                    <p className="font-semibold mb-1">Full Reminder Details:</p>
                    <p><strong>Description:</strong> {reminder.description}</p>
                    <p><strong>Implications:</strong> {reminder.implications}</p>
                </div>
            )}
          </div>
        )}
      </div>
    );
  };


  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
        <HeartPulse className="text-pink-600" />
        Rhythm Practice Lab
      </h1>

      <p className="text-gray-700 mb-8">
        Work through these practice rhythms using the 6-step method. Select your interpretation for each step, then click "Reveal Answer" for individual feedback or "Reveal All" to see the complete expert interpretation.
      </p>

      <div className="space-y-8">
        {typedData.practice_rhythms.map((rhythm: IPracticeRhythm) => (
          <div key={rhythm.id} className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              {rhythm.name}
            </h2>
            
            <div className="flex justify-center mb-6">
              <img 
                src={rhythm.image} 
                alt={`ECG Rhythm: ${rhythm.name}`} 
                className="max-w-full h-auto rounded-lg shadow-sm border border-gray-200"
              />
            </div>

            <div className="space-y-4 mb-6">
              <AnswerRow 
                label="Rate" 
                field="rate" 
                rhythm={rhythm} 
              />
              <AnswerRow 
                label="Rhythm" 
                field="rhythm" 
                rhythm={rhythm} 
              />
              <AnswerRow 
                label="P Wave" 
                field="p_wave" 
                rhythm={rhythm} 
              />
              <AnswerRow 
                label="PR Interval" 
                field="pr_interval" 
                rhythm={rhythm} 
              />
              <AnswerRow 
                label="QRS Duration" 
                field="qrs_duration" 
                rhythm={rhythm} 
              />
              <AnswerRow 
                label="QT Interval" 
                field="qt_interval" 
                rhythm={rhythm} 
              />
              <AnswerRow 
                label="Overall Interpretation" 
                field="overall_interpretation" 
                rhythm={rhythm} 
              />
              <AnswerRow 
                label="Nursing Action" 
                field="nursing_action" 
                rhythm={rhythm} 
              />
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => toggleRevealAll(rhythm.id)}
                className="flex-1 flex items-center justify-center bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
              >
                {revealedSteps[rhythm.id]?.includes('all') ? (
                  <>
                    <ChevronUp className="mr-2" size={20} /> Hide All
                  </>
                ) : (
                  <>
                    <ChevronDown className="mr-2" size={20} /> Reveal All
                  </>
                )}
              </button>
              <button
                onClick={() => resetUserAnswers(rhythm.id)}
                className="flex-none flex items-center bg-gray-200 text-gray-700 font-semibold py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-50"
                title="Reset Answers"
              >
                <RotateCcw size={20} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PracticeRhythms;