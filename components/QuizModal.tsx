
import React, { useState, useEffect } from 'react';
import { QuizQuestion } from '../types';
import { generateQuiz } from '../geminiService';

interface QuizModalProps {
  skill: string;
  taskTitle: string;
  taskDescription: string;
  onComplete: (success: boolean) => void;
  onClose: () => void;
}

const QuizModal: React.FC<QuizModalProps> = ({ skill, taskTitle, taskDescription, onComplete, onClose }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const q = await generateQuiz(skill, taskTitle, taskDescription);
        setQuestions(q);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [skill, taskTitle, taskDescription]);

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setIsCorrect(null);
    } else {
      setShowResult(true);
    }
  };

  const handleAnswer = (idx: number) => {
    if (isCorrect !== null) return;
    setSelectedOption(idx);
    const correct = idx === questions[currentIndex].correctIndex;
    setIsCorrect(correct);
    if (correct) setScore(score + 1);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center">
          <div className="animate-spin h-8 w-8 text-indigo-600 mx-auto mb-4 border-4 border-indigo-200 border-t-indigo-600 rounded-full"></div>
          <p className="font-semibold text-gray-700">AI is generating your quiz...</p>
        </div>
      </div>
    );
  }

  if (showResult) {
    const passed = score >= Math.ceil(questions.length * 0.6);
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
          <div className="text-5xl mb-4">{passed ? '🎉' : '📚'}</div>
          <h2 className="text-2xl font-bold mb-2">{passed ? 'Passed!' : 'Keep Studying'}</h2>
          <p className="text-gray-500 mb-6">You scored {score} out of {questions.length}</p>
          <div className="flex flex-col gap-3">
            <button 
              onClick={() => onComplete(passed)}
              className={`py-3 px-6 rounded-xl font-bold text-white transition-all shadow-md ${passed ? 'bg-green-600 hover:bg-green-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
            >
              {passed ? 'Mark Task Completed' : 'Try Again Later'}
            </button>
            <button onClick={onClose} className="py-2 text-gray-400 hover:text-gray-600 font-medium">
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <span className="text-xs font-bold text-indigo-600 tracking-wider uppercase">Question {currentIndex + 1} of {questions.length}</span>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          <h3 className="text-xl font-bold text-gray-900 mb-6">{currentQ.question}</h3>
          
          <div className="space-y-3">
            {currentQ.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleAnswer(i)}
                disabled={isCorrect !== null}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                  selectedOption === i 
                    ? (i === currentQ.correctIndex ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50')
                    : (isCorrect !== null && i === currentQ.correctIndex ? 'border-green-500 bg-green-50' : 'border-gray-100 hover:border-indigo-200 hover:bg-indigo-50')
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className={`font-medium ${selectedOption === i ? 'text-gray-900' : 'text-gray-700'}`}>{opt}</span>
                  {selectedOption === i && (
                    <span>{i === currentQ.correctIndex ? '✅' : '❌'}</span>
                  )}
                </div>
              </button>
            ))}
          </div>

          {isCorrect !== null && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-xl">
              <p className="text-sm text-blue-800"><span className="font-bold">Explanation:</span> {currentQ.explanation}</p>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-100 bg-gray-50 text-right">
          <button
            onClick={handleNext}
            disabled={isCorrect === null}
            className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50"
          >
            {currentIndex === questions.length - 1 ? 'Finish' : 'Next Question'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizModal;
