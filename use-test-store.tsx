import React, { createContext, useContext, useEffect, useState } from "react";
import { type QuestionSet, type TestState } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

// Defines the shape of our context
interface TestContextType {
  // Data
  questionSet: QuestionSet | null;
  state: TestState;
  
  // Actions
  loadTest: (set: QuestionSet) => void;
  selectAnswer: (questionId: string, optionIndex: number) => void;
  toggleReview: (questionId: string) => void;
  submitTest: () => void;
  resetTest: () => void;
  tick: () => void; // Timer tick
  
  // Computed
  currentQuestionIndex: number;
  setCurrentQuestionIndex: (idx: number) => void;
  hasActiveTest: boolean;
}

const STORAGE_KEY = 'cbt_test_session';
const STATE_KEY = 'cbt_test_state';

const initialState: TestState = {
  answers: {},
  markedForReview: [],
  timeRemaining: 0,
  isComplete: false,
  startedAt: new Date().toISOString(),
};

const TestContext = createContext<TestContextType | undefined>(undefined);

export function TestProvider({ children }: { children: React.ReactNode }) {
  const [questionSet, setQuestionSet] = useState<QuestionSet | null>(null);
  const [state, setState] = useState<TestState>(initialState);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Load from local storage on mount
  useEffect(() => {
    try {
      const storedSet = localStorage.getItem(STORAGE_KEY);
      const storedState = localStorage.getItem(STATE_KEY);

      if (storedSet && storedState) {
        const parsedSet = JSON.parse(storedSet);
        const parsedState = JSON.parse(storedState);
        setQuestionSet(parsedSet);
        setState(parsedState);
      }
    } catch (e) {
      console.error("Failed to load session", e);
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STATE_KEY);
    }
  }, []);

  // Persist state changes
  useEffect(() => {
    if (questionSet) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(questionSet));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [questionSet]);

  useEffect(() => {
    if (questionSet) { // Only save state if we have a test loaded
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } else {
      localStorage.removeItem(STATE_KEY);
    }
  }, [state, questionSet]);

  const loadTest = (set: QuestionSet) => {
    setQuestionSet(set);
    setState({
      answers: {},
      markedForReview: [],
      timeRemaining: set.durationMinutes * 60,
      isComplete: false,
      startedAt: new Date().toISOString(),
    });
    setCurrentQuestionIndex(0);
    setLocation("/test");
    toast({
      title: "Test Started",
      description: `You have ${set.durationMinutes} minutes to complete ${set.questions.length} questions.`,
    });
  };

  const selectAnswer = (questionId: string, optionIndex: number) => {
    if (state.isComplete) return;
    setState(prev => ({
      ...prev,
      answers: { ...prev.answers, [questionId]: optionIndex }
    }));
  };

  const toggleReview = (questionId: string) => {
    if (state.isComplete) return;
    setState(prev => {
      const isMarked = prev.markedForReview.includes(questionId);
      return {
        ...prev,
        markedForReview: isMarked
          ? prev.markedForReview.filter(id => id !== questionId)
          : [...prev.markedForReview, questionId]
      };
    });
  };

  const submitTest = () => {
    setState(prev => ({ ...prev, isComplete: true }));
    setLocation("/results");
  };

  const resetTest = () => {
    setQuestionSet(null);
    setState(initialState);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STATE_KEY);
    setLocation("/");
  };

  const tick = () => {
    if (state.isComplete || !questionSet) return;
    
    setState(prev => {
      if (prev.timeRemaining <= 0) {
        return { ...prev, isComplete: true, timeRemaining: 0 };
      }
      return { ...prev, timeRemaining: prev.timeRemaining - 1 };
    });
  };

  // Auto-submit effect inside the tick logic mostly, but we can watch state here too
  useEffect(() => {
    if (state.timeRemaining === 0 && questionSet && !state.isComplete) {
      submitTest();
      toast({
        title: "Time's Up!",
        description: "Your test has been automatically submitted.",
        variant: "destructive",
      });
    }
  }, [state.timeRemaining, state.isComplete, questionSet]);

  return (
    <TestContext.Provider value={{
      questionSet,
      state,
      loadTest,
      selectAnswer,
      toggleReview,
      submitTest,
      resetTest,
      tick,
      currentQuestionIndex,
      setCurrentQuestionIndex,
      hasActiveTest: !!questionSet
    }}>
      {children}
    </TestContext.Provider>
  );
}

export function useTestStore() {
  const context = useContext(TestContext);
  if (!context) {
    throw new Error("useTestStore must be used within a TestProvider");
  }
  return context;
}
