import { useTestStore } from "@/hooks/use-test-store";
import { cn } from "@/lib/utils";
import { Check, Flag } from "lucide-react";

export function QuestionGrid() {
  const { questionSet, state, currentQuestionIndex, setCurrentQuestionIndex } = useTestStore();

  if (!questionSet) return null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-fit">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-bold text-slate-900">Navigator</h3>
        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
          {questionSet.questions.length} Questions
        </span>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-4 gap-2">
        {questionSet.questions.map((q, idx) => {
          const isAnswered = state.answers[q.id] !== undefined;
          const isMarked = state.markedForReview.includes(q.id);
          const isCurrent = currentQuestionIndex === idx;

          return (
            <button
              key={q.id}
              onClick={() => setCurrentQuestionIndex(idx)}
              className={cn(
                "relative h-10 w-10 rounded-lg flex items-center justify-center text-sm font-medium transition-all duration-200 hover:scale-105",
                isCurrent && "ring-2 ring-primary ring-offset-2 z-10",
                isMarked
                  ? "bg-amber-100 text-amber-700 border border-amber-200"
                  : isAnswered
                    ? "bg-primary text-white shadow-md shadow-primary/20"
                    : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
              )}
            >
              {idx + 1}
              {isMarked && (
                <div className="absolute -top-1 -right-1">
                  <span className="flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
      
      <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-2 gap-y-2 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <span>Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-amber-100 border border-amber-200" />
          <span>Review</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-slate-50 border border-slate-200" />
          <span>Unseen</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full border-2 border-primary" />
          <span>Current</span>
        </div>
      </div>
    </div>
  );
}
