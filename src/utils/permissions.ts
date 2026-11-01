import { UserProfile, Permit, Inspection, MaintenanceTicket, IncidentReport, Equipment, EquipmentDailyInspection } from '../types';
import { User } from 'firebase/auth';

/**
 * Checks if a user is an Admin
 */
export const isUserAdmin = (user: User | null, profile: UserProfile | null): boolean => {
  if (user?.email === 'mahmoudkhater989@gmail.com') return true;
  return profile?.role === 'admin';
};

/**
 * Checks if a user is a Supervisor or Admin
 */
export const isUserSupervisor = (user: User | null, profile: UserProfile | null): boolean => {
  if (isUserAdmin(user, profile)) return true;
  return profile?.role === 'safety_supervisor';
};

/**
 * Permission check for editing a Permit to Work:
 * - Expired or cancelled: Admin only
 * - Otherwise: Admin, Supervisor, or Creator Worker
 */
export const canEditPermit = (
  permit: Permit,
  user: User | null,
  profile: UserProfile | null
): boolean => {
  const admin = isUserAdmin(user, profile);
  if (permit.status === 'expired' || permit.status === 'cancelled') {
    return admin;
  }
  if (admin || isUserSupervisor(user, profile)) {
    return true;
  }
  return !!user && permit.requesterId === user.uid;
};

/**
 * Permission check for editing a Safety Inspection:
 * - Admin, Supervisor, or Inspector Worker
 */
export const canEditInspection = (
  inspection: Inspection,
  user: User | null,
  profile: UserProfile | null
): boolean => {
  if (isUserAdmin(user, profile) || isUserSupervisor(user, profile)) {
    return true;
  }
  return !!user && inspection.inspectorId === user.uid;
};

/**
 * Permission check for editing a Maintenance / Breakdown Ticket:
 * - Closed ticket: Admin only
 * - Otherwise: Admin, Supervisor, or Reporter Worker
 */
export const canEditMaintenanceTicket = (
  ticket: MaintenanceTicket,
  user: User | null,
  profile: UserProfile | null
): boolean => {
  const admin = isUserAdmin(user, profile);
  if (ticket.status === 'closed') {
    return admin;
  }
  if (admin || isUserSupervisor(user, profile)) {
    return true;
  }
  return !!user && ticket.reporterId === user.uid;
};

/**
 * Permission check for editing an Incident Report:
 * - Closed incident: Admin only
 * - Otherwise: Admin, Supervisor, or Reporter Worker
 */
export const canEditIncidentReport = (
  incident: IncidentReport,
  user: User | null,
  profile: UserProfile | null
): boolean => {
  const admin = isUserAdmin(user, profile);
  if (incident.status === 'closed') {
    return admin;
  }
  if (admin || isUserSupervisor(user, profile)) {
    return true;
  }
  return !!user && incident.reporterId === user.uid;
};

/**
 * Permission check for editing an Equipment Registry Asset:
 * - Admin or Supervisor
 */
export const canEditEquipment = (
  _equipment: Equipment,
  user: User | null,
  profile: UserProfile | null
): boolean => {
  return isUserAdmin(user, profile) || isUserSupervisor(user, profile);
};

/**
 * Permission check for editing an Equipment Daily Inspection Card:
 * - Admin, Supervisor, or Inspector Worker
 */
export const canEditEquipmentInspection = (
  card: EquipmentDailyInspection,
  user: User | null,
  profile: UserProfile | null
): boolean => {
  if (isUserAdmin(user, profile) || isUserSupervisor(user, profile)) {
    return true;
  }
  return !!user && card.inspectorId === user.uid;
};
