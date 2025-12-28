import { useRef, useState } from "react";
import { Upload, FileJson, AlertCircle, Loader2 } from "lucide-react";
import { questionSetSchema, type QuestionSet } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { z } from "zod";

interface FileUploadProps {
  onUpload: (data: QuestionSet) => void;
}

export function FileUpload({ onUpload }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFile = async (file: File) => {
    if (!file) return;
    
    setIsParsing(true);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      
      // Validate with Zod
      const result = questionSetSchema.safeParse(json);
      
      if (!result.success) {
        console.error(result.error);
        throw new Error("Invalid question set format. Please check the schema.");
      }
      
      onUpload(result.data);
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : "Could not parse file",
        variant: "destructive",
      });
    } finally {
      setIsParsing(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div
      onClick={() => fileInputRef.current?.click()}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        "group relative overflow-hidden rounded-2xl border-2 border-dashed p-12 text-center transition-all duration-300 cursor-pointer",
        isDragging 
          ? "border-primary bg-primary/5 scale-[1.02]" 
          : "border-slate-200 bg-slate-50/50 hover:border-primary/50 hover:bg-slate-50"
      )}
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".json"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
      
      <div className="flex flex-col items-center gap-4">
        <div className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center transition-colors shadow-sm",
          isDragging ? "bg-primary text-white" : "bg-white text-primary group-hover:scale-110 duration-300"
        )}>
          {isParsing ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : (
            <Upload className="w-8 h-8" />
          )}
        </div>
        
        <div className="space-y-1">
          <h3 className="text-lg font-semibold font-display text-slate-900">
            {isParsing ? "Processing..." : "Upload Question Set"}
          </h3>
          <p className="text-sm text-slate-500 max-w-[260px] mx-auto">
            Drag and drop your JSON file here, or click to browse files.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 bg-white px-3 py-1.5 rounded-full border border-slate-100 shadow-sm mt-2">
          <FileJson size={12} />
          <span>Supports .json format</span>
        </div>
      </div>
    </div>
  );
}
