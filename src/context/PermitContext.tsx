import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { 
  collection, 
  onSnapshot, 
  setDoc, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Permit, PermitStatus, PermitType } from '../types';
import { INITIAL_PERMITS } from '../data/mockData';
import { useAuth } from './AuthContext';

interface PermitContextType {
  permits: Permit[];
  loading: boolean;
  createPermit: (data: Omit<Permit, 'id' | 'permitNumber' | 'createdAt' | 'updatedAt'>) => Promise<Permit>;
  updatePermitStatus: (permitId: string, status: PermitStatus, notes?: string, signature?: string) => Promise<void>;
  updatePermit: (permitId: string, data: Partial<Permit>) => Promise<void>;
  deletePermit: (permitId: string) => Promise<void>;
  activePermits: Permit[];
  archivedPermits: Permit[];
  draftPermits: Permit[];
  pendingPermits: Permit[];
  groupedArchive: Record<string, Record<string, Permit[]>>; // { "2026": { "10": [...], "09": [...] } }
  exportArchiveToCSV: (permitsToExport?: Permit[]) => void;
  selectedPermitForPrint: Permit | null;
  setSelectedPermitForPrint: (p: Permit | null) => void;
}

const PermitContext = createContext<PermitContextType | undefined>(undefined);

export const PermitProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile } = useAuth();
  const [permits, setPermits] = useState<Permit[]>(INITIAL_PERMITS);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedPermitForPrint, setSelectedPermitForPrint] = useState<Permit | null>(null);

  // Firestore Sync
  useEffect(() => {
    if (!user) {
      setPermits(INITIAL_PERMITS);
      setLoading(false);
      return;
    }

    const permitsCol = collection(db, 'permits');
    const q = query(permitsCol, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const loaded: Permit[] = [];
        snapshot.forEach((docSnap) => {
          loaded.push({ id: docSnap.id, ...docSnap.data() } as Permit);
        });
        setPermits(loaded);
      } else {
        // If empty in firestore, initialize with our starter mock permits
        INITIAL_PERMITS.forEach(async (p) => {
          try {
            await setDoc(doc(db, 'permits', p.id), p);
          } catch (e) {
            console.warn('Silent fallback for seed permit:', e);
          }
        });
        setPermits(INITIAL_PERMITS);
      }
      setLoading(false);
    }, (error) => {
      console.warn('Permits snapshot listener error, using initial dataset:', error);
      setPermits(INITIAL_PERMITS);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Periodic Auto-Expiry Checker:
  // "عند انتهاء وقت التصريح يتحول تلقائياً لحالة 'منتهي' وينتقل للسجل."
  useEffect(() => {
    const checkExpirations = async () => {
      const now = new Date();
      let changed = false;

      const updated = permits.map((p) => {
        if ((p.status === 'active' || p.status === 'approved') && new Date(p.endDateTime) < now) {
          changed = true;
          const expiredPermit: Permit = {
            ...p,
            status: 'expired',
            updatedAt: now.toISOString(),
          };

          // Update in Firestore
          if (user) {
            updateDoc(doc(db, 'permits', p.id), {
              status: 'expired',
              updatedAt: now.toISOString(),
            }).catch((err) => console.warn('Could not sync auto-expired permit:', err));
          }

          return expiredPermit;
        }
        return p;
      });

      if (changed) {
        setPermits(updated);
      }
    };

    checkExpirations();
    const interval = setInterval(checkExpirations, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, [permits, user]);

  const generateNextPermitNumber = (): string => {
    const currentYear = new Date().getFullYear();
    const maxSeq = permits.reduce((max, p) => {
      const match = p.permitNumber.match(/PTW-\d{4}-(\d+)/);
      if (match) {
        const num = parseInt(match[1], 10);
        return num > max ? num : max;
      }
      return max;
    }, 45);

    const nextSeq = String(maxSeq + 1).padStart(4, '0');
    return `PTW-${currentYear}-${nextSeq}`;
  };

  const createPermit = async (
    data: Omit<Permit, 'id' | 'permitNumber' | 'createdAt' | 'updatedAt'>
  ): Promise<Permit> => {
    const id = `ptw-${Date.now()}`;
    const permitNumber = generateNextPermitNumber();
    const nowIso = new Date().toISOString();

    const newPermit: Permit = {
      ...data,
      id,
      permitNumber,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      if (user) {
        await setDoc(doc(db, 'permits', id), newPermit);
      }
      setPermits((prev) => [newPermit, ...prev]);
      return newPermit;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `permits/${id}`);
    }
  };

  const updatePermitStatus = async (
    permitId: string, 
    status: PermitStatus, 
    notes?: string, 
    signature?: string
  ) => {
    const nowIso = new Date().toISOString();
    const updatePayload: Partial<Permit> = {
      status,
      updatedAt: nowIso,
    };

    if (status === 'approved' || status === 'active') {
      updatePayload.approverId = user?.uid || 'sup-current';
      updatePayload.approverName = profile?.name || 'مشرف السلامة المعتمد';
      updatePayload.approverSignature = signature || `Certified HSE Approval - ${profile?.name || 'HSE Dept'}`;
      updatePayload.approvalDate = nowIso;
      if (notes) updatePayload.approvalNotes = notes;
    }

    if (status === 'cancelled') {
      updatePayload.cancellationReason = notes || 'تم الإلغاء بواسطة مسؤول السلامة';
    }

    try {
      if (user) {
        await updateDoc(doc(db, 'permits', permitId), updatePayload);
      }
      setPermits((prev) =>
        prev.map((p) => (p.id === permitId ? { ...p, ...updatePayload } : p))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `permits/${permitId}`);
    }
  };

  const updatePermit = async (permitId: string, data: Partial<Permit>) => {
    const existing = permits.find((p) => p.id === permitId);
    let finalStatus = data.status || existing?.status || 'active';

    // Auto-calculate status if endDateTime is modified
    if (data.endDateTime) {
      const endTimestamp = new Date(data.endDateTime).getTime();
      const currentTimestamp = Date.now();
      if (endTimestamp <= currentTimestamp) {
        finalStatus = 'expired';
      } else if (finalStatus === 'expired') {
        // If it was expired and the user extended the end date into the future, restore to active
        finalStatus = 'active';
      }
    }

    const payload: Partial<Permit> = {
      ...data,
      status: finalStatus,
      updatedAt: new Date().toISOString(),
      updatedBy: profile?.name || 'مستخدم النظام',
    };

    try {
      if (user) {
        await updateDoc(doc(db, 'permits', permitId), payload);
      }
      setPermits((prev) =>
        prev.map((p) => (p.id === permitId ? { ...p, ...payload } : p))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `permits/${permitId}`);
    }
  };

  const deletePermit = async (permitId: string) => {
    try {
      if (user) {
        await deleteDoc(doc(db, 'permits', permitId));
      }
      setPermits((prev) => prev.filter((p) => p.id !== permitId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `permits/${permitId}`);
    }
  };

  // Filtered sets
  const activePermits = useMemo(() => {
    return permits.filter((p) => p.status === 'active' || p.status === 'approved');
  }, [permits]);

  const draftPermits = useMemo(() => {
    return permits.filter((p) => p.status === 'draft');
  }, [permits]);

  const pendingPermits = useMemo(() => {
    return permits.filter((p) => p.status === 'pending_approval');
  }, [permits]);

  const archivedPermits = useMemo(() => {
    return permits.filter((p) => p.status === 'expired' || p.status === 'closed' || p.status === 'cancelled');
  }, [permits]);

  // Grouped Archive by Year and Month
  const groupedArchive = useMemo(() => {
    const groups: Record<string, Record<string, Permit[]>> = {};

    archivedPermits.forEach((p) => {
      const date = new Date(p.endDateTime || p.createdAt);
      const year = isNaN(date.getFullYear()) ? '2026' : String(date.getFullYear());
      const month = isNaN(date.getMonth()) ? '10' : String(date.getMonth() + 1).padStart(2, '0');

      if (!groups[year]) groups[year] = {};
      if (!groups[year][month]) groups[year][month] = [];

      groups[year][month].push(p);
    });

    return groups;
  }, [archivedPermits]);

  // Export to CSV with UTF-8 BOM for Arabic support
  const exportArchiveToCSV = (permitsToExport: Permit[] = archivedPermits) => {
    const headers = [
      'رقم التصريح',
      'عنوان العمل',
      'نوع التصريح',
      'الموقع',
      'المقاول المنفذ',
      'الحالة',
      'تاريخ البداية',
      'تاريخ النهاية',
      'طالب التصريح',
      'المعتمد'
    ];

    const typeLabels: Record<PermitType, string> = {
      hot_work: 'أعمال ساخنة ولحام',
      confined_space: 'أماكن مغلقة',
      working_at_height: 'ارتفاعات',
      electrical: 'عزل كهربائي LOTO',
      excavation: 'حفريات',
      hazardous_chemical: 'مواد كيميائية',
      general: 'عام',
    };

    const statusLabels: Record<PermitStatus, string> = {
      draft: 'مسودة',
      pending_approval: 'بانتظار الاعتماد',
      approved: 'معتمد',
      active: 'ساري',
      expired: 'منتهي',
      closed: 'مغلق ومكتمل',
      cancelled: 'ملغي',
    };

    const rows = permitsToExport.map((p) => [
      `"${p.permitNumber}"`,
      `"${p.title.replace(/"/g, '""')}"`,
      `"${typeLabels[p.type] || p.type}"`,
      `"${p.location.replace(/"/g, '""')}"`,
      `"${p.contractor.replace(/"/g, '""')}"`,
      `"${statusLabels[p.status] || p.status}"`,
      `"${p.startDateTime}"`,
      `"${p.endDateTime}"`,
      `"${p.requesterName.replace(/"/g, '""')}"`,
      `"${(p.approverName || '-').replace(/"/g, '""')}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `SAFE_SITE_Permits_Archive_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <PermitContext.Provider
      value={{
        permits,
        loading,
        createPermit,
        updatePermitStatus,
        updatePermit,
        deletePermit,
        activePermits,
        archivedPermits,
        draftPermits,
        pendingPermits,
        groupedArchive,
        exportArchiveToCSV,
        selectedPermitForPrint,
        setSelectedPermitForPrint,
      }}
    >
      {children}
    </PermitContext.Provider>
  );
};

export const usePermits = () => {
  const ctx = useContext(PermitContext);
  if (!ctx) throw new Error('usePermits must be used within PermitProvider');
  return ctx;
};
