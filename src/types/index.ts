export type UserRole = 'admin' | 'safety_supervisor' | 'worker_contractor';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  phone?: string;
  company?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type PermitType = 
  | 'hot_work' 
  | 'confined_space' 
  | 'working_at_height' 
  | 'electrical' 
  | 'excavation' 
  | 'hazardous_chemical' 
  | 'general';

export type PermitStatus = 
  | 'draft' 
  | 'pending_approval' 
  | 'approved' 
  | 'active' 
  | 'expired' 
  | 'closed' 
  | 'cancelled';

export interface Permit {
  id: string;
  permitNumber: string;
  title: string;
  type: PermitType;
  location: string;
  contractor: string;
  workDescription: string;
  hazards: string[];
  precautions: string[];
  ppe: string[];
  gasTestingRequired?: boolean;
  gasTestingDetails?: string;
  startDateTime: string;
  endDateTime: string;
  status: PermitStatus;
  requesterId: string;
  requesterName: string;
  requesterSignature?: string;
  requesterDate?: string;
  approverId?: string;
  approverName?: string;
  approverSignature?: string;
  approvalDate?: string;
  approvalNotes?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface InspectionItem {
  id: string;
  category: string;
  question: string;
  status: 'compliant' | 'non_compliant' | 'not_applicable';
  notes?: string;
}

export interface CorrectiveAction {
  id: string;
  description: string;
  assignee: string;
  deadline: string;
  status: 'open' | 'in_progress' | 'closed';
}

export interface Inspection {
  id: string;
  inspectionNumber: string;
  title: string;
  location: string;
  inspectorId: string;
  inspectorName: string;
  date: string;
  status: 'in_progress' | 'completed' | 'action_required';
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  probability: number; // 1-5
  severity: number; // 1-5
  items: InspectionItem[];
  correctiveActions: CorrectiveAction[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

export type EquipmentCardType = 
  | 'forklift'        // كارت الفحص اليومي للكلارك
  | 'crane'           // كارت الفحص اليومي للونش
  | 'manlift'         // كارت الفحص اليومي للمان ليفت
  | 'drill'           // كارت فحص الشنيور
  | 'grinder'         // كارت فحص الصاروخ
  | 'bench_drill'     // كارت فحص المثقاب
  | 'welding'         // كارت فحص ماكينة اللحام
  | 'rotary_hammer';  // كارت فحص الهيلتي

export interface EquipmentInspectionCheckItem {
  id: string;
  label: string;
  status: 'ok' | 'not_ok' | 'na'; // سليم ✔ / غير سليم ✖ / نعم / لا
  notes?: string;
  isCritical?: boolean;
  category?: string;
}

export interface EquipmentDailyInspection {
  id: string;
  cardType: EquipmentCardType;
  equipmentNumber: string;
  equipmentType?: string;
  date: string;
  departmentOrLocation: string;
  operatorName: string;
  hourMeter?: string;
  items: EquipmentInspectionCheckItem[];
  liftingEquipmentItems?: EquipmentInspectionCheckItem[];
  operationalTestItems?: EquipmentInspectionCheckItem[];
  notes?: string;
  finalDecision: 'operational' | 'out_of_service'; // صالحة للتشغيل / غير صالحة ويمنع استخدامها
  shutdownReasonsTriggered?: string[];
  supervisorName?: string;
  operatorSignature?: string;
  supervisorSignature?: string;
  inspectorId?: string;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface IncidentReport {
  id: string;
  incidentNumber: string;
  type: 'injury' | 'near_miss' | 'property_damage' | 'environmental' | 'spill';
  severity: 'minor' | 'moderate' | 'severe' | 'critical';
  dateTime: string;
  location: string;
  reporterId: string;
  reporterName: string;
  injuredPersons?: string;
  description: string;
  rootCauses?: string;
  correctiveActions?: string;
  witnesses?: string;
  status: 'open' | 'investigating' | 'actions_pending' | 'closed';
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface MaintenanceTicket {
  id: string;
  ticketNumber: string;
  equipmentOrLocation: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'new' | 'in_progress' | 'repaired' | 'closed';
  reporterId: string;
  reporterName: string;
  assignedTechnician?: string;
  resolutionNotes?: string;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface Equipment {
  id: string;
  code: string;
  name: string;
  category: string;
  location: string;
  status: 'operational' | 'needs_maintenance' | 'out_of_service';
  lastInspectionDate: string;
  nextInspectionDate: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}
