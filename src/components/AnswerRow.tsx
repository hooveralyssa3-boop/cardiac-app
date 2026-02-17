import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Edit3 } from 'lucide-react';

// Define the types that were previously in PracticeRhythms.tsx
interface InterpretationStepsAnswers {
  rate: string;
  rhythm: string;
  p_wave: string;
  pr_interval: string;
  qrs_duration: string;
  qt_interval: string;
  overall_interpretation: string;
  nursing_action: string;
}

interface PracticeRhythm {
    id: string;
    image: string;
    interpretation_steps_answers: InterpretationStepsAnswers;
}

interface AnswerRowProps {
  label: string;
  field: keyof InterpretationStepsAnswers;
  rhythm: PracticeRhythm;
  userAnswer: string; // Pass the current user answer from parent state
  onAnswerChange: (field: keyof InterpretationStepsAnswers, value: string) => void;
  revealed: boolean;
  expertAnswer: string; // Pass the expert answer directly
}

const compareAnswers = (user: string, expert: string) => {
  return user.trim().toLowerCase() === expert.trim().toLowerCase();
};

const AnswerRow: React.FC<AnswerRowProps> = ({
  label,
  field,
  userAnswer,
  onAnswerChange,
  revealed,
  expertAnswer,
}) => {
  // Use local state for the textarea value
  const [localAnswer, setLocalAnswer] = useState(userAnswer);

  // Update local state if parent's userAnswer prop changes (e.g., on reset)
  useEffect(() => {
    setLocalAnswer(userAnswer);
  }, [userAnswer]);

  const handleLocalChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setLocalAnswer(newValue);
    onAnswerChange(field, newValue); // Lift the state up to the parent
  };

  const isCorrect = compareAnswers(localAnswer, expertAnswer);

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
        <Edit3 size={16} className="mr-2 text-blue-500" />
        {label}:
      </label>
      <textarea
        key={field} // Keep key prop on the textarea
        rows={field === 'overall_interpretation' || field === 'nursing_action' ? 3 : 1}
        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 text-sm"
        value={localAnswer} // Bind to local state
        onChange={handleLocalChange} // Handle local change
        placeholder={`Enter your answer for ${label.toLowerCase()}`}
      />
      {revealed && expertAnswer && (
        <div className="mt-2 text-sm">
          <p className="font-semibold text-gray-800">Expert Answer:</p>
          <div className="bg-gray-100 p-2 rounded-md border border-gray-200 flex items-start gap-2">
            {expertAnswer ? (
              isCorrect ? (
                <CheckCircle size={20} className="text-green-500 shrink-0 mt-0.5" />
              ) : (
                <XCircle size={20} className="text-red-500 shrink-0 mt-0.5" />
              )
            ) : null}
            <span>{expertAnswer || 'No expert answer provided.'}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnswerRow;