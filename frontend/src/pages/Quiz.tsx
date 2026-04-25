import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, ArrowRight, RefreshCcw } from 'lucide-react';
import clsx from 'clsx';
import { fetchJson } from '../lib/api';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer_index: number;
  explanation: string;
}

interface QuizPayload {
  questions: QuizQuestion[];
}

const Quiz = () => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchJson<QuizPayload>('/api/data/quiz')
      .then((data: QuizPayload) => {
        setQuestions(data.questions);
        setError(null);
      })
      .catch((error) => {
        console.error('Failed to load quiz questions:', error);
        setError('Training modules are unavailable until the backend is reachable.');
      });
  }, []);

  const handleSelect = (idx: number) => {
    if (!questions.length) return;
    if (selected !== null) return;
    setSelected(idx);
    if (idx === questions[currentQ].answer_index) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(c => c + 1);
      setSelected(null);
    } else {
      setShowResult(true);
    }
  };

  const resetQuiz = () => {
    setCurrentQ(0);
    setSelected(null);
    setScore(0);
    setShowResult(false);
  };

  if (!questions.length) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <div className="scifi-panel p-8 text-center font-mono text-primary/80 uppercase tracking-wider">
          {error ?? 'Loading training modules...'}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8">
      <header className="mb-12 text-center relative">
        <div className="absolute left-1/2 -top-10 w-64 h-64 bg-primary/10 rounded-full mix-blend-screen filter blur-[80px] -translate-x-1/2 pointer-events-none"></div>
        <h1 className="text-4xl md:text-5xl font-black font-mono tracking-widest mb-4 text-transparent bg-clip-text bg-gradient-to-r from-primary to-primaryHighlight relative z-10 animate-glitch uppercase">Training Modules_</h1>
        <p className="text-primary/70 text-lg font-mono uppercase relative z-10">&gt; Test your knowledge on nuclear geopolitics and history.</p>
      </header>

      <AnimatePresence mode="wait">
        {!showResult ? (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="scifi-panel p-8"
          >
            <div className="flex justify-between items-center mb-6 text-sm font-mono text-primary/70 uppercase tracking-widest border-b border-primary/20 pb-4">
              <span>&gt; Question {currentQ + 1} of {questions.length}</span>
              <span>&gt; Score: {score}</span>
            </div>

            <h2 className="text-2xl font-black font-mono text-white mb-6 uppercase tracking-wider">
              {questions[currentQ].question}
            </h2>

            <div className="space-y-3 mb-8">
              {questions[currentQ].options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelect(idx)}
                  className={clsx(
                    "w-full text-left p-4 rounded-none border transition-all duration-200 font-mono uppercase",
                    selected === null 
                      ? "border-primary/20 hover:border-primary/80 hover:bg-primary/5 text-textMuted hover:text-primary shadow-[inset_0_0_10px_rgba(0,240,255,0)] hover:shadow-[inset_0_0_15px_rgba(0,240,255,0.1)]" 
                      : idx === questions[currentQ].answer_index
                        ? "border-primary bg-primary/20 text-primary shadow-[0_0_15px_rgba(0,240,255,0.3)]"
                        : selected === idx
                          ? "border-accent bg-accent/20 text-accent shadow-[0_0_15px_rgba(255,0,60,0.3)]"
                          : "border-white/5 opacity-30 text-textMuted"
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>

            {selected !== null && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-6 p-4 rounded-none bg-primary/5 border-l-4 border-primary shadow-[inset_10px_0_20px_rgba(0,240,255,0.05)]"
              >
                <p className="text-sm text-primary/80 font-mono uppercase">
                  <span className="text-primary font-bold">Fact: </span>
                  {questions[currentQ].explanation}
                </p>
              </motion.div>
            )}

            <div className="flex justify-end">
              <button
                onClick={nextQuestion}
                disabled={selected === null}
                className="neo-button flex items-center gap-2"
              >
                {currentQ === questions.length - 1 ? 'Finish' : 'Next'}
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="scifi-panel p-12 text-center relative"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none"></div>
            <div className="w-24 h-24 mx-auto bg-primary/20 border border-primary text-primary rounded-none flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(0,240,255,0.4)] relative">
              <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-primary"></div>
              <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-primary"></div>
              <Trophy className="w-12 h-12" />
            </div>
            <h2 className="text-4xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-white to-primary mb-3 relative z-10 animate-pulse-glow uppercase">Simulation Complete_</h2>
            <p className="text-xl text-primary/70 mb-10 font-mono uppercase relative z-10">
              Score: <span className="text-primary font-bold">{score}</span> / {questions.length}
            </p>
            <button
              onClick={resetQuiz}
              className="neo-button inline-flex items-center gap-2 relative z-10"
            >
              <RefreshCcw className="w-5 h-5" />
              Retake Module
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Quiz;
