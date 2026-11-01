import React, { useState } from 'react';
import { 
  Wrench, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  User, 
  Tag,
  ArrowRight,
  Pencil
} from 'lucide-react';
import { useHse } from '../../context/HseContext';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { MaintenanceTicket } from '../../types';
import { canEditMaintenanceTicket } from '../../utils/permissions';

export const MaintenanceTicketsView: React.FC = () => {
  const { maintenance, createMaintenanceTicket, updateMaintenanceTicket, updateMaintenanceStatus } = useHse();
  const { language } = useApp();
  const { profile, user, isSupervisor, isAdmin } = useAuth();

  const [showModal, setShowModal] = useState(false);
  const [editingTicket, setEditingTicket] = useState<MaintenanceTicket | null>(null);
  const [equipmentOrLocation, setEquipmentOrLocation] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<MaintenanceTicket['priority']>('medium');
  const [assignedTechnician, setAssignedTechnician] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');

  const handleOpenCreate = () => {
    setEditingTicket(null);
    setEquipmentOrLocation('');
    setDescription('');
    setPriority('medium');
    setAssignedTechnician('');
    setResolutionNotes('');
    setShowModal(true);
  };

  const handleOpenEdit = (ticket: MaintenanceTicket) => {
    setEditingTicket(ticket);
    setEquipmentOrLocation(ticket.equipmentOrLocation);
    setDescription(ticket.description);
    setPriority(ticket.priority);
    setAssignedTechnician(ticket.assignedTechnician || '');
    setResolutionNotes(ticket.resolutionNotes || '');
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipmentOrLocation.trim() || !description.trim()) {
      alert(language === 'ar' ? 'يرجى إدخال اسم المعدة أو الموقع ووصف العطل.' : 'Please enter equipment/location and description.');
      return;
    }

    try {
      if (editingTicket) {
        await updateMaintenanceTicket(editingTicket.id, {
          equipmentOrLocation,
          description,
          priority,
          assignedTechnician: assignedTechnician.trim() || undefined,
          resolutionNotes: resolutionNotes.trim() || undefined,
        });
        alert(language === 'ar' ? 'تم حفظ التعديلات على بلاغ الصيانة بنجاح' : 'Ticket updated successfully');
      } else {
        await createMaintenanceTicket({
          equipmentOrLocation,
          description,
          priority,
          status: 'new',
          reporterId: user?.uid || 'user-current',
          reporterName: profile?.name || 'فني صيانة الموقع'
        });
        alert(language === 'ar' ? 'تم تسجيل بلاغ الصيانة بنجاح' : 'Breakdown ticket created successfully');
      }
      setShowModal(false);
      setEditingTicket(null);
    } catch (err) {
      console.error('Error saving maintenance ticket:', err);
      alert(language === 'ar' ? 'حدث خطأ أثناء حفظ البلاغ' : 'Failed to save ticket');
    }
  };

  const getPriorityBadge = (p: MaintenanceTicket['priority']) => {
    switch (p) {
      case 'urgent': return { label: 'عاجل جداً (Urgent)', bg: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' };
      case 'high': return { label: 'مرتفع (High)', bg: 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300' };
      case 'medium': return { label: 'متوسط (Medium)', bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' };
      default: return { label: 'منخفض (Low)', bg: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300' };
    }
  };

  const getStatusBadge = (s: MaintenanceTicket['status']) => {
    switch (s) {
      case 'new': return { label: 'جديد', bg: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' };
      case 'in_progress': return { label: 'قيد الصيانة', bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' };
      case 'repaired': return { label: 'تم الإصلاح', bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' };
      case 'closed': return { label: 'مغلق', bg: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300' };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {language === 'ar' ? 'بلاغات الأعطال والصيانة الصناعية' : 'Breakdowns & Maintenance Tickets'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              {maintenance.length} بلاغات
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'ar'
              ? 'تسجيل الأعطال الميكانيكية والكهربائية وتعيين الفنيين وتتبع مسار الإصلاح'
              : 'Report equipment breakdowns and assign maintenance technicians'}
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-md transition hover:scale-102"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>{language === 'ar' ? 'تسجيل بلاغ عطل جديد' : 'New Breakdown Ticket'}</span>
        </button>
      </div>

      {/* Tickets List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {maintenance.map((ticket) => {
          const priorityBadge = getPriorityBadge(ticket.priority);
          const statusBadge = getStatusBadge(ticket.status);

          return (
            <div
              key={ticket.id}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-xs text-amber-600 dark:text-amber-400">
                      {ticket.ticketNumber}
                    </span>
                    {canEditMaintenanceTicket(ticket, user, profile) && (
                      <button
                        onClick={() => handleOpenEdit(ticket)}
                        className="p-1 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition"
                        title={language === 'ar' ? 'تعديل البلاغ' : 'Edit Ticket'}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${priorityBadge.bg}`}>
                      {priorityBadge.label}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${statusBadge.bg}`}>
                      {statusBadge.label}
                    </span>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                  🔧 {ticket.equipmentOrLocation}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                  {ticket.description}
                </p>

                {ticket.assignedTechnician && (
                  <div className="mt-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
                    <span className="font-bold text-slate-500 block">الفني المعين:</span>
                    <span>{ticket.assignedTechnician}</span>
                  </div>
                )}

                {ticket.resolutionNotes && (
                  <div className="mt-2 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-[11px] text-emerald-800 dark:text-emerald-300">
                    <span className="font-bold block">ملاحظات الإصلاح:</span>
                    <span>{ticket.resolutionNotes}</span>
                  </div>
                )}

                {ticket.updatedBy && (
                  <div className="mt-2 text-[10px] text-slate-400">
                    ✏️ عُدّل بواسطة: {ticket.updatedBy}
                  </div>
                )}
              </div>

              {/* Status Action Buttons */}
              {isSupervisor && ticket.status !== 'closed' && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex gap-2">
                  {ticket.status === 'new' && (
                    <button
                      onClick={() => updateMaintenanceStatus(ticket.id, 'in_progress', 'م. رامي غنيم (فني الصيانة)')}
                      className="flex-1 py-1.5 text-xs font-bold rounded-xl bg-amber-500 text-slate-950 hover:bg-amber-600 transition"
                    >
                      بدء الصيانة وتعيين فني
                    </button>
                  )}
                  {ticket.status === 'in_progress' && (
                    <button
                      onClick={() => updateMaintenanceStatus(ticket.id, 'repaired', undefined, 'تم استبدال الخرطوم واختبار الضغط بنجاح')}
                      className="flex-1 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition"
                    >
                      تأكيد الإصلاح
                    </button>
                  )}
                  {ticket.status === 'repaired' && (
                    <button
                      onClick={() => updateMaintenanceStatus(ticket.id, 'closed')}
                      className="flex-1 py-1.5 text-xs font-bold rounded-xl bg-slate-800 text-white hover:bg-slate-900 transition"
                    >
                      إغلاق البلاغ
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* New / Edit Maintenance Ticket Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {editingTicket 
                ? (language === 'ar' ? `تعديل بلاغ الصيانة - ${editingTicket.ticketNumber}` : `Edit Maintenance Ticket - ${editingTicket.ticketNumber}`)
                : (language === 'ar' ? 'تسجيل بلاغ عطل أو طلب صيانة' : 'New Maintenance Ticket')
              }
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">المعدة أو الموقع المتأثر *</label>
                <input
                  type="text"
                  required
                  value={equipmentOrLocation}
                  onChange={(e) => setEquipmentOrLocation(e.target.value)}
                  placeholder="مثال: الرافعة الشوكية FL-04 أو مضخة التغذية P-102"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">درجة الأولوية</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as MaintenanceTicket['priority'])}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="urgent">عاجل جداً (Urgent) - توقف خط الإنتاج أو خطر أمان</option>
                  <option value="high">مرتفع (High)</option>
                  <option value="medium">متوسط (Medium)</option>
                  <option value="low">منخفض (Low)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1">وصف العطل بالتفصيل *</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="صف العطل، الأصوات الغريبة، التسريبات، أو أي أسباب ظاهرة..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              {isSupervisor && (
                <>
                  <div>
                    <label className="block font-bold mb-1">الفني المعين (اختياري)</label>
                    <input
                      type="text"
                      value={assignedTechnician}
                      onChange={(e) => setAssignedTechnician(e.target.value)}
                      placeholder="اسم الفني المسؤول"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">ملاحظات الإصلاح والإغلاق (اختياري)</label>
                    <textarea
                      rows={2}
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      placeholder="الإجراءات المتخذة أو قطع الغيار المستبدلة..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingTicket(null);
                  }}
                  className="px-4 py-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold"
                >
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
                >
                  {editingTicket 
                    ? (language === 'ar' ? 'حفظ التعديلات' : 'Save Changes')
                    : (language === 'ar' ? 'إرسال البلاغ' : 'Submit Ticket')
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
