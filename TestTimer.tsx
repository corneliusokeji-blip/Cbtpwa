import { useEffect } from "react";
import { useTestStore } from "@/hooks/use-test-store";
import { Clock, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export function TestTimer() {
  const { state, tick } = useTestStore();
  const { timeRemaining } = state;

  useEffect(() => {
    const timer = setInterval(() => {
      tick();
    }, 1000);
    return () => clearInterval(timer);
  }, [tick]);

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const isLow = timeRemaining < 300; // Less than 5 mins

  return (
    <div className={cn(
      "flex items-center gap-2 px-4 py-2 rounded-xl border font-mono font-medium transition-colors shadow-sm",
      isLow 
        ? "bg-red-50 text-red-600 border-red-200 animate-pulse" 
        : "bg-white text-slate-700 border-slate-200"
    )}>
      {isLow ? <AlertTriangle size={18} /> : <Clock size={18} />}
      <span className="text-lg tabular-nums">
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </span>
    </div>
  );
}
