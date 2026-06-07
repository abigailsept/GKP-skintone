import { createContext, useContext, useState, type ReactNode } from 'react';
import type { AnalysisResult } from '../types';

interface AnalysisContextType {
  result: AnalysisResult | null;
  previousResult: AnalysisResult | null;
  setResult: (result: AnalysisResult) => void;
  clearResults: () => void;
}

const AnalysisContext = createContext<AnalysisContextType | undefined>(undefined);

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [result, setResultState] = useState<AnalysisResult | null>(null);
  const [previousResult, setPreviousResult] = useState<AnalysisResult | null>(null);

  const setResult = (newResult: AnalysisResult) => {
    setPreviousResult(result);
    setResultState(newResult);
  };

  const clearResults = () => {
    setPreviousResult(null);
    setResultState(null);
  };

  return (
    <AnalysisContext.Provider value={{ result, previousResult, setResult, clearResults }}>
      {children}
    </AnalysisContext.Provider>
  );
}

export function useAnalysis() {
  const context = useContext(AnalysisContext);
  if (!context) throw new Error('useAnalysis must be used within AnalysisProvider');
  return context;
}
