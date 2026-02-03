
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  query, 
  orderBy, 
  serverTimestamp,
  getDoc
} from 'firebase/firestore';
import { db } from '../firebase';
import { Employee } from '../types';

const COLLECTION_NAME = 'employees';

export const employeeService = {
  async getAllEmployees(): Promise<Employee[]> {
    const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Employee));
  },

  async addEmployee(employee: Omit<Employee, 'id' | 'createdAt'>): Promise<string> {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...employee,
      createdAt: Date.now(),
      serverCreatedAt: serverTimestamp()
    });
    return docRef.id;
  },

  async updateEmployee(id: string, employee: Partial<Employee>): Promise<void> {
    const docRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(docRef, {
      ...employee,
      updatedAt: Date.now()
    });
  },

  async deleteEmployee(id: string): Promise<void> {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  },

  async getEmployeeById(id: string): Promise<Employee | null> {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Employee;
    }
    return null;
  }
};
