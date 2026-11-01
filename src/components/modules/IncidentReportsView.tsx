import React, { useState } from 'react';
import { 
  AlertTriangle, 
  Plus, 
  Printer, 
  Calendar, 
  MapPin, 
  User, 
  ShieldAlert, 
  Users, 
  CheckCircle2,
  X,
  Pencil
} from 'lucide-react';
import { useHse } from '../../context/HseContext';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { IncidentReport } from '../../types';
import { canEditIncidentReport } from '../../utils/permissions';

export const IncidentReportsView: React.FC = () => {
  const { incidents, createIncident, updateIncident } = useHse();
  const { language } = useApp();
  const { profile, user, isAdmin, isSupervisor } = useAuth();

  const [showModal, setShowModal] = useState(false);
  const [editingIncident, setEditingIncident] = useState<IncidentReport | null>(null);
  const [selectedIncidentForPrint, setSelectedIncidentForPrint] = useState<IncidentReport | null>(null);

  const [type, setType] = useState<IncidentReport['type']>('near_miss');
  const [severity, setSeverity] = useState<IncidentReport['severity']>('moderate');
  const [location, setLocation] = useState('');
  const [dateTime, setDateTime] = useState(new Date().toISOString().slice(0, 16));
  const [injuredPersons, setInjuredPersons] = useState('لا توجد إصابات بشرية');
  const [description, setDescription] = useState('');
  const [rootCauses, setRootCauses] = useState('');
  const [correctiveActions, setCorrectiveActions] = useState('');
  const [witnesses, setWitnesses] = useState('');

  const handleOpenCreate = () => {
    setEditingIncident(null);
    setType('near_miss');
    setSeverity('moderate');
    setLocation('');
    setDateTime(new Date().toISOString().slice(0, 16));
    setInjuredPersons('لا توجد إصابات بشرية');
    setDescription('');
    setRootCauses('');
    setCorrectiveActions('');
    setWitnesses('');
    setShowModal(true);
  };

  const handleOpenEdit = (inc: IncidentReport) => {
    setEditingIncident(inc);
    setType(inc.type);
    setSeverity(inc.severity);
    setLocation(inc.location);
    setDateTime(inc.dateTime || new Date().toISOString().slice(0, 16));
    setInjuredPersons(inc.injuredPersons || 'لا توجد إصابات بشرية');
    setDescription(inc.description);
    setRootCauses(inc.rootCauses || '');
    setCorrectiveActions(inc.correctiveActions || '');
    setWitnesses(inc.witnesses || '');
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim() || !description.trim()) {
      alert(language === 'ar' ? 'يرجى إدخال الموقع والوصف التفصيلي للواقعة.' : 'Please enter location and description.');
      return;
    }

    try {
      if (editingIncident) {
        await updateIncident(editingIncident.id, {
          type,
          severity,
          location,
          dateTime,
          injuredPersons,
          description,
          rootCauses,
          correctiveActions,
          witnesses,
        });
        alert(language === 'ar' ? 'تم حفظ التعديلات على تقرير الحادث بنجاح' : 'Incident report updated successfully');
      } else {
        await createIncident({
          type,
          severity,
          dateTime,
          location,
          reporterId: user?.uid || 'user-current',
          reporterName: profile?.name || 'محرر البلاغ',
          injuredPersons,
          description,
          rootCauses,
          correctiveActions,
          witnesses,
          status: 'open'
        });
        alert(language === 'ar' ? 'تم تسجيل تقرير الحادث بنجاح' : 'Incident reported successfully');
      }
      setShowModal(false);
      setEditingIncident(null);
    } catch (err) {
      console.error('Error saving incident report:', err);
      alert(language === 'ar' ? 'حدث خطأ أثناء حفظ التقرير' : 'Failed to save incident report');
    }
  };

  const getTypeBadge = (t: IncidentReport['type']) => {
    switch (t) {
      case 'injury': return { label: 'إصابة عمل (Injury)', bg: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' };
      case 'near_miss': return { label: 'شبه حادث (Near Miss)', bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' };
      case 'property_damage': return { label: 'تلف ممتلكات (Damage)', bg: 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300' };
      case 'environmental': return { label: 'حادث بيئي (Environmental)', bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' };
      default: return { label: 'انسكاب مواد', bg: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {language === 'ar' ? 'تقارير الحوادث وشبه الحوادث (Incidents & Near-Miss)' : 'Incident & Near-Miss Reports'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              {incidents.length} تقارير مسجلة
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'ar'
              ? 'توثيق الحوادث وتحليل الأسباب الجذرية (Root Cause Analysis) والإجراءات التصحيحية'
              : 'Log incidents, root causes and preventive actions with PDF generation'}
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs flex items-center justify-center gap-2 shadow-md transition hover:scale-102"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>{language === 'ar' ? 'تسجيل بلاغ حادث جديد' : 'Report New Incident'}</span>
        </button>
      </div>

      {/* Incidents List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {incidents.map((inc) => {
          const typeBadge = getTypeBadge(inc.type);

          return (
            <div
              key={inc.id}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-xs text-rose-600 dark:text-rose-400">
                    {inc.incidentNumber}
                  </span>
                  {canEditIncidentReport(inc, user, profile) && (
                    <button
                      onClick={() => handleOpenEdit(inc)}
                      className="p-1 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                      title={language === 'ar' ? 'تعديل التقرير' : 'Edit Report'}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${typeBadge.bg}`}>
                  {typeBadge.label}
                </span>
              </div>

              <div>
                <div className="flex items-center gap-3 text-xs text-slate-500 mb-2">
                  <span>📍 {inc.location}</span>
                  <span>📅 {inc.dateTime.replace('T', ' ')}</span>
                  {inc.updatedBy && (
                    <span className="text-[10px] text-slate-400">✏️ عُدّل بواسطة: {inc.updatedBy}</span>
                  )}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {inc.description}
                </p>
              </div>

              {inc.injuredPersons && (
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs">
                  <span className="font-bold text-slate-500 block mb-0.5">المصابين:</span>
                  <span className="text-slate-800 dark:text-slate-200">{inc.injuredPersons}</span>
                </div>
              )}

              {inc.rootCauses && (
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs">
                  <span className="font-bold text-amber-800 dark:text-amber-400 block mb-0.5">الأسباب الجذرية (RCA):</span>
                  <p className="text-slate-800 dark:text-slate-200">{inc.rootCauses}</p>
                </div>
              )}

              {inc.correctiveActions && (
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
                  <span className="font-bold text-emerald-800 dark:text-emerald-400 block mb-0.5">الإجراءات التصحيحية المانعة للتكرار:</span>
                  <p className="text-slate-800 dark:text-slate-200">{inc.correctiveActions}</p>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                <span>المبلغ: {inc.reporterName}</span>
                <button
                  onClick={() => setSelectedIncidentForPrint(inc)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold flex items-center gap-1.5 transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>طباعة التقرير PDF</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* New / Edit Incident Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {editingIncident
                ? (language === 'ar' ? `تعديل تقرير الحادث - ${editingIncident.incidentNumber}` : `Edit Incident Report - ${editingIncident.incidentNumber}`)
                : (language === 'ar' ? 'تسجيل تقرير حادث أو شبه حادث صناعي' : 'New Incident Report')
              }
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">نوع الحادث</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as IncidentReport['type'])}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="near_miss">شبه حادث (Near Miss)</option>
                    <option value="injury">إصابة عمل (Injury)</option>
                    <option value="property_damage">تلف ممتلكات (Property Damage)</option>
                    <option value="environmental">حادث بيئي (Environmental)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">درجة الخطورة</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as IncidentReport['severity'])}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="minor">بسيطة (Minor)</option>
                    <option value="moderate">متوسطة (Moderate)</option>
                    <option value="severe">شديدة (Severe)</option>
                    <option value="critical">حرجة (Critical)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">الموقع والمكان الدقيق *</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="منطقة التحميل والتفريغ - رصيف 2"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">المصابين (إن وجد)</label>
                <input
                  type="text"
                  value={injuredPersons}
                  onChange={(e) => setInjuredPersons(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">وصف تفصيلي للواقعة *</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">الأسباب الجذرية (Root Causes)</label>
                <textarea
                  rows={2}
                  value={rootCauses}
                  onChange={(e) => setRootCauses(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">الإجراءات التصحيحية المتخذة</label>
                <textarea
                  rows={2}
                  value={correctiveActions}
                  onChange={(e) => setCorrectiveActions(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">الشهود الحاضرين</label>
                <input
                  type="text"
                  value={witnesses}
                  onChange={(e) => setWitnesses(e.target.value)}
                  placeholder="أسماء العاملين الحاضرين"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingIncident(null);
                  }}
                  className="px-4 py-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold"
                >
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold"
                >
                  {editingIncident 
                    ? (language === 'ar' ? 'حفظ التعديلات' : 'Save Changes')
                    : (language === 'ar' ? 'حفظ البلاغ' : 'Save Incident')
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Incident Print View Modal */}
      {selectedIncidentForPrint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs print:p-0 print:bg-white print:static">
          <div className="bg-white text-slate-900 max-w-3xl w-full rounded-2xl p-8 border border-slate-300 shadow-2xl print:border-none print:shadow-none" dir="rtl">
            <div className="no-print flex justify-between items-center mb-4 border-b pb-3">
              <span className="font-bold text-sm">معاينة طباعة تقرير الحادث</span>
              <div className="flex gap-2">
                <button onClick={() => window.print()} className="px-3 py-1.5 bg-amber-500 text-black font-bold text-xs rounded-lg">
                  طباعة
                </button>
                <button onClick={() => setSelectedIncidentForPrint(null)} className="p-1.5 text-slate-500">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="border-b-2 border-black pb-3 mb-4 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-black">SAFE SITE - تقرير تحقيق الحوادث والسلامة</h2>
                <p className="text-xs text-slate-600">Incident Investigation & HSE Corrective Actions</p>
              </div>
              <div className="text-end font-mono font-bold">
                <div>رقم البلاغ: {selectedIncidentForPrint.incidentNumber}</div>
                <div className="text-xs text-slate-500">{selectedIncidentForPrint.dateTime.replace('T', ' ')}</div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 border rounded">
                <div><strong>الموقع:</strong> {selectedIncidentForPrint.location}</div>
                <div><strong>نوع الحادث:</strong> {selectedIncidentForPrint.type}</div>
                <div><strong>المصابين:</strong> {selectedIncidentForPrint.injuredPersons || 'لا توجد إصابات'}</div>
                <div><strong>المبلغ:</strong> {selectedIncidentForPrint.reporterName}</div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 border-b pb-1">وصف الحادث:</h4>
                <p className="mt-1 leading-relaxed">{selectedIncidentForPrint.description}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 border-b pb-1">الأسباب الجذرية (Root Causes):</h4>
                <p className="mt-1 leading-relaxed">{selectedIncidentForPrint.rootCauses || '-'}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 border-b pb-1">الإجراءات التصحيحية لمنع التكرار:</h4>
                <p className="mt-1 leading-relaxed">{selectedIncidentForPrint.correctiveActions || '-'}</p>
              </div>

              <div className="pt-6 mt-6 border-t-2 border-black grid grid-cols-2 gap-4 text-center font-bold">
                <div>توقيع محقق السلامة: ____________________</div>
                <div>اعتماد مدير السلامة الصناعية: ____________________</div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
