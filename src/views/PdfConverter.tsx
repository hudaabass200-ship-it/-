import React, { useState } from 'react';
import { Upload, FileText, Loader2, Download, Copy, CheckCircle2 } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export default function PdfConverter() {
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const [fileName, setFileName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg('');
    setExtractedText('');
    setCopied(false);
    
    // Limit to 20MB
    if (file.size > 20 * 1024 * 1024) {
      setErrorMsg('عذراً، حجم الملف كبير جداً. أقصى حد مسموح به هو 20 ميجابايت.');
      e.target.value = '';
      return;
    }

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith('.pdf')) {
      setErrorMsg('الرجاء رفع ملف PDF فقط في هذه الأداة.');
      e.target.value = '';
      return;
    }

    setFileName(file.name);
    setIsExtracting(true);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';
      
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        let pageText = textContent.items.map((item: any) => item.str).join(' ');
        // Sanitize out null bytes or weird invisible chars that break JSON
        pageText = pageText.replace(/\0/g, '');
        fullText += `--- نهاية الصفحة ${i} ---\n\n` + pageText + '\n\n';
      }
      
      setExtractedText(fullText);
    } catch (error: any) {
      console.error('PDF parsing error', error);
      setErrorMsg(`حدث خطأ أثناء تحليل واستخراج النص من ملف PDF. ${error.message || ''}\nإذا استمرت المشكلة، يمكنك الاعتماد على أدوات خارجية لتحويل الملف إلى نص.`);
    } finally {
      setIsExtracting(false);
      e.target.value = '';
    }
  };

  const handleCopy = () => {
    if (!extractedText) return;
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!extractedText) return;
    const blob = new Blob([extractedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileName.replace('.pdf', '')}_النص_المستخرج.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#1E293B] rounded-2xl shadow-sm border border-slate-200 dark:border-[#334155] overflow-hidden">
      <div className="flex-shrink-0 border-b border-slate-200 dark:border-[#334155] p-6 bg-slate-50 dark:bg-[#0F172A]">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-500/20 flex items-center justify-center">
            <FileText className="w-5 h-5 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold">محول PDF إلى نصوص</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              استخرج النص بدقة من ملفات الأبحاث (PDF) لتحليلها واستخدامها كنصوص خام (TXT).
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-6 flex flex-col md:flex-row gap-6 overflow-hidden">
        
        {/* Upload Column */}
        <div className="w-full md:w-1/3 flex flex-col">
          <div className="relative group p-8 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-orange-500 transition-colors bg-slate-50 dark:bg-slate-800/50 flex flex-col items-center justify-center flex-1 min-h-[250px]">
             
             {isExtracting ? (
               <div className="flex flex-col items-center justify-center text-orange-600 dark:text-orange-400 space-y-4">
                 <Loader2 className="w-10 h-10 animate-spin" />
                 <p className="text-sm font-medium animate-pulse">جاري استخراج النص... يرجى الانتظار</p>
               </div>
             ) : (
               <>
                 <div className="w-16 h-16 rounded-full bg-white dark:bg-slate-700 shadow-sm flex items-center justify-center mb-4 text-orange-500 group-hover:scale-110 transition-transform">
                   <Upload className="w-8 h-8" />
                 </div>
                 <p className="text-sm font-medium mb-1">اضغط لرفع ملف PDF</p>
                 <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 text-center max-w-[200px]">يدعم قراءة النصوص باللغتين العربية والإنجليزية (أقصى حد 20MB)</p>
               </>
             )}

             <input 
               type="file" 
               accept=".pdf,application/pdf"
               className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
               onChange={handleFileUpload}
               disabled={isExtracting}
             />
          </div>

          {errorMsg && (
            <div className="mt-4 p-4 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-sm border border-red-200 dark:border-red-500/20">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Output Column */}
        <div className="w-full md:w-2/3 flex flex-col h-full overflow-hidden border border-slate-200 dark:border-[#334155] rounded-xl bg-slate-50 dark:bg-slate-900/50">
          <div className="p-3 border-b border-slate-200 dark:border-[#334155] bg-white dark:bg-[#1E293B] flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              النص المستخرج
            </h3>
            
            {extractedText && (
              <div className="flex items-center space-x-2 space-x-reverse">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition"
                >
                  {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'تم النسخ' : 'نسخ النص'}
                </button>
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg text-white bg-orange-600 hover:bg-orange-700 transition"
                >
                  <Download className="w-4 h-4" />
                  حفظ כملف (TXT)
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 p-4 overflow-y-auto">
             {extractedText ? (
                <div className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-mono leading-relaxed pb-8">
                  {extractedText}
                </div>
             ) : (
               <div className="h-full flex items-center justify-center text-slate-400 dark:text-slate-500 text-sm text-center px-6">
                  النص المستخرج سيظهر هنا. قم برفع أي ملف PDF، وسيقوم النظام بتفريغه بالكامل كنص، لتتمكن من نسخه أو تحميله واستخدامه في ملخص الأبحاث.
               </div>
             )}
          </div>
        </div>

      </div>
    </div>
  );
}
