import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Loader2, PenTool, Clipboard } from 'lucide-react';
import { polishText } from '../lib/gemini';

export default function Polisher() {
  const [text, setText] = useState('');
  const [polished, setPolished] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePolish = async () => {
    if (!text.trim()) return;
    setIsLoading(true);
    try {
      const res = await polishText(text);
      setPolished(res);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(polished);
  };

  return (
    <div className="h-full flex flex-col space-y-4 animate-in fade-in duration-500 p-4">
      <header className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#334155] rounded-2xl p-4 flex items-center gap-3">
        <PenTool className="w-6 h-6 text-blue-500" />
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">المحرر الأكاديمي الاحترافي</h1>
      </header>
      
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">النص الأصلي (غير منسق):</label>
          <textarea 
            value={text} 
            onChange={(e) => setText(e.target.value)}
            className="flex-1 w-full p-4 border rounded-2xl bg-white dark:bg-[#0F172A] border-slate-200 dark:border-[#334155] resize-none"
            placeholder="أدخل النص هنا..."
          />
          <button 
            onClick={handlePolish} 
            disabled={isLoading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="animate-spin w-5 h-5 mx-auto"/> : 'تحويل النص بأسلوب أكاديمي'}
          </button>
        </div>

        <div className="flex flex-col gap-2">
           <label className="text-sm font-medium text-slate-700 dark:text-slate-300">النص المصاغ أكاديمياً:</label>
           <div className="flex-1 w-full p-4 border rounded-2xl bg-slate-50 dark:bg-[#1E293B] border-slate-200 dark:border-[#334155] overflow-y-auto">
             {polished ? <ReactMarkdown>{polished}</ReactMarkdown> : <span className="text-slate-400">النتيجة ستظهر هنا...</span>}
           </div>
           {polished && (
             <button onClick={copyToClipboard} className="flex items-center justify-center gap-2 py-2 border rounded-xl hover:bg-slate-100">
               <Clipboard className="w-4 h-4"/> نسخ النص
             </button>
           )}
        </div>
      </div>
    </div>
  );
}
