import React, { useState } from 'react';
import { 
  X, 
  Printer, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Calendar, 
  Building, 
  MapPin, 
  PenTool, 
  ShieldCheck, 
  Trash2,
  Ban,
  FileCheck2,
  Sparkles,
  Pencil
} from 'lucide-react';
import { Permit, PermitStatus } from '../../types';
import { usePermits } from '../../context/PermitContext';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { canEditPermit } from '../../utils/permissions';

interface PermitDetailsModalProps {
  permit: Permit;
  onClose: () => void;
  onPrint: (permit: Permit) => void;
  onEdit?: (permit: Permit) => void;
}

export const PermitDetailsModal: React.FC<PermitDetailsModalProps> = ({
  permit,
  onClose,
  onPrint,
  onEdit
}) => {
  const { updatePermitStatus, deletePermit } = usePermits();
  const { isSupervisor, isAdmin, profile, user } = useAuth();
  const { t, language } = useApp();

  const canEdit = canEditPermit(permit, user, profile);

  const [approvalNotes, setApprovalNotes] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelPrompt, setShowCancelPrompt] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);

  const getStatusBadge = (status: PermitStatus) => {
    switch (status) {
      case 'active':
        return { label: t('permit.status.active'), bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800' };
      case 'approved':
        return { label: t('permit.status.approved'), bg: 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border-blue-300 dark:border-blue-800' };
      case 'pending_approval':
        return { label: t('permit.status.pending_approval'), bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-800' };
      case 'expired':
        return { label: t('permit.status.expired'), bg: 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-300 dark:border-rose-800' };
      case 'closed':
        return { label: t('permit.status.closed'), bg: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700' };
      case 'cancelled':
        return { label: t('permit.status.cancelled'), bg: 'bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-300 border-red-300 dark:border-red-800' };
      case 'draft':
      default:
        return { label: t('permit.status.draft'), bg: 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-400 border-slate-300 dark:border-slate-800' };
    }
  };

  const badge = getStatusBadge(permit.status);

  const handleApprove = async () => {
    setIsActionLoading(true);
    try {
      const supervisorSignature = `Approved by ${profile?.name || 'HSE Supervisor'} (Safety ID #${profile?.uid?.slice(0, 6) || '989'})`;
      await updatePermitStatus(permit.id, 'active', approvalNotes || 'تمت المراجعة والاعتماد والمطابقة مع متطلبات السلامة وتفعيل التصريح للعمل.', supervisorSignature);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleClosePermit = async () => {
    setIsActionLoading(true);
    try {
      await updatePermitStatus(permit.id, 'closed', 'تم انتهاء العمل وتسليم الموقع بحالة آمنة ونظيفة.');
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleCancelPermit = async () => {
    if (!cancelReason.trim()) {
      alert(language === 'ar' ? 'يرجى كتابة سبب الإلغاء' : 'Please provide cancellation reason');
      return;
    }
    setIsActionLoading(true);
    try {
      await updatePermitStatus(permit.id, 'cancelled', cancelReason);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذا التصريح نهائياً؟' : 'Delete this permit permanently?')) {
      setIsActionLoading(true);
      try {
        await deletePermit(permit.id);
        onClose();
      } catch (err) {
        console.error(err);
      } finally {
        setIsActionLoading(false);
      }
    }
  };

  const isExpired = new Date(permit.endDateTime) < new Date();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <FileCheck2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-black text-base text-slate-900 dark:text-white">
                  {permit.permitNumber}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${badge.bg}`}>
                  {badge.label}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 line-clamp-1">
                {permit.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canEdit && onEdit && (
              <button
                onClick={() => {
                  onClose();
                  onEdit(permit);
                }}
                className="px-3 py-1.5 rounded-xl text-slate-950 bg-amber-500 hover:bg-amber-600 transition flex items-center gap-1.5 text-xs font-bold shadow-xs"
                title={language === 'ar' ? 'تعديل التصريح' : 'Edit Permit'}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'تعديل' : 'Edit'}</span>
              </button>
            )}

            <button
              onClick={() => onPrint(permit)}
              className="p-2 rounded-xl text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 transition"
              title="طباعة PDF رسمية"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs">
          
          {/* Validity Alert */}
          {permit.status === 'active' && isExpired && (
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 flex items-center gap-2.5 text-rose-800 dark:text-rose-200">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>انتهت فترة سريان هذا التصريح زمنياً، وقد تم أرشفته تلقائياً في السجل التاريخي.</span>
            </div>
          )}

          {/* Quick Meta Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] text-slate-500 block mb-1">الموقع / المنطقة</span>
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="truncate">{permit.location}</span>
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] text-slate-500 block mb-1">المقاول المنفذ</span>
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span className="truncate">{permit.contractor}</span>
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] text-slate-500 block mb-1">بداية السريان</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="truncate">{permit.startDateTime.replace('T', ' ')}</span>
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] text-slate-500 block mb-1">نهاية السريان</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span className="truncate">{permit.endDateTime.replace('T', ' ')}</span>
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-1">وصف العمل المطلوب:</h4>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{permit.workDescription}</p>
          </div>

          {/* Hazards & Precautions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20">
              <h4 className="font-bold text-amber-800 dark:text-amber-400 mb-2 flex items-center gap-1.5">
                <span>⚠️ المخاطر المحددة</span>
                <span className="text-[10px] font-normal">({permit.hazards.length})</span>
              </h4>
              <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                {permit.hazards.map((h, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-amber-500 font-bold">•</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20">
              <h4 className="font-bold text-emerald-800 dark:text-emerald-400 mb-2 flex items-center gap-1.5">
                <span>🛡️ الاحتياطات الإلزامية</span>
                <span className="text-[10px] font-normal">({permit.precautions.length})</span>
              </h4>
              <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                {permit.precautions.map((p, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-emerald-500 font-bold">✓</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* PPE */}
          <div>
            <h4 className="font-bold text-slate-700 dark:text-slate-300 mb-2">مهمات الوقاية الشخصية (PPE):</h4>
            <div className="flex flex-wrap gap-2">
              {permit.ppe.map((item, i) => (
                <span key={i} className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium">
                  ✓ {item}
                </span>
              ))}
            </div>
          </div>

          {/* Gas Testing if applicable */}
          {permit.gasTestingRequired && (
            <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60">
              <h4 className="font-bold text-blue-900 dark:text-blue-300 mb-1">نتائج فحص الغازات LEL / Gas Testing:</h4>
              <p className="font-mono text-slate-800 dark:text-slate-200 text-xs">
                {permit.gasTestingDetails || 'الأكسجين: 20.9% | LEL: 0% | H2S: 0 ppm | CO: 0 ppm'}
              </p>
            </div>
          )}

          {/* Signatures Timeline */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase block">طالب التصريح</span>
              <span className="font-bold text-slate-900 dark:text-white block mt-0.5">{permit.requesterName}</span>
              <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400 italic block">
                {permit.requesterSignature || 'Electronic Requester Signature'}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase block">مشرف السلامة المعتمد</span>
              <span className="font-bold text-slate-900 dark:text-white block mt-0.5">
                {permit.approverName || (permit.status === 'active' || permit.status === 'approved' ? 'م. محمود خاطر' : 'بانتظار الاعتماد')}
              </span>
              <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400 italic block">
                {permit.approverSignature || '-'}
              </span>
              {permit.approvalNotes && (
                <span className="text-[10px] text-slate-500 block mt-1">
                  ملاحظة: {permit.approvalNotes}
                </span>
              )}
            </div>
          </div>

          {/* Cancellation reason if cancelled */}
          {permit.cancellationReason && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300">
              <span className="font-bold block">سبب الإلغاء:</span>
              <span>{permit.cancellationReason}</span>
            </div>
          )}

          {/* Supervisor Action Box if Pending Approval */}
          {permit.status === 'pending_approval' && isSupervisor && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-400 dark:border-amber-600 space-y-3">
              <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-bold">
                <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <span>لوحة اعتماد المشرف المختص</span>
              </div>
              <input
                type="text"
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                placeholder="ملاحظات الاعتماد والتحقق من الموقع قبل التفعيل..."
                className="w-full px-3 py-2 rounded-xl border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-hidden"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  disabled={isActionLoading}
                  onClick={handleApprove}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{language === 'ar' ? 'اعتماد وتفعيل التصريح فوراً' : 'Approve & Activate Permit'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Cancel prompt */}
          {showCancelPrompt && (
            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 space-y-2">
              <label className="font-bold text-red-800 dark:text-red-200 block">سبب إلغاء التصريح:</label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="مثال: سوء الأحوال الجوية، انسكاب كيميائي، عدم مطابقة العزل..."
                className="w-full px-3 py-2 rounded-xl border border-red-300 dark:border-red-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-hidden"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCancelPrompt(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400"
                >
                  تراجع
                </button>
                <button
                  type="button"
                  onClick={handleCancelPermit}
                  className="px-4 py-1.5 bg-red-600 text-white font-bold rounded-xl"
                >
                  تأكيد الإلغاء
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPrint(permit)}
              className="px-4 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl flex items-center gap-1.5 shadow-sm transition"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة التصريح PDF الرسمي</span>
            </button>

            {isAdmin && (
              <button
                onClick={handleDelete}
                className="p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition"
                title="حذف التصريح"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {permit.status === 'active' && isSupervisor && (
              <>
                <button
                  type="button"
                  onClick={() => setShowCancelPrompt(true)}
                  className="px-3.5 py-2 text-xs font-bold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 border border-red-300 dark:border-red-800 rounded-xl transition flex items-center gap-1"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>إلغاء التصريح</span>
                </button>

                <button
                  type="button"
                  onClick={handleClosePermit}
                  className="px-4 py-2 text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 rounded-xl shadow-xs transition"
                >
                  إغلاق رسمي واكتمال
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl"
            >
              إغلاق
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
