import { useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { useTestStore } from "@/hooks/use-test-store";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { CheckCircle, XCircle, RotateCcw, AlertTriangle, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function Results() {
  const { questionSet, state, resetTest } = useTestStore();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!questionSet || !state.isComplete) {
      setLocation("/");
    }
  }, [questionSet, state, setLocation]);

  const results = useMemo(() => {
    if (!questionSet) return null;
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;

    const details = questionSet.questions.map(q => {
      const userAnswer = state.answers[q.id];
      const isCorrect = userAnswer === q.correctOption;
      const isSkipped = userAnswer === undefined;

      if (isCorrect) correct++;
      else if (isSkipped) unattempted++;
      else incorrect++;

      return {
        ...q,
        userAnswer,
        isCorrect,
        isSkipped
      };
    });

    const score = Math.round((correct / questionSet.questions.length) * 100);
    const passed = score >= (questionSet.passingScore || 50);

    return { correct, incorrect, unattempted, score, passed, details };
  }, [questionSet, state]);

  if (!results || !questionSet) return null;

  const chartData = [
    { name: "Correct", value: results.correct, color: "hsl(142, 76%, 36%)" }, // Green
    { name: "Incorrect", value: results.incorrect, color: "hsl(0, 84%, 60%)" }, // Red
    { name: "Skipped", value: results.unattempted, color: "hsl(215, 16%, 47%)" }, // Gray
  ].filter(d => d.value > 0);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid md:grid-cols-2 gap-8 mb-12"
        >
          {/* Score Card */}
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl shadow-slate-200/50 flex flex-col items-center justify-center text-center relative overflow-hidden">
             {/* Decorative blob */}
            <div className={cn(
              "absolute top-0 w-full h-2 bg-gradient-to-r",
              results.passed ? "from-green-400 to-emerald-600" : "from-red-400 to-rose-600"
            )} />

            <h2 className="text-lg font-medium text-slate-500 uppercase tracking-widest mb-2">Total Score</h2>
            <div className="text-6xl font-display font-bold text-slate-900 mb-4">
              {results.score}%
            </div>
            <div className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-8",
              results.passed ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            )}>
              {results.passed ? <CheckCircle size={18} /> : <XCircle size={18} />}
              {results.passed ? "PASSED" : "FAILED"}
            </div>

            <div className="w-full h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 text-xs font-medium text-slate-500 mt-4">
              {chartData.map(item => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}: {item.value}
                </div>
              ))}
            </div>
          </div>

          {/* Summary Card */}
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl shadow-slate-200/50 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-display font-bold text-slate-900 mb-6">Performance Summary</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                  <span className="text-slate-600">Total Questions</span>
                  <span className="font-bold text-slate-900">{questionSet.questions.length}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
                  <span className="text-green-700">Correct Answers</span>
                  <span className="font-bold text-green-800">{results.correct}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl">
                  <span className="text-red-700">Incorrect Answers</span>
                  <span className="font-bold text-red-800">{results.incorrect}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                  <span className="text-slate-600">Time Taken</span>
                  <span className="font-bold text-slate-900">
                    {Math.floor((questionSet.durationMinutes * 60 - state.timeRemaining) / 60)} min
                  </span>
                </div>
              </div>
            </div>
            
            <Button 
              onClick={resetTest}
              className="w-full mt-8 h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-lg"
            >
              <RotateCcw className="mr-2 h-4 w-4" /> Take New Test
            </Button>
          </div>
        </motion.div>

        {/* Detailed Review */}
        <div className="space-y-6">
          <h3 className="text-xl font-display font-bold text-slate-900">Detailed Review</h3>
          {results.details.map((item, idx) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className={cn(
                "bg-white rounded-2xl border p-6 transition-all hover:shadow-md",
                item.isCorrect ? "border-green-200" : item.isSkipped ? "border-slate-200" : "border-red-200"
              )}
            >
              <div className="flex gap-4">
                <div className="shrink-0 pt-1">
                  {item.isCorrect ? (
                    <CheckCircle className="text-green-500 w-6 h-6" />
                  ) : item.isSkipped ? (
                    <AlertTriangle className="text-slate-400 w-6 h-6" />
                  ) : (
                    <XCircle className="text-red-500 w-6 h-6" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold text-slate-400">Q{idx + 1}</span>
                    <span className={cn(
                      "text-xs font-bold px-2 py-0.5 rounded uppercase",
                      item.isCorrect ? "bg-green-100 text-green-700" : item.isSkipped ? "bg-slate-100 text-slate-600" : "bg-red-100 text-red-700"
                    )}>
                      {item.isCorrect ? "Correct" : item.isSkipped ? "Skipped" : "Incorrect"}
                    </span>
                  </div>
                  <p className="text-lg text-slate-900 font-medium mb-4">{item.text}</p>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    {item.options.map((option, optIdx) => {
                      const isSelected = item.userAnswer === optIdx;
                      const isCorrectAnswer = item.correctOption === optIdx;
                      
                      let style = "border-slate-200 bg-slate-50 text-slate-500";
                      if (isCorrectAnswer) style = "border-green-500 bg-green-50 text-green-800 font-medium ring-1 ring-green-500";
                      else if (isSelected && !isCorrectAnswer) style = "border-red-500 bg-red-50 text-red-800 font-medium ring-1 ring-red-500";

                      return (
                        <div 
                          key={optIdx} 
                          className={cn("p-3 rounded-lg border text-sm flex items-center justify-between", style)}
                        >
                          <span>{option}</span>
                          {isCorrectAnswer && <CheckCircle size={14} className="text-green-600" />}
                          {isSelected && !isCorrectAnswer && <XCircle size={14} className="text-red-600" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
