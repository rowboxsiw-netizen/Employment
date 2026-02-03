
import React, { useState, useRef, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  FilePlus, 
  Download, 
  LogOut, 
  Menu, 
  X,
  PlusCircle,
  FileText,
  FileDown,
  ChevronDown
} from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { pdfService } from '../services/pdfService';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const downloadRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'enrollment', label: 'Form Enrollment', icon: FilePlus },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (downloadRef.current && !downloadRef.current.contains(event.target as Node)) {
        setIsDownloadOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  const handleDownloadForm = (format: 'pdf' | 'png' | 'jpg') => {
    pdfService.generateEnrollmentForm(format);
    setIsDownloadOpen(false);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-6 flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <Users className="text-white" size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight">Nexus EMS</span>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                  ${activeTab === item.id 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'}
                `}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}

            <div className="pt-8 pb-2 px-4 relative" ref={downloadRef}>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Quick Actions</p>
              <button
                onClick={() => setIsDownloadOpen(!isDownloadOpen)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all border border-dashed ${isDownloadOpen ? 'bg-indigo-600 text-white border-transparent' : 'text-slate-400 border-slate-800 hover:text-indigo-400 hover:bg-indigo-400/10'}`}
              >
                <div className="flex items-center gap-3">
                  <FileDown size={20} />
                  <span className="font-medium text-sm">Download Form</span>
                </div>
                <ChevronDown size={14} className={`transition-transform ${isDownloadOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {isDownloadOpen && (
                <div className="absolute left-4 right-4 mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-xl overflow-hidden z-10 animate-in fade-in slide-in-from-top-2 duration-200">
                  <button onClick={() => handleDownloadForm('pdf')} className="w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-slate-700 transition-colors border-b border-slate-700 flex items-center justify-between">
                    <span>Portable Document (.pdf)</span>
                    <span className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-indigo-400 uppercase">PDF</span>
                  </button>
                  <button onClick={() => handleDownloadForm('png')} className="w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-slate-700 transition-colors border-b border-slate-700 flex items-center justify-between">
                    <span>High Res Image (.png)</span>
                    <span className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-emerald-400 uppercase">PNG</span>
                  </button>
                  <button onClick={() => handleDownloadForm('jpg')} className="w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-slate-700 transition-colors flex items-center justify-between">
                    <span>Compressed Image (.jpg)</span>
                    <span className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-amber-400 uppercase">JPG</span>
                  </button>
                </div>
              )}
            </div>
          </nav>

          <div className="p-4 border-t border-slate-800">
            <button 
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-rose-400 hover:bg-rose-400/10 rounded-lg transition-colors"
            >
              <LogOut size={20} />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
          <button 
            className="lg:hidden p-2 text-slate-500"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          
          <div className="flex items-center gap-4 ml-auto">
            <div className="flex flex-col items-end">
              <p className="text-sm font-semibold text-slate-900">{auth.currentUser?.email}</p>
              <p className="text-xs text-slate-500">Administrator</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-indigo-600 font-bold">
              {auth.currentUser?.email?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
