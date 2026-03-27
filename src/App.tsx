import { useState, useRef, useEffect } from "react";
import { GoogleGenAI } from "@google/genai";
import { 
  Send, 
  RefreshCw, 
  Mail, 
  GraduationCap, 
  AlertCircle, 
  CheckCircle2, 
  Copy,
  ChevronRight,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";
import { cn } from "@/src/lib/utils";

const SYSTEM_INSTRUCTION = `You are the Academic Subject Line Assistant, a professional tool for university students.
Your goal is to generate professional, clear, and context-appropriate email subject lines based on the user's input (email content or purpose).

Rules:
1. If the input is clear, generate exactly 10 subject lines as a numbered list.
2. If the input is vague or unclear, do NOT generate subject lines. Instead, ask a single, helpful clarifying question to get more context.
3. Subject lines must be fully written. Do NOT use placeholders like [Course Name], [Full Name], or [Assignment Name]. Use the information provided or infer a natural, professional wording.
4. Subject lines must be concise, professional, and vary in wording to avoid repetition.
5. The tone must be appropriate for academic communication (student to professor, TA, or university staff).
6. Do not include any introductory or concluding text. Just the 10 subject lines or the clarifying question.`;

export default function App() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  const generateSubjectLines = async (isRegenerate = false) => {
    if (!input.trim()) return;

    setIsLoading(true);
    setError(null);
    if (!isRegenerate) setOutput(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: input,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        },
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");
      
      setOutput(text);
    } catch (err) {
      console.error("Generation error:", err);
      setError("Failed to generate subject lines. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (output && outputRef.current) {
      outputRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [output]);

  const copyToClipboard = (text: string, index: number) => {
    // Remove the number prefix if it's a numbered list
    const cleanText = text.replace(/^\d+\.\s*/, "").replace(/^"|"$/g, "");
    navigator.clipboard.writeText(cleanText);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const isNumberedList = output?.trim().match(/^\d+\./m);

  const getListItems = (text: string) => {
    return text
      .split(/\n/)
      .map(line => line.trim())
      .filter(line => line.match(/^\d+\./))
      .map(line => line.replace(/^\d+\.\s*/, "").replace(/^"|"$/g, ""));
  };

  const listItems = output ? getListItems(output) : [];
  const isActualList = listItems.length >= 5; // Sometimes AI might output a list with fewer items if it's confused, but we want 10.

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] font-sans selection:bg-[#E5E7EB]">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white shadow-lg shadow-black/5">
              <GraduationCap size={22} />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">Academic Subject Line Assistant</h1>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">University Edition</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12 space-y-12">
        {/* Hero Section */}
        <section className="space-y-4">
          <h2 className="text-4xl font-light tracking-tight text-gray-900 leading-tight">
            Craft the perfect <span className="italic font-serif">first impression.</span>
          </h2>
          <p className="text-gray-500 max-w-xl leading-relaxed">
            Enter your email content or purpose below. We'll generate 10 professional subject lines tailored for your academic needs.
          </p>
        </section>

        {/* Input Section */}
        <section className="space-y-6">
          <div className="relative group">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g., I need to ask Professor Smith for an extension on my History 101 essay because I was sick..."
              className="w-full min-h-[160px] p-6 bg-white border border-gray-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-black focus:border-transparent transition-all resize-none text-lg leading-relaxed placeholder:text-gray-300"
            />
            <div className="absolute bottom-4 right-4 flex items-center gap-2">
              <button
                onClick={() => generateSubjectLines()}
                disabled={isLoading || !input.trim()}
                className={cn(
                  "flex items-center gap-2 px-6 py-3 bg-black text-white rounded-xl font-medium transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100 shadow-xl shadow-black/10",
                  isLoading && "cursor-not-allowed"
                )}
              >
                {isLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    <span>Generate Options</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 p-4 bg-red-50 text-red-600 rounded-xl border border-red-100"
            >
              <AlertCircle size={18} />
              <p className="text-sm font-medium">{error}</p>
            </motion.div>
          )}
        </section>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {output && (
            <motion.section
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8 pt-8 border-t border-gray-100"
              ref={outputRef}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-500">
                  {isActualList ? (
                    <>
                      <CheckCircle2 size={18} className="text-green-500" />
                      <span className="text-sm font-medium uppercase tracking-wider">{listItems.length} Professional Options</span>
                    </>
                  ) : (
                    <>
                      <Mail size={18} className="text-blue-500" />
                      <span className="text-sm font-medium uppercase tracking-wider">Clarification Needed</span>
                    </>
                  )}
                </div>
                {isActualList && (
                  <button
                    onClick={() => generateSubjectLines(true)}
                    disabled={isLoading}
                    className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-black transition-colors"
                  >
                    <RefreshCw size={14} className={cn(isLoading && "animate-spin")} />
                    Regenerate
                  </button>
                )}
              </div>

              <div className="grid gap-4">
                {isActualList ? (
                  listItems.map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="group relative flex items-center justify-between p-5 bg-white border border-gray-100 rounded-xl hover:border-black hover:shadow-md transition-all cursor-pointer"
                      onClick={() => copyToClipboard(item, idx)}
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-xs font-mono text-gray-300 group-hover:text-gray-400 transition-colors">
                          {(idx + 1).toString().padStart(2, '0')}
                        </span>
                        <p className="text-[17px] font-medium text-gray-800 group-hover:text-black transition-colors">
                          {item}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {copiedIndex === idx ? (
                          <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded">Copied!</span>
                        ) : (
                          <Copy size={16} className="text-gray-400" />
                        )}
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="p-8 bg-blue-50/50 border border-blue-100 rounded-2xl space-y-4">
                    <p className="text-lg text-blue-900 leading-relaxed font-medium italic font-serif">
                      "{output.trim()}"
                    </p>
                    <p className="text-sm text-blue-600/80">
                      I need a bit more detail to give you the best subject lines. Please provide more context about the email's purpose.
                    </p>
                  </div>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {!output && !isLoading && (
          <section className="py-20 flex flex-col items-center justify-center text-center space-y-6 opacity-40">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
              <Mail size={32} />
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium uppercase tracking-widest">Ready to assist</p>
              <p className="text-gray-500 max-w-xs">Your generated subject lines will appear here once you provide some context.</p>
            </div>
          </section>
        )}
      </main>

      <footer className="max-w-3xl mx-auto px-6 py-12 border-t border-gray-100 text-center space-y-4">
        <p className="text-xs text-gray-400 font-medium uppercase tracking-widest">
          Academic Subject Line Assistant &copy; 2026
        </p>
        <div className="flex items-center justify-center gap-6 text-xs text-gray-400">
          <span className="flex items-center gap-1"><ChevronRight size={12} /> Professional</span>
          <span className="flex items-center gap-1"><ChevronRight size={12} /> Concise</span>
          <span className="flex items-center gap-1"><ChevronRight size={12} /> Context-Aware</span>
        </div>
      </footer>
    </div>
  );
}
