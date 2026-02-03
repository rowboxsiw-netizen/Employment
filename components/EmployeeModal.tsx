
import React, { useState, useEffect, useRef } from 'react';
import { X, UploadCloud, Loader2, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { Employee, EmployeeStatus, OCRResult } from '../types';
import { DEPARTMENTS, ROLES } from '../constants';
import { ocrService } from '../services/ocrService';

interface EmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Employee, 'id' | 'createdAt'>) => void;
  initialData?: Employee;
  mode: 'add' | 'edit';
}

const EmployeeModal: React.FC<EmployeeModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  initialData,
  mode 
}) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    role: ROLES[0],
    department: DEPARTMENTS[0],
    joinDate: new Date().toISOString().split('T')[0],
    salary: 0,
    status: EmployeeStatus.ACTIVE
  });
  
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [ocrStatus, setOcrStatus] = useState<string>('');
  const [ocrError, setOcrError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setFormData({
        fullName: initialData.fullName,
        email: initialData.email,
        role: initialData.role,
        department: initialData.department,
        joinDate: initialData.joinDate,
        salary: initialData.salary,
        status: initialData.status
      });
    } else {
      setFormData({
        fullName: '',
        email: '',
        role: ROLES[0],
        department: DEPARTMENTS[0],
        joinDate: new Date().toISOString().split('T')[0],
        salary: 0,
        status: EmployeeStatus.ACTIVE
      });
    }
    setOcrError(null);
    setOcrStatus('');
  }, [initialData, mode, isOpen]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsOcrLoading(true);
    setOcrError(null);
    setOcrStatus('Compressing Image...');
    
    try {
      // Brief delay for UI feedback
      await new Promise(r => setTimeout(r, 400));
      setOcrStatus('AI Vision Analysis...');
      
      const result = await ocrService.processForm(file);
      
      if (result) {
        setFormData(prev => ({
          ...prev,
          fullName: result.fullName || prev.fullName,
          email: result.email || prev.email,
          department: result.department || prev.department,
          role: result.role || prev.role,
          joinDate: result.joinDate || prev.joinDate,
          salary: result.salary ? parseInt(result.salary.replace(/[^0-9]/g, '')) : prev.salary
        }));
        setOcrStatus('Form Populated!');
        setTimeout(() => setOcrStatus(''), 2000);
      } else {
        setOcrError("Processing failed. Please try a clearer photo or fill manually.");
      }
    } catch (err) {
      setOcrError("Connection lost or timeout. Please check your signal.");
    } finally {
      setIsOcrLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900">
            {mode === 'add' ? 'Register New Employee' : 'Edit Employee Details'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors p-1">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6">
          {mode === 'add' && (
            <div className={`
              border rounded-xl p-4 flex flex-col md:flex-row items-center gap-4 transition-all
              ${isOcrLoading ? 'bg-indigo-50 border-indigo-300' : ocrError ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-100'}
            `}>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles size={16} className={isOcrLoading ? 'text-indigo-600 animate-pulse' : 'text-indigo-600'} />
                  <p className="text-sm font-semibold text-slate-900">
                    {isOcrLoading ? ocrStatus : 'AI Vision Enrollment'}
                  </p>
                </div>
                <p className="text-xs text-slate-500">
                  {isOcrLoading ? 'This takes about 10 seconds. Do not close this window.' : 'Upload a photo of the paper form for auto-fill.'}
                </p>
                {ocrError && (
                  <div className="flex items-center gap-1 mt-2 text-rose-600 text-[10px] font-bold uppercase tracking-wider">
                    <AlertCircle size={10} />
                    <span>{ocrError}</span>
                  </div>
                )}
              </div>
              
              <label className={`
                shrink-0 flex items-center gap-2 px-5 py-2.5 text-white text-xs font-bold rounded-lg cursor-pointer transition-all shadow-sm
                ${isOcrLoading ? 'bg-indigo-400 cursor-not-allowed pointer-events-none' : 'bg-indigo-600 hover:bg-indigo-700 active:scale-95'}
              `}>
                {isOcrLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud size={16} />
                    <span>Scan Form</span>
                  </>
                )}
                <input 
                  ref={fileInputRef}
                  type="file" 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleFileUpload} 
                  disabled={isOcrLoading} 
                />
              </label>

              {isOcrLoading && (
                <button 
                  type="button"
                  onClick={() => setIsOcrLoading(false)}
                  className="text-[10px] text-slate-400 hover:text-slate-600 underline uppercase font-bold"
                >
                  Cancel
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Full Name</label>
              <input 
                required
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={e => setFormData({...formData, fullName: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Email Address</label>
              <input 
                required
                type="email"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                placeholder="john@nexus.com"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Department</label>
              <select 
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 transition-all outline-none appearance-none"
                value={formData.department}
                onChange={e => setFormData({...formData, department: e.target.value})}
              >
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Job Role</label>
              <select 
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 transition-all outline-none appearance-none"
                value={formData.role}
                onChange={e => setFormData({...formData, role: e.target.value})}
              >
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Join Date</label>
              <input 
                type="date"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                value={formData.joinDate}
                onChange={e => setFormData({...formData, joinDate: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Annual Salary ($)</label>
              <input 
                type="number"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                value={formData.salary}
                onChange={e => setFormData({...formData, salary: parseInt(e.target.value) || 0})}
              />
            </div>
            <div className="space-y-1 col-span-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Employment Status</label>
              <div className="flex gap-4 mt-1">
                <button
                  type="button"
                  onClick={() => setFormData({...formData, status: EmployeeStatus.ACTIVE})}
                  className={`flex-1 py-2 rounded-lg border text-sm font-semibold transition-all ${formData.status === EmployeeStatus.ACTIVE ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100'}`}
                >
                  Active
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, status: EmployeeStatus.INACTIVE})}
                  className={`flex-1 py-2 rounded-lg border text-sm font-semibold transition-all ${formData.status === EmployeeStatus.INACTIVE ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100'}`}
                >
                  Inactive
                </button>
              </div>
            </div>
          </div>
        </form>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
          <button 
            type="button"
            onClick={onClose}
            className="px-6 py-2 text-slate-600 font-semibold hover:text-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button 
            disabled={isOcrLoading}
            onClick={handleSubmit}
            className="px-8 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 active:scale-95 shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50 disabled:pointer-events-none"
          >
            {mode === 'add' ? 'Save Employee' : 'Update Details'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmployeeModal;
