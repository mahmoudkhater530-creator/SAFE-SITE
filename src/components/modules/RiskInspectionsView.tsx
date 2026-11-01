import React, { useState } from 'react';
import { 
  ClipboardCheck, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  MinusCircle, 
  AlertTriangle, 
  Calendar, 
  MapPin, 
  User, 
  ShieldAlert,
  ArrowRight,
  Pencil
} from 'lucide-react';
import { useHse } from '../../context/HseContext';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Inspection } from '../../types';
import { canEditInspection } from '../../utils/permissions';

export const RiskInspectionsView: React.FC = () => {
  const { inspections, createInspection, updateInspection } = useHse();
  const { language } = useApp();
  const { profile, user } = useAuth();

  const [showModal, setShowModal] = useState(false);
  const [editingInspection, setEditingInspection] = useState<Inspection | null>(null);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [probability, setProbability] = useState(2);
  const [severity, setSeverity] = useState(3);
  const [notes, setNotes] = useState('');

  const calculateRisk = (prob: number, sev: number) => {
    const score = prob * sev;
    if (score >= 15) return { label: 'حرج جداً (Critical)', color: 'bg-rose-500 text-white', level: 'critical' as const };
    if (score >= 10) return { label: 'مرتفع (High)', color: 'bg-orange-500 text-white', level: 'high' as const };
    if (score >= 5) return { label: 'متوسط (Medium)', color: 'bg-amber-500 text-slate-950', level: 'medium' as const };
    return { label: 'منخفض (Low)', color: 'bg-emerald-500 text-white', level: 'low' as const };
  };

  const handleOpenCreate = () => {
    setEditingInspection(null);
    setTitle('');
    setLocation('');
    setProbability(2);
    setSeverity(3);
    setNotes('');
    setShowModal(true);
  };

  const handleOpenEdit = (insp: Inspection) => {
    setEditingInspection(insp);
    setTitle(insp.title);
    setLocation(insp.location);
    setProbability(insp.probability || 2);
    setSeverity(insp.severity || 3);
    setNotes(insp.notes || '');
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) {
      alert(language === 'ar' ? 'يرجى استكمال الحقول الإلزامية: العنوان والموقع.' : 'Please fill required fields.');
      return;
    }

    const risk = calculateRisk(probability, severity);

    try {
      if (editingInspection) {
        await updateInspection(editingInspection.id, {
          title,
          location,
          probability,
          severity,
          riskLevel: risk.level,
          notes,
        });
        alert(language === 'ar' ? 'تم حفظ التعديلات بنجاح' : 'Inspection updated successfully');
      } else {
        await createInspection({
          title,
          location,
          inspectorId: user?.uid || 'insp-current',
          inspectorName: profile?.name || 'مفتش السلامة الصناعية',
          date: new Date().toISOString().slice(0, 10),
          status: 'action_required',
          riskLevel: risk.level,
          probability,
          severity,
          items: [
            { id: '1', category: 'الكهرباء', question: 'لوحات الكهرباء مغلقة ومحكمة العزل؟', status: 'compliant' },
            { id: '2', category: 'الحريق', question: 'طفايات الحريق سالكة ومطابقة للضغط الأخضر؟', status: 'compliant' },
            { id: '3', category: 'الممرات', question: 'الممرات خالية من العوائق والمواد القابلة للاشتعال؟', status: 'non_compliant', notes: 'تراكم أخشاب بالممر' },
          ],
          correctiveActions: [
            { id: 'ca-1', description: 'إزالة العوائق فوراً وإعادة الفحص', assignee: 'مسؤول الموقع', deadline: '2026-11-05', status: 'open' }
          ],
          notes
        });
        alert(language === 'ar' ? 'تم تسجيل الفحص التفتيشي بنجاح' : 'Inspection logged successfully');
      }

      setShowModal(false);
      setEditingInspection(null);
    } catch (err) {
      console.error('Error saving inspection:', err);
      alert(language === 'ar' ? 'حدث خطأ أثناء الحفظ' : 'Failed to save');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {language === 'ar' ? 'التفتيش على المخاطر وتقييم المخاطر (Risk Assessment)' : 'Risk Inspections & Matrix'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              {inspections.length} جولات تفتيش
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'ar' 
              ? 'قوائم فحص تفتيشية ومصفوفة تقييم المخاطر (الاحتمالية × الشدة) والإجراءات التصحيحية'
              : 'Safety checklist audits and 5x5 risk evaluation matrix'}
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-md transition hover:scale-102"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>{language === 'ar' ? 'إجراء فحص تفتيشي جديد' : 'New Inspection'}</span>
        </button>
      </div>

      {/* 5x5 Risk Matrix Preview Box */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            <span>مصفوفة تقييم المخاطر المعتمدة (5x5 Risk Matrix: Probability × Severity)</span>
          </h3>
          <div className="flex items-center gap-2 text-[10px] font-bold">
            <span className="px-2 py-0.5 rounded bg-emerald-500 text-white">منخفض 1-4</span>
            <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950">متوسط 5-9</span>
            <span className="px-2 py-0.5 rounded bg-orange-500 text-white">مرتفع 10-14</span>
            <span className="px-2 py-0.5 rounded bg-rose-600 text-white">حرج 15-25</span>
          </div>
        </div>
      </div>

      {/* Inspections List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {inspections.map((insp) => {
          const risk = calculateRisk(insp.probability || 3, insp.severity || 3);

          return (
            <div
              key={insp.id}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-xs text-amber-600 dark:text-amber-400">
                    {insp.inspectionNumber}
                  </span>
                  {canEditInspection(insp, user, profile) && (
                    <button
                      onClick={() => handleOpenEdit(insp)}
                      className="p-1 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition"
                      title={language === 'ar' ? 'تعديل التفتيش' : 'Edit Inspection'}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${risk.color}`}>
                  {risk.label}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                  {insp.title}
                </h3>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span>📍 {insp.location}</span>
                  <span>📅 {insp.date}</span>
                  {insp.updatedBy && (
                    <span className="text-[10px] text-slate-400">✏️ عُدّل بواسطة: {insp.updatedBy}</span>
                  )}
                </div>
              </div>

              {/* Items checklist */}
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">بنود التفتيش:</span>
                {insp.items.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-2 text-xs">
                    <span className="text-slate-800 dark:text-slate-200">{item.question}</span>
                    <span className={`shrink-0 px-2 py-0.5 rounded-md font-bold text-[10px] ${
                      item.status === 'compliant'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : item.status === 'non_compliant'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                    }`}>
                      {item.status === 'compliant' ? 'مطابق ✓' : item.status === 'non_compliant' ? 'غير مطابق ✗' : 'لا ينطبق'}
                    </span>
                  </div>
                ))}
              </div>

              {/* Corrective Actions */}
              {insp.correctiveActions.length > 0 && (
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs">
                  <span className="text-[10px] font-bold text-amber-800 dark:text-amber-400 block mb-1">
                    إجراءات تصحيحية مطلوبة:
                  </span>
                  {insp.correctiveActions.map((ca) => (
                    <div key={ca.id} className="text-slate-800 dark:text-slate-200 font-medium">
                      • {ca.description} (المسؤول: {ca.assignee} - المهلة: {ca.deadline})
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* New / Edit Inspection Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {editingInspection 
                ? (language === 'ar' ? `تعديل جولة التفتيش - ${editingInspection.inspectionNumber}` : `Edit Inspection - ${editingInspection.inspectionNumber}`)
                : (language === 'ar' ? 'تسجيل جولة تفتيش وتقييم مخاطر جديدة' : 'New Safety Inspection')
              }
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">عنوان الفحص والتفتيش *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: فحص دوري لمخارج الطوارئ ومهمات الإطفاء"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">الموقع / المبنى *</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="المستودع الرئيسي - وحدة التخزين 1"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">الاحتمالية (1 - 5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={probability}
                    onChange={(e) => setProbability(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">الشدة والأثر (1 - 5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={severity}
                    onChange={(e) => setSeverity(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">ملاحظات المفتش</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingInspection(null);
                  }}
                  className="px-4 py-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold"
                >
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
                >
                  {editingInspection 
                    ? (language === 'ar' ? 'حفظ التعديلات' : 'Save Changes')
                    : (language === 'ar' ? 'حفظ الفحص' : 'Save Inspection')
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
