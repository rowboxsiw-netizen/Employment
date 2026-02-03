
import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from './firebase';
import Layout from './components/Layout';
import EmployeeTable from './components/EmployeeTable';
import EmployeeModal from './components/EmployeeModal';
import { employeeService } from './services/employeeService';
import { pdfService } from './services/pdfService';
import { Employee, EmployeeStatus } from './types';
import { 
  Users, 
  UserPlus, 
  TrendingUp, 
  ShieldCheck, 
  Mail, 
  Lock, 
  Loader2, 
  AlertCircle,
  FileText,
  ArrowRight,
  Download,
  FileDown,
  Image as ImageIcon,
  FileCode
} from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Auth Form State
  const [email, setEmail] = useState('rowboxsiw@gmail.com');
  const [password, setPassword] = useState('13792588');
  const [authError, setAuthError] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | undefined>();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
      if (u) fetchEmployees();
    });
    return unsubscribe;
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const data = await employeeService.getAllEmployees();
      setEmployees(data);
    } catch (err) {
      console.error("Fetch failed", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSigningIn(true);
    setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleAddEmployee = async (data: Omit<Employee, 'id' | 'createdAt'>) => {
    try {
      await employeeService.addEmployee(data);
      fetchEmployees();
    } catch (err) {
      console.error("Add failed", err);
    }
  };

  const handleEditEmployee = async (data: Omit<Employee, 'id' | 'createdAt'>) => {
    if (!selectedEmployee) return;
    try {
      await employeeService.updateEmployee(selectedEmployee.id, data);
      fetchEmployees();
    } catch (err) {
      console.error("Update failed", err);
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    if (window.confirm('Are you sure you want to remove this employee?')) {
      try {
        await employeeService.deleteEmployee(id);
        fetchEmployees();
      } catch (err) {
        console.error("Delete failed", err);
      }
    }
  };

  if (authLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-900">
        <Loader2 className="animate-spin text-indigo-500 mb-4" size={48} />
        <p className="text-slate-400 font-medium">Initializing Secure Environment...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
        <div className="max-w-md w-full">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 mb-4 shadow-xl shadow-indigo-600/30">
              <ShieldCheck className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Nexus Portal</h1>
            <p className="text-slate-400 mt-2">Enterprise Workforce Management System</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
            <form onSubmit={handleLogin} className="space-y-6">
              {authError && (
                <div className="bg-rose-500/10 border border-rose-500/50 p-4 rounded-xl flex items-center gap-3 text-rose-400 text-sm">
                  <AlertCircle size={20} className="shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    <input 
                      type="email"
                      required
                      className="w-full bg-slate-800 border border-slate-700 text-white pl-12 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600"
                      placeholder="admin@nexus.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    <input 
                      type="password"
                      required
                      className="w-full bg-slate-800 border border-slate-700 text-white pl-12 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600"
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                disabled={isSigningIn}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
              >
                {isSigningIn ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <>
                    <span>Authenticate</span>
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>
          
          <p className="text-center text-slate-500 text-sm mt-8">
            &copy; 2024 Nexus Systems Inc. Secure Administration Access.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'dashboard' && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard icon={<Users />} label="Total Employees" value={employees.length} color="indigo" />
            <StatCard icon={<UserPlus />} label="Active Now" value={employees.filter(e => e.status === EmployeeStatus.ACTIVE).length} color="emerald" />
            <StatCard icon={<TrendingUp />} label="Avg. Salary" value={`$${Math.round(employees.reduce((acc, e) => acc + e.salary, 0) / (employees.length || 1)).toLocaleString()}`} color="sky" />
            <StatCard icon={<ShieldCheck />} label="Verified" value="100%" color="purple" />
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-8 text-white shadow-xl shadow-indigo-600/20 relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h2 className="text-3xl font-bold mb-2">Welcome Back, Admin</h2>
                <p className="text-indigo-100 max-w-md">Nexus EMS has optimized your workflow. New employees can now be enrolled instantly using our AI vision processing tools.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button 
                  onClick={() => setActiveTab('employees')}
                  className="px-6 py-3 bg-white text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-all"
                >
                  Manage Workforce
                </button>
                <div className="flex items-center bg-indigo-500/30 backdrop-blur-md rounded-xl border border-white/20 overflow-hidden">
                   <button 
                    onClick={() => pdfService.generateEnrollmentForm('pdf')}
                    className="px-6 py-3 text-white font-bold hover:bg-indigo-500/50 transition-all flex items-center gap-2 border-r border-white/10"
                    title="Download as PDF"
                  >
                    <FileDown size={18} />
                    <span>Get Blank Form</span>
                  </button>
                  <button 
                    onClick={() => pdfService.generateEnrollmentForm('png')}
                    className="p-3 text-indigo-100 hover:text-white hover:bg-indigo-500/50 transition-all"
                    title="Download as PNG"
                  >
                    <ImageIcon size={18} />
                  </button>
                </div>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
          </div>
          
          <EmployeeTable 
            employees={employees}
            onEdit={(emp) => {
              setSelectedEmployee(emp);
              setModalMode('edit');
              setIsModalOpen(true);
            }}
            onDelete={handleDeleteEmployee}
            onAdd={() => {
              setModalMode('add');
              setSelectedEmployee(undefined);
              setIsModalOpen(true);
            }}
            onDownloadReport={() => pdfService.generateEmployeeList(employees)}
          />
        </div>
      )}

      {activeTab === 'employees' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
           <EmployeeTable 
            employees={employees}
            onEdit={(emp) => {
              setSelectedEmployee(emp);
              setModalMode('edit');
              setIsModalOpen(true);
            }}
            onDelete={handleDeleteEmployee}
            onAdd={() => {
              setModalMode('add');
              setSelectedEmployee(undefined);
              setIsModalOpen(true);
            }}
            onDownloadReport={() => pdfService.generateEmployeeList(employees)}
          />
        </div>
      )}

      {activeTab === 'enrollment' && (
        <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900">Intelligent Document Processing</h2>
            <p className="text-slate-500 mt-2">Generate offline forms or process existing scans to onboard staff instantly.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-6">
                <FileText size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Blank Enrollment Form</h3>
              <p className="text-sm text-slate-500 mb-8 leading-relaxed">Download a high-resolution form for manual handwriting. Supports multiple digital and print-ready formats.</p>
              
              <div className="w-full grid grid-cols-1 gap-3">
                <button 
                  onClick={() => pdfService.generateEnrollmentForm('pdf')}
                  className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10"
                >
                  <Download size={20} />
                  <span>Download PDF Format</span>
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => pdfService.generateEnrollmentForm('png')}
                    className="py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2 border border-slate-200"
                  >
                    <ImageIcon size={18} className="text-emerald-600" />
                    <span>PNG Image</span>
                  </button>
                  <button 
                    onClick={() => pdfService.generateEnrollmentForm('jpg')}
                    className="py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2 border border-slate-200"
                  >
                    <ImageIcon size={18} className="text-amber-600" />
                    <span>JPG Image</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-6">
                <ShieldCheck size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Smart OCR Scanner</h3>
              <p className="text-sm text-slate-500 mb-8 leading-relaxed">Upload a scan or photo of a completed form. Gemini AI will automatically extract all fields for you.</p>
              <button 
                onClick={() => {
                  setModalMode('add');
                  setSelectedEmployee(undefined);
                  setIsModalOpen(true);
                }}
                className="w-full py-4 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 h-full shadow-lg shadow-emerald-600/10"
              >
                <UserPlus size={20} />
                <span>Open OCR Portal</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <EmployeeModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        initialData={selectedEmployee}
        onSubmit={modalMode === 'add' ? handleAddEmployee : handleEditEmployee}
      />
    </Layout>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode, label: string, value: string | number, color: string }> = ({ icon, label, value, color }) => {
  const colorMap: any = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    sky: 'bg-sky-50 text-sky-600',
    purple: 'bg-purple-50 text-purple-600'
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 transition-transform hover:scale-[1.02]">
      <div className={`p-4 rounded-xl ${colorMap[color]}`}>
        {React.cloneElement(icon as React.ReactElement, { size: 24 })}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900 tracking-tight">{value}</p>
      </div>
    </div>
  );
};

export default App;
