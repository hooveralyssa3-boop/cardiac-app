import { useState, useMemo } from 'react';
import { Activity, CheckCircle, XCircle, RefreshCw, Trophy, BookOpen } from 'lucide-react';
import data from '../data.json';
import { IData, IRhythm, IApplicationQuestion } from '../types/data'; // Import IData, IRhythm, IApplicationQuestion
import { RhythmStrip } from './RhythmGenerator';

const typedData: IData = data as IData; // Cast data to IData

// Define explicit types for combined quiz questions
interface RhythmIdentificationQuestion extends IRhythm {
  questionType: 'identification';
}

interface CombinedApplicationQuestion extends IApplicationQuestion {
  questionType: 'application';
  image?: string; // Explicitly define here to help TypeScript resolve the error
}

type QuizQuestion = RhythmIdentificationQuestion | CombinedApplicationQuestion;

// Type guard to determine question type
const isIdentificationQuestion = (question: QuizQuestion): question is RhythmIdentificationQuestion => {
  return question.questionType === 'identification';
};

const MultipleChoiceQuiz = () => {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  // Combine rhythm identification questions and application questions
  const initialQuestionDeck: QuizQuestion[] = useMemo(() => {
    const rhythmQuestions: RhythmIdentificationQuestion[] = typedData.rhythms.map((rhythm: IRhythm) => ({ 
      ...rhythm, 
      questionType: 'identification' 
    }));
    const applicationQuestions: CombinedApplicationQuestion[] = typedData.application_questions.map((appQ: IApplicationQuestion) => ({ 
      ...appQ, 
      questionType: 'application' 
    }));
    
    // Mix them together and shuffle
    return [...rhythmQuestions, ...applicationQuestions].sort(() => 0.5 - Math.random());
  }, []); // Empty dependency array means this runs once

  const [questionDeck, setQuestionDeck] = useState<QuizQuestion[]>(initialQuestionDeck);

  const currentQuestion: QuizQuestion = questionDeck[questionIndex];

  // Generate options for the current question
  const options = useMemo(() => {
    if (isIdentificationQuestion(currentQuestion)) {
      // For identification questions, options are rhythm names
      const distractors = typedData.rhythms
        .filter((r: IRhythm) => r.id !== currentQuestion.id)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
      
      return [...distractors.map((r: IRhythm) => ({ id: r.id, text: r.name })), { id: currentQuestion.id, text: currentQuestion.name }]
        .sort(() => 0.5 - Math.random());
    } else {
      // For application questions, options are directly in the question data
      return currentQuestion.options.map(opt => ({ id: opt.id, text: opt.text }));
    }
  }, [currentQuestion, typedData.rhythms]);

  const handleAnswer = (optionId: string) => {
    if (isAnswered) return;
    
    setSelectedOption(optionId);
    setIsAnswered(true);
    
    const correctAnswerId = isIdentificationQuestion(currentQuestion) 
                            ? currentQuestion.id 
                            : currentQuestion.correct_option_id;

    if (optionId === correctAnswerId) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    setIsAnswered(false);
    setSelectedOption(null);
    
    if (questionIndex < questionDeck.length - 1) {
      setQuestionIndex(prev => prev + 1);
    } else {
      // Restart game: Re-shuffle initial deck
      alert(`Quiz finished! Your score: ${score}/${questionDeck.length}`);
      const newDeck = [...initialQuestionDeck].sort(() => 0.5 - Math.random());
      setQuestionDeck(newDeck);
      setQuestionIndex(0);
      setScore(0);
    }
  };

  const getImagePath = (question: QuizQuestion): string | undefined => {
    if (isIdentificationQuestion(question)) {
      return question.image;
    } else {
      // Here, 'question' is CombinedApplicationQuestion
      const appQuestion = question as CombinedApplicationQuestion; // Explicit cast
      if ((appQuestion as any).image) return (appQuestion as any).image; // Aggressive 'any' cast workaround
      if (appQuestion.related_rhythm_id) {
        // Find image from related rhythm if available
        return typedData.rhythms.find((r: IRhythm) => r.id === appQuestion.related_rhythm_id)?.image;
      }
    }
    return undefined; // No image available
  };

  const isGameOver = isAnswered && questionIndex === questionDeck.length - 1;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Activity className="text-red-600" />
          Cardiac Quiz
        </h1>
        <div className="bg-gray-100 px-4 py-2 rounded-full font-bold text-gray-600 flex items-center gap-2">
          <Trophy size={18} className="text-yellow-500" />
          Score: {score} / {questionDeck.length}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Progress Bar */}
        <div className="w-full bg-gray-100 h-2">
          <div 
            className="bg-red-500 h-2 transition-all duration-300"
            style={{ width: `${((questionIndex + (isAnswered ? 1 : 0)) / questionDeck.length) * 100}%` }}
          />
        </div>

        <div className="p-8">
          <div className="text-center mb-6">
            <span className="text-sm font-semibold text-gray-400 uppercase tracking-widest">
              Question {questionIndex + 1}
            </span>
            <h2 className="text-2xl font-bold text-gray-900 mt-2">
              {isIdentificationQuestion(currentQuestion) ? 'Identify the Rhythm' : currentQuestion.question_text}
            </h2>
          </div>

          {/* Rhythm Strip or Question Image */}
          {getImagePath(currentQuestion) && ( // Use getImagePath to determine if there's an image
            <div className="mb-8 bg-white p-1 rounded-xl border border-gray-200 shadow-inner">
              <RhythmStrip 
                rhythmType={isIdentificationQuestion(currentQuestion) 
                  ? currentQuestion.name 
                  : (currentQuestion.related_rhythm_id ? typedData.rhythms.find((r: IRhythm) => r.id === currentQuestion.related_rhythm_id)?.name || '' : '')
                } 
                imagePath={getImagePath(currentQuestion)} // Use the helper function
                className="h-48 w-full" 
              />
            </div>
          )}

          {/* Options Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            {options.map((option) => {
              let buttonStyle = "bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-700";
              let icon = null;

              const correctAnswerId = isIdentificationQuestion(currentQuestion) 
                                      ? currentQuestion.id 
                                      : currentQuestion.correct_option_id;

              if (isAnswered) {
                if (option.id === correctAnswerId) {
                  buttonStyle = "bg-green-100 border-green-500 text-green-900 ring-1 ring-green-500";
                  icon = <CheckCircle size={20} className="text-green-600" />;
                } else if (option.id === selectedOption) {
                  buttonStyle = "bg-red-100 border-red-500 text-red-900 ring-1 ring-red-500";
                  icon = <XCircle size={20} className="text-red-600" />;
                } else {
                  buttonStyle = "bg-gray-50 border-gray-200 opacity-50";
                }
              } else if (selectedOption === option.id) {
                 buttonStyle = "bg-blue-100 border-blue-500 text-blue-900";
              }

              return (
                <button
                  key={option.id}
                  onClick={() => handleAnswer(option.id)}
                  disabled={isAnswered}
                  className={`p-4 rounded-xl border-2 font-semibold text-left transition-all duration-200 flex items-center justify-between ${buttonStyle}`}
                >
                  {option.text}
                  {icon}
                </button>
              );
            })}
          </div>

          {/* Rationale Display */}
          {isAnswered && (
            <div className="mt-8 pt-6 border-t border-gray-100 animate-in fade-in slide-in-from-bottom-2">
              <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                <BookOpen size={20} /> Rationale
              </h3>
              <p className="text-gray-700">
                {isIdentificationQuestion(currentQuestion) 
                 ? currentQuestion.clinical_info.pathophysiology 
                 : currentQuestion.rationale}
              </p>
            </div>
          )}

          {/* Next Button */}
          {isAnswered && (
            <div className="mt-8 pt-6 border-t border-gray-100 animate-in fade-in slide-in-from-bottom-2">
              <button
                onClick={nextQuestion}
                className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition flex items-center justify-center gap-2 shadow-lg"
              >
                {isGameOver ? <RefreshCw size={20} /> : null}
                {isGameOver ? 'Play Again' : 'Next Question'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MultipleChoiceQuiz;
