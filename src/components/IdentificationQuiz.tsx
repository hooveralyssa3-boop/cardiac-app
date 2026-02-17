import { useState, useMemo } from 'react';
import { Activity, CheckCircle, XCircle, RefreshCw, Trophy, BookOpen } from 'lucide-react';
import data from '../data.json';
import { IData, IRhythm } from '../types/data'; // Import IData and IRhythm
import { RhythmStrip } from './RhythmGenerator';

const typedData: IData = data as IData; // Cast data to IData

const IdentificationQuiz = () => {
  // Use a shuffled deck of only rhythm identification questions
  const initialQuestionDeck = useMemo(() => 
    [...typedData.rhythms].sort(() => 0.5 - Math.random()) as IRhythm[]
  , []);

  const [questionDeck, setQuestionDeck] = useState<IRhythm[]>(initialQuestionDeck);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const currentQuestion: IRhythm = questionDeck[questionIndex];

  // Generate options for the current question (rhythm names)
  const options = useMemo(() => {
    // Get 3 random distractors that are NOT the current answer
    const distractors = typedData.rhythms
      .filter((r: IRhythm) => r.id !== currentQuestion.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    
    // Combine and shuffle
    return [...distractors.map((r: IRhythm) => ({ id: r.id, text: r.name })), { id: currentQuestion.id, text: currentQuestion.name }]
      .sort(() => 0.5 - Math.random());
  }, [currentQuestion, typedData.rhythms]);

  const handleAnswer = (optionId: string) => {
    if (isAnswered) return;
    
    setSelectedOption(optionId);
    setIsAnswered(true);
    
    if (optionId === currentQuestion.id) {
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
      const newDeck = [...initialQuestionDeck].sort(() => 0.5 - Math.random());
      setQuestionDeck(newDeck);
      setQuestionIndex(0);
      setScore(0);
    }
  };

  const isGameOver = isAnswered && questionIndex === questionDeck.length - 1;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Activity className="text-red-600" />
          Rhythm Identification Quiz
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
            <h2 className="text-2xl font-bold text-gray-900 mt-2">Identify the Rhythm</h2>
          </div>

          {/* Rhythm Strip */}
          <div className="mb-8 bg-white p-1 rounded-xl border border-gray-200 shadow-inner">
            <RhythmStrip 
              rhythmType={currentQuestion.name} 
              imagePath={currentQuestion.image}
              className="h-48 w-full" 
            />
          </div>

          {/* Options Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            {options.map((option) => {
              let buttonStyle = "bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-700";
              let icon = null;

              const correctAnswerId = currentQuestion.id;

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
                {currentQuestion.clinical_info.pathophysiology}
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

export default IdentificationQuiz;
