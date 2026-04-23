import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export type ThesisStage = 'Introduction' | 'Methodology' | 'Results' | 'Discussion';

export interface UploadedFile {
  id: string;
  name: string;
  content: string; // Simulated extracted text
  date: Date;
}

export interface ProjectParameter {
  name: string;
  value: string;
  status: string;
  color: string;
}

interface AppContextState {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  files: UploadedFile[];
  addFile: (file: UploadedFile) => void;
  removeFile: (id: string) => void;
  thesisStage: ThesisStage;
  setThesisStage: (stage: ThesisStage) => void;
  thesisProgress: Record<ThesisStage, number>;
  setThesisProgress: (stage: ThesisStage, progress: number) => void;
  projectTitle: string;
  setProjectTitle: (title: string) => void;
  projectParameters: ProjectParameter[];
  setProjectParameters: (params: ProjectParameter[]) => void;
}

const AppContext = createContext<AppContextState | undefined>(undefined);

const initialParameters: ProjectParameter[] = [
  { name: 'معدل التحويل (FCR)', value: '...', status: 'قيد التتبع', color: 'text-[#3B82F6]' },
  { name: 'معدل النمو (SGR)', value: '...', status: 'قيد التتبع', color: 'text-[#10B981]' },
  { name: 'متغير 3', value: '...', status: '...', color: 'text-[#22D3EE]' },
  { name: 'متغير 4', value: '...', status: '...', color: 'text-[#FACC15]' },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('lab');
  
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [thesisStage, setThesisStage] = useState<ThesisStage>('Introduction');
  const [thesisProgress, setThesisProgressRaw] = useState<Record<ThesisStage, number>>({
    Introduction: 0,
    Methodology: 0,
    Results: 0,
    Discussion: 0,
  });
  const [projectTitle, setProjectTitle] = useState('عنوان البحث غير محدد...');
  const [projectParameters, setProjectParameters] = useState<ProjectParameter[]>(initialParameters);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  const addFile = (file: UploadedFile) => setFiles(prev => [...prev, file]);
  const removeFile = (id: string) => setFiles(prev => prev.filter((f) => f.id !== id));
  
  const setThesisProgress = (stage: ThesisStage, progress: number) => {
    setThesisProgressRaw(prev => ({ ...prev, [stage]: progress }));
  };

  return (
    <AppContext.Provider value={{
      isDarkMode, toggleDarkMode,
      activeTab, setActiveTab,
      files, addFile, removeFile,
      thesisStage, setThesisStage,
      thesisProgress, setThesisProgress,
      projectTitle, setProjectTitle,
      projectParameters, setProjectParameters
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}

