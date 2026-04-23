import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { chatWithMosand } from '../lib/gemini';

export default function Lab() {
  const { files } = useAppContext();
  const [messages, setMessages] = useState<{role: 'user'|'model', text: string}[]>(() => {
    const saved = localStorage.getItem('mosand_lab_chat');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('mosand_lab_chat', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleClearChat = () => {
    if (window.confirm("هل أنت متأكد من مسح المحادثة؟")) {
       setMessages([]);
       localStorage.removeItem('mosand_lab_chat');
    }
  };

  const handleQuery = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;

    const documentTexts = files.map(f => f.content);
    const newMessages = [...messages, { role: 'user', text: query }];
    setMessages(newMessages);
    setQuery('');
    setIsLoading(true);
    
    try {
      const res = await chatWithMosand(newMessages, documentTexts);
      setMessages([...newMessages, { role: 'model', text: res }]);
    } catch (error: any) {
      setMessages([...newMessages, { role: 'model', text: `**حدث خطأ:** ${error.message}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col space-y-4 animate-in fade-in duration-500">
      <div className="flex-1 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-[#334155] rounded-3xl flex flex-col relative overflow-hidden shadow-2xl transition-colors">
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200 dark:border-[#334155]/60 bg-slate-50 dark:bg-gradient-to-r dark:from-[#1E293B] dark:to-[#0F172A]">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center shadow-lg"><Sparkles className="w-5 h-5 text-white" /></div>
             <div className="text-sm font-bold text-slate-800 dark:text-slate-100">مساعد الباوربوينت التفاعلي</div>
          </div>
          {messages.length > 0 && <button onClick={handleClearChat} className="text-red-500 text-xs flex items-center gap-1"><Trash2 className="w-3 h-3"/> مسح</button>}
        </div>

        <div className="flex-1 overflow-y-auto p-4" ref={scrollRef}>
             {messages.map((m, i) => <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}> {m.text} </div>)}
        </div>

        <form onSubmit={handleQuery} className="p-4 border-t border-slate-200">
           <textarea value={query} onChange={e => setQuery(e.target.value)} className="w-full p-2 border rounded-xl"/>
           <button type="submit" className="w-full p-2 bg-blue-600 rounded-xl text-white">إرسال</button>
        </form>
      </div>
    </div>
  );
}
