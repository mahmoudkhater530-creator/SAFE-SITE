import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, onSnapshot, setDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Inspection, IncidentReport, MaintenanceTicket, Equipment, EquipmentDailyInspection } from '../types';
import { 
  INITIAL_INSPECTIONS, 
  INITIAL_INCIDENTS, 
  INITIAL_MAINTENANCE, 
  INITIAL_EQUIPMENT,
  INITIAL_EQUIPMENT_INSPECTIONS
} from '../data/mockData';
import { useAuth } from './AuthContext';

interface HseContextType {
  inspections: Inspection[];
  incidents: IncidentReport[];
  maintenance: MaintenanceTicket[];
  equipment: Equipment[];
  equipmentInspections: EquipmentDailyInspection[];
  loading: boolean;
  createInspection: (data: Omit<Inspection, 'id' | 'inspectionNumber' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateInspection: (id: string, data: Partial<Inspection>) => Promise<void>;
  createIncident: (data: Omit<IncidentReport, 'id' | 'incidentNumber' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateIncident: (id: string, data: Partial<IncidentReport>) => Promise<void>;
  createMaintenanceTicket: (data: Omit<MaintenanceTicket, 'id' | 'ticketNumber' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateMaintenanceTicket: (id: string, data: Partial<MaintenanceTicket>) => Promise<void>;
  updateMaintenanceStatus: (ticketId: string, status: MaintenanceTicket['status'], technician?: string, resolution?: string) => Promise<void>;
  createEquipment: (data: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateEquipment: (id: string, data: Partial<Equipment>) => Promise<void>;
  updateEquipmentStatus: (eqId: string, status: Equipment['status'], nextInspection?: string) => Promise<void>;
  createEquipmentDailyInspection: (data: Omit<EquipmentDailyInspection, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateEquipmentDailyInspection: (id: string, data: Partial<EquipmentDailyInspection>) => Promise<void>;
  deleteEquipmentDailyInspection: (id: string) => Promise<void>;
}

const HseContext = createContext<HseContextType | undefined>(undefined);

export const HseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile } = useAuth();
  const [inspections, setInspections] = useState<Inspection[]>(INITIAL_INSPECTIONS);
  const [incidents, setIncidents] = useState<IncidentReport[]>(INITIAL_INCIDENTS);
  const [maintenance, setMaintenance] = useState<MaintenanceTicket[]>(INITIAL_MAINTENANCE);
  const [equipment, setEquipment] = useState<Equipment[]>(INITIAL_EQUIPMENT);
  const [equipmentInspections, setEquipmentInspections] = useState<EquipmentDailyInspection[]>(INITIAL_EQUIPMENT_INSPECTIONS);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    // Inspections sync
    const unsubInsp = onSnapshot(collection(db, 'inspections'), (snap) => {
      if (!snap.empty) {
        const list: Inspection[] = [];
        snap.forEach(d => list.push({ id: d.id, ...d.data() } as Inspection));
        setInspections(list);
      }
    }, () => {});

    // Incidents sync
    const unsubInc = onSnapshot(collection(db, 'incidents'), (snap) => {
      if (!snap.empty) {
        const list: IncidentReport[] = [];
        snap.forEach(d => list.push({ id: d.id, ...d.data() } as IncidentReport));
        setIncidents(list);
      }
    }, () => {});

    // Maintenance sync
    const unsubMaint = onSnapshot(collection(db, 'maintenance'), (snap) => {
      if (!snap.empty) {
        const list: MaintenanceTicket[] = [];
        snap.forEach(d => list.push({ id: d.id, ...d.data() } as MaintenanceTicket));
        setMaintenance(list);
      }
    }, () => {});

    // Equipment sync
    const unsubEq = onSnapshot(collection(db, 'equipment'), (snap) => {
      if (!snap.empty) {
        const list: Equipment[] = [];
        snap.forEach(d => list.push({ id: d.id, ...d.data() } as Equipment));
        setEquipment(list);
      }
    }, () => {});

    // Equipment Daily Inspections sync
    const unsubEqInsp = onSnapshot(collection(db, 'equipment_inspections'), (snap) => {
      if (!snap.empty) {
        const list: EquipmentDailyInspection[] = [];
        snap.forEach(d => list.push({ id: d.id, ...d.data() } as EquipmentDailyInspection));
        setEquipmentInspections(list);
      } else {
        // Seed initial equipment cards
        INITIAL_EQUIPMENT_INSPECTIONS.forEach(async (item) => {
          try {
            await setDoc(doc(db, 'equipment_inspections', item.id), item);
          } catch (e) {
            console.warn('Fallback seed equipment inspection:', e);
          }
        });
        setEquipmentInspections(INITIAL_EQUIPMENT_INSPECTIONS);
      }
    }, (err) => {
      console.warn('Equipment inspections listener error:', err);
      setEquipmentInspections(INITIAL_EQUIPMENT_INSPECTIONS);
    });

    setLoading(false);

    return () => {
      unsubInsp();
      unsubInc();
      unsubMaint();
      unsubEq();
      unsubEqInsp();
    };
  }, [user]);

  const createInspection = async (data: Omit<Inspection, 'id' | 'inspectionNumber' | 'createdAt' | 'updatedAt'>) => {
    const id = `insp-${Date.now()}`;
    const seq = String(inspections.length + 13).padStart(3, '0');
    const inspectionNumber = `INSP-2026-${seq}`;
    const nowIso = new Date().toISOString();

    const newDoc: Inspection = {
      ...data,
      id,
      inspectionNumber,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      if (user) await setDoc(doc(db, 'inspections', id), newDoc);
      setInspections(prev => [newDoc, ...prev]);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `inspections/${id}`);
    }
  };

  const createIncident = async (data: Omit<IncidentReport, 'id' | 'incidentNumber' | 'createdAt' | 'updatedAt'>) => {
    const id = `inc-${Date.now()}`;
    const seq = String(incidents.length + 5).padStart(3, '0');
    const incidentNumber = `INC-2026-${seq}`;
    const nowIso = new Date().toISOString();

    const newDoc: IncidentReport = {
      ...data,
      id,
      incidentNumber,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      if (user) await setDoc(doc(db, 'incidents', id), newDoc);
      setIncidents(prev => [newDoc, ...prev]);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `incidents/${id}`);
    }
  };

  const createMaintenanceTicket = async (data: Omit<MaintenanceTicket, 'id' | 'ticketNumber' | 'createdAt' | 'updatedAt'>) => {
    const id = `mt-${Date.now()}`;
    const seq = String(maintenance.length + 90).padStart(3, '0');
    const ticketNumber = `MT-2026-${seq}`;
    const nowIso = new Date().toISOString();

    const newDoc: MaintenanceTicket = {
      ...data,
      id,
      ticketNumber,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      if (user) await setDoc(doc(db, 'maintenance', id), newDoc);
      setMaintenance(prev => [newDoc, ...prev]);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `maintenance/${id}`);
    }
  };

  const updateMaintenanceStatus = async (
    ticketId: string, 
    status: MaintenanceTicket['status'], 
    technician?: string, 
    resolution?: string
  ) => {
    const updatePayload: Partial<MaintenanceTicket> = {
      status,
      updatedAt: new Date().toISOString(),
    };
    if (technician) updatePayload.assignedTechnician = technician;
    if (resolution) updatePayload.resolutionNotes = resolution;

    try {
      if (user) await updateDoc(doc(db, 'maintenance', ticketId), updatePayload);
      setMaintenance(prev => prev.map(m => m.id === ticketId ? { ...m, ...updatePayload } : m));
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `maintenance/${ticketId}`);
    }
  };

  const createEquipment = async (data: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = `eq-${Date.now()}`;
    const nowIso = new Date().toISOString();
    const newDoc: Equipment = {
      ...data,
      id,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      if (user) await setDoc(doc(db, 'equipment', id), newDoc);
      setEquipment(prev => [newDoc, ...prev]);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `equipment/${id}`);
    }
  };

  const updateEquipmentStatus = async (eqId: string, status: Equipment['status'], nextInspection?: string) => {
    const updatePayload: Partial<Equipment> = {
      status,
      updatedAt: new Date().toISOString(),
    };
    if (nextInspection) updatePayload.nextInspectionDate = nextInspection;

    try {
      if (user) await updateDoc(doc(db, 'equipment', eqId), updatePayload);
      setEquipment(prev => prev.map(e => e.id === eqId ? { ...e, ...updatePayload } : e));
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `equipment/${eqId}`);
    }
  };

  const createEquipmentDailyInspection = async (
    data: Omit<EquipmentDailyInspection, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const id = `eq-insp-${Date.now()}`;
    const nowIso = new Date().toISOString();
    const newDoc: EquipmentDailyInspection = {
      ...data,
      id,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      if (user) await setDoc(doc(db, 'equipment_inspections', id), newDoc);
      setEquipmentInspections(prev => [newDoc, ...prev]);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `equipment_inspections/${id}`);
    }
  };

  const updateInspection = async (id: string, data: Partial<Inspection>) => {
    const payload = {
      ...data,
      updatedAt: new Date().toISOString(),
      updatedBy: profile?.name || 'مستخدم النظام',
    };
    try {
      if (user) await updateDoc(doc(db, 'inspections', id), payload);
      setInspections(prev => prev.map(item => item.id === id ? { ...item, ...payload } : item));
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `inspections/${id}`);
    }
  };

  const updateIncident = async (id: string, data: Partial<IncidentReport>) => {
    const payload = {
      ...data,
      updatedAt: new Date().toISOString(),
      updatedBy: profile?.name || 'مستخدم النظام',
    };
    try {
      if (user) await updateDoc(doc(db, 'incidents', id), payload);
      setIncidents(prev => prev.map(item => item.id === id ? { ...item, ...payload } : item));
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `incidents/${id}`);
    }
  };

  const updateMaintenanceTicket = async (id: string, data: Partial<MaintenanceTicket>) => {
    const payload = {
      ...data,
      updatedAt: new Date().toISOString(),
      updatedBy: profile?.name || 'مستخدم النظام',
    };
    try {
      if (user) await updateDoc(doc(db, 'maintenance', id), payload);
      setMaintenance(prev => prev.map(item => item.id === id ? { ...item, ...payload } : item));
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `maintenance/${id}`);
    }
  };

  const updateEquipment = async (id: string, data: Partial<Equipment>) => {
    const payload = {
      ...data,
      updatedAt: new Date().toISOString(),
      updatedBy: profile?.name || 'مستخدم النظام',
    };
    try {
      if (user) await updateDoc(doc(db, 'equipment', id), payload);
      setEquipment(prev => prev.map(item => item.id === id ? { ...item, ...payload } : item));
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `equipment/${id}`);
    }
  };

  const updateEquipmentDailyInspection = async (id: string, data: Partial<EquipmentDailyInspection>) => {
    const payload = {
      ...data,
      updatedAt: new Date().toISOString(),
      updatedBy: profile?.name || 'مستخدم النظام',
    };
    try {
      if (user) await updateDoc(doc(db, 'equipment_inspections', id), payload);
      setEquipmentInspections(prev => prev.map(item => item.id === id ? { ...item, ...payload } : item));
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `equipment_inspections/${id}`);
    }
  };

  const deleteEquipmentDailyInspection = async (id: string) => {
    try {
      if (user) await deleteDoc(doc(db, 'equipment_inspections', id));
      setEquipmentInspections(prev => prev.filter(item => item.id !== id));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `equipment_inspections/${id}`);
    }
  };

  return (
    <HseContext.Provider
      value={{
        inspections,
        incidents,
        maintenance,
        equipment,
        equipmentInspections,
        loading,
        createInspection,
        updateInspection,
        createIncident,
        updateIncident,
        createMaintenanceTicket,
        updateMaintenanceTicket,
        updateMaintenanceStatus,
        createEquipment,
        updateEquipment,
        updateEquipmentStatus,
        createEquipmentDailyInspection,
        updateEquipmentDailyInspection,
        deleteEquipmentDailyInspection,
      }}
    >
      {children}
    </HseContext.Provider>
  );
};

export const useHse = () => {
  const ctx = useContext(HseContext);
  if (!ctx) throw new Error('useHse must be used within HseProvider');
  return ctx;
};
