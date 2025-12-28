import { useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useTestStore } from "@/hooks/use-test-store";
import { Layout } from "@/components/Layout";
import { TestTimer } from "@/components/TestTimer";
import { QuestionGrid } from "@/components/QuestionGrid";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight, Flag, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Test() {
  const { 
    questionSet, 
    state, 
    currentQuestionIndex, 
    setCurrentQuestionIndex,
    selectAnswer,
    toggleReview,
    submitTest
  } = useTestStore();
  
  const [, setLocation] = useLocation();

  // Redirect if no test loaded
  useEffect(() => {
    if (!questionSet) {
      setLocation("/");
    }
  }, [questionSet, setLocation]);

  if (!questionSet) return null;

  const currentQuestion = questionSet.questions[currentQuestionIndex];
  const totalQuestions = questionSet.questions.length;
  const progress = ((Object.keys(state.answers).length) / totalQuestions) * 100;
  
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const isFirstQuestion = currentQuestionIndex === 0;
  const selectedOption = state.answers[currentQuestion.id];
  const isMarked = state.markedForReview.includes(currentQuestion.id);

  const handleOptionSelect = (idx: number) => {
    selectAnswer(currentQuestion.id, idx);
  };

  const handleNext = () => {
    if (!isLastQuestion) setCurrentQuestionIndex(currentQuestionIndex + 1);
  };

  const handlePrev = () => {
    if (!isFirstQuestion) setCurrentQuestionIndex(currentQuestionIndex - 1);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      {/* Test Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="font-display font-bold text-slate-900 text-lg truncate max-w-[200px] md:max-w-md">
              {questionSet.title}
            </h1>
            <div className="flex items-center gap-2">
              <Progress value={progress} className="h-1.5 w-24 md:w-40 bg-slate-100" />
              <span className="text-xs text-slate-500 font-medium">
                {Object.keys(state.answers).length}/{totalQuestions} Answered
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <TestTimer />
            <Button 
              variant="default"
              onClick={submitTest}
              className="hidden md:flex bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20"
            >
              Finish Test
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column - Question Grid (Hidden on mobile initially, maybe handled via drawer but keeping simple here) */}
        <div className="hidden lg:block lg:col-span-3 xl:col-span-3">
          <div className="sticky top-24">
            <QuestionGrid />
          </div>
        </div>

        {/* Center Column - Question Area */}
        <div className="lg:col-span-9 xl:col-span-9 flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex-1"
            >
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-10 mb-6">
                <div className="flex items-start justify-between gap-4 mb-6">
                  <span className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-slate-100 text-slate-500 font-bold text-sm shrink-0">
                    {currentQuestionIndex + 1}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleReview(currentQuestion.id)}
                    className={cn(
                      "shrink-0 gap-2 transition-colors",
                      isMarked ? "text-amber-600 bg-amber-50 hover:bg-amber-100" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    <Flag size={16} fill={isMarked ? "currentColor" : "none"} />
                    {isMarked ? "Marked" : "Mark for Review"}
                  </Button>
                </div>
                
                <h2 className="text-2xl md:text-3xl font-medium text-slate-800 leading-relaxed mb-10">
                  {currentQuestion.text}
                </h2>

                <div className="space-y-3">
                  {currentQuestion.options.map((option, idx) => (
                    <div 
                      key={idx}
                      onClick={() => handleOptionSelect(idx)}
                      className={cn(
                        "group relative flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-200",
                        selectedOption === idx 
                          ? "border-primary bg-primary/5 shadow-md shadow-primary/10" 
                          : "border-slate-100 bg-white hover:border-slate-300 hover:bg-slate-50"
                      )}
                    >
                      <div className={cn(
                        "w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center transition-colors",
                        selectedOption === idx ? "border-primary bg-primary" : "border-slate-300 group-hover:border-slate-400"
                      )}>
                        {selectedOption === idx && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
                      </div>
                      <span className={cn(
                        "text-lg",
                        selectedOption === idx ? "text-primary font-medium" : "text-slate-700"
                      )}>
                        {option}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Action Bar */}
          <div className="flex items-center justify-between bg-white/80 backdrop-blur border border-slate-200 rounded-2xl p-4 shadow-sm sticky bottom-4">
            <Button
              variant="ghost"
              onClick={handlePrev}
              disabled={isFirstQuestion}
              className="text-slate-600 hover:text-primary hover:bg-primary/5 pl-2"
            >
              <ChevronLeft className="mr-1 h-5 w-5" /> Previous
            </Button>

            <div className="flex gap-2 lg:hidden">
              {/* Mobile Review Button could go here */}
            </div>

            {isLastQuestion ? (
              <Button 
                onClick={submitTest}
                className="bg-primary hover:bg-primary/90 text-white px-8"
              >
                Submit <CheckCircle className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                className="bg-slate-900 hover:bg-slate-800 text-white pr-2"
              >
                Next <ChevronRight className="ml-1 h-5 w-5" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
