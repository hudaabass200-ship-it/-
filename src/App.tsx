import React from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Lab from './views/Lab';
import Polisher from './views/Polisher';

function MainContent() {
  const { activeTab } = useAppContext();

  return (
    <main className={`flex-1 overflow-y-auto bg-slate-50 dark:bg-[#0F172A] transition-colors relative h-full p-2 md:p-4`}>
      <div className={`mx-auto w-full h-full max-w-none`}>
        {activeTab === 'lab' && <Lab />}
        {activeTab === 'polisher' && <Polisher />}
      </div>
    </main>
  );
}

export default function App() {
  return (
    <AppProvider>
      <div className="flex h-screen overflow-hidden font-sans text-slate-900 dark:text-[#F8FAFC] bg-slate-50 dark:bg-[#0F172A] selection:bg-[#10B981]/30 transition-colors">
        <Sidebar />
        <MainContent />
      </div>
    </AppProvider>
  );
}
