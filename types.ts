
export enum EmployeeStatus {
  ACTIVE = 'Active',
  INACTIVE = 'Inactive'
}

export interface Employee {
  id: string;
  fullName: string;
  email: string;
  role: string;
  department: string;
  joinDate: string;
  salary: number;
  status: EmployeeStatus;
  createdAt: number;
}

export interface AuthState {
  user: any | null;
  loading: boolean;
  error: string | null;
}

export interface OCRResult {
  fullName?: string;
  email?: string;
  role?: string;
  department?: string;
  joinDate?: string;
  salary?: string;
}
