import { useEffect } from "react";
import { Layout } from "@/components/Layout";
import { FileUpload } from "@/components/FileUpload";
import { useTestStore } from "@/hooks/use-test-store";
import { useSampleTest } from "@/hooks/use-sample-test";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookCheck, History, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const { loadTest, hasActiveTest, resetTest } = useTestStore();
  const { data: sampleTest, refetch: fetchSample, isFetching } = useSampleTest();
  const { toast } = useToast();

  // If we have a stored test, allow user to resume or discard
  useEffect(() => {
    if (sampleTest) {
      loadTest(sampleTest);
    }
  }, [sampleTest, loadTest]);

  const handleSampleClick = async () => {
    try {
      await fetchSample();
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to load sample test. Please check your connection.",
        variant: "destructive",
      });
    }
  };

  if (hasActiveTest) {
    return (
      <Layout>
        <div className="max-w-xl mx-auto mt-20 px-4 text-center">
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl shadow-slate-200/50">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mx-auto mb-6">
              <History size={32} />
            </div>
            <h2 className="text-2xl font-bold font-display mb-2">Resume Session?</h2>
            <p className="text-slate-500 mb-8">
              We found an active test session saved on this device. Would you like to continue where you left off?
            </p>
            <div className="grid grid-cols-2 gap-4">
              <Button 
                variant="outline" 
                onClick={resetTest}
                className="h-12 rounded-xl text-slate-600 hover:text-slate-900 border-slate-200"
              >
                Discard & New
              </Button>
              <Button 
                onClick={() => window.location.href = "/test"}
                className="h-12 rounded-xl bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/25"
              >
                Resume Test <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-blue-50 to-transparent rounded-full blur-3xl opacity-50 pointer-events-none" />
        
        <div className="relative max-w-4xl mx-auto pt-20 pb-16 px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-full px-4 py-1.5 shadow-sm mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Sparkles size={14} className="text-amber-500 fill-amber-500" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Offline Capable & Secure
            </span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-display font-bold text-slate-900 mb-6 tracking-tight leading-tight animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
            Testing made <span className="text-primary relative inline-block">
              simple
              <svg className="absolute w-full h-3 -bottom-1 left-0 text-primary/20" viewBox="0 0 100 10" preserveAspectRatio="none">
                <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
              </svg>
            </span> for everyone.
          </h1>
          
          <p className="text-xl text-slate-500 mb-12 max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            Load your question set and start testing instantly. No internet connection required after initial load. Results are calculated locally.
          </p>

          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-10 duration-700 delay-300">
            {/* Upload Option */}
            <div className="bg-white p-2 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
              <FileUpload onUpload={loadTest} />
            </div>

            {/* Sample Option */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl shadow-slate-200/50 flex flex-col items-center justify-center text-center hover:border-primary/20 transition-all duration-300">
              <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center text-secondary-foreground mb-4">
                <BookCheck size={32} />
              </div>
              <h3 className="text-lg font-bold font-display text-slate-900 mb-2">Try a Sample Test</h3>
              <p className="text-slate-500 text-sm mb-6">
                See how it works with a pre-loaded general knowledge test.
              </p>
              <Button 
                onClick={handleSampleClick} 
                disabled={isFetching}
                className="w-full h-12 rounded-xl bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-900/10"
              >
                {isFetching ? "Loading..." : "Load Sample Test"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
