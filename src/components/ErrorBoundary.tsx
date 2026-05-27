import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ShieldAlert, RefreshCw, Trash2, Home, Globe } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  language: 'en' | 'mr';
}

export default class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    language: 'en'
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, language: 'en' };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Bhim Shakti Grid - Caught an unexpected error:', error, errorInfo);
  }

  private handleResetCache = () => {
    try {
      localStorage.clear();
      window.location.reload();
    } catch {
      window.location.reload();
    }
  };

  private handleReload = () => {
    window.location.reload();
  };

  private toggleLanguage = () => {
    this.setState(prev => ({
      language: prev.language === 'en' ? 'mr' : 'en'
    }));
  };

  public render() {
    if (this.state.hasError) {
      const isEn = this.state.language === 'en';

      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 font-sans">
          
          {/* Ambient Glows */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-650/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-650/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Lang Bar */}
          <div className="absolute top-6 right-6">
            <button
              onClick={this.toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-bold text-slate-300 transition cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-400" />
              <span>{isEn ? 'मराठी' : 'English'}</span>
            </button>
          </div>

          <div className="max-w-md w-full space-y-6 text-center relative z-10">
            <div className="inline-flex p-4 bg-red-500/10 text-red-400 border border-red-500/20 rounded-2xl mx-auto">
              <ShieldAlert className="w-8 h-8 text-rose-500 animate-pulse" />
            </div>

            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-black text-white">
                {isEn ? 'Protection Grid Activated' : 'सुरक्षा कवच सक्रिय झाले'}
              </h1>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                {isEn 
                  ? 'An unexpected layout error was safely intercepted to protect your database connection.' 
                  : 'तुमचा डेटा आणि कनेक्शन सुरक्षित ठेवण्यासाठी एक अनपेक्षित त्रुटी यशस्वीरीत्या थांबवण्यात आली आहे.'}
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-left space-y-4">
              <div className="text-xs space-y-1.5">
                <span className="font-extrabold uppercase text-[10px] text-red-400 tracking-wider">
                  {isEn ? 'Technical Reference' : 'तांत्रिक संदर्भ'}
                </span>
                <p className="font-mono text-[10.5px] bg-slate-950 p-3 rounded-xl border border-slate-850 text-slate-300 break-words max-h-24 overflow-y-auto">
                  {this.state.error?.toString() || 'Unknown runtime render exception'}
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  onClick={this.handleReload}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition shadow-lg shadow-indigo-950/40"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>{isEn ? 'Reload Application' : 'ॲप्लिकेशन पुन्हा लोड करा'}</span>
                </button>

                <button
                  onClick={this.handleResetCache}
                  className="w-full bg-slate-850 hover:bg-slate-800 text-slate-205 border border-slate-800 font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                  <span>{isEn ? 'Reset Credentials & Cache' : 'कॅश व डेटा साफ करा (लॉगआउट)'}</span>
                </button>
              </div>
            </div>

            <p className="text-[10px] text-slate-600 mt-2">
              Pune Bhim Shakti Sanghatan • Anti-Crash Grid Protection Layer
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
