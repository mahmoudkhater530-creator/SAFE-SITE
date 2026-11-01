import React, { useState, useEffect } from 'react';
import { 
  X, 
  Check, 
  AlertTriangle, 
  ShieldAlert, 
  FileCheck2, 
  Calendar, 
  User, 
  Building, 
  Clock, 
  CheckCircle2, 
  XCircle,
  HelpCircle,
  Pencil
} from 'lucide-react';
import { useHse } from '../../context/HseContext';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { EquipmentCardType, EquipmentInspectionCheckItem, EquipmentDailyInspection } from '../../types';
import { 
  EQUIPMENT_CARD_TEMPLATES, 
  getDefaultChecklistForType,
  CRANE_LIFTING_CHECKLIST,
  MANLIFT_SECTION_1,
  MANLIFT_SECTION_2,
  MANLIFT_SECTION_3,
  MANLIFT_SECTION_4
} from '../../data/equipmentInspectionTemplates';

interface EquipmentDailyInspectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCardType?: EquipmentCardType;
  inspectionToEdit?: EquipmentDailyInspection | null;
}

export const EquipmentDailyInspectionModal: React.FC<EquipmentDailyInspectionModalProps> = ({
  isOpen,
  onClose,
  defaultCardType = 'forklift',
  inspectionToEdit,
}) => {
  const { createEquipmentDailyInspection, updateEquipmentDailyInspection } = useHse();
  const { profile, user } = useAuth();
  const { language } = useApp();

  const [cardType, setCardType] = useState<EquipmentCardType>(inspectionToEdit?.cardType || defaultCardType);
  const [equipmentNumber, setEquipmentNumber] = useState(defaultCardType === 'forklift' ? 'FL-04' : defaultCardType === 'crane' ? 'CR-02' : defaultCardType === 'manlift' ? 'ML-01' : 'TL-01');
  const [equipmentType, setEquipmentType] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [departmentOrLocation, setDepartmentOrLocation] = useState('المستودع الرئيسي / ورشة العمليات');
  const [operatorName, setOperatorName] = useState(profile?.name || 'سعيد عبد الله');
  const [hourMeter, setHourMeter] = useState('2450.0');
  const [supervisorName, setSupervisorName] = useState('م. محمود خاطر (مشرف سلامة)');

  // Main items
  const [items, setItems] = useState<EquipmentInspectionCheckItem[]>(() => getDefaultChecklistForType(defaultCardType));
  
  // Specific crane lifting items
  const [craneLiftingItems, setCraneLiftingItems] = useState<EquipmentInspectionCheckItem[]>(() => 
    JSON.parse(JSON.stringify(CRANE_LIFTING_CHECKLIST))
  );

  // Specific manlift testing items
  const [manliftTestItems, setManliftTestItems] = useState<EquipmentInspectionCheckItem[]>(() => 
    JSON.parse(JSON.stringify(MANLIFT_SECTION_4))
  );

  const [notes, setNotes] = useState('');
  const [finalDecision, setFinalDecision] = useState<'operational' | 'out_of_service'>('operational');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (inspectionToEdit) {
      setCardType(inspectionToEdit.cardType);
      setEquipmentNumber(inspectionToEdit.equipmentNumber);
      setEquipmentType(inspectionToEdit.equipmentType || '');
      setDate(inspectionToEdit.date);
      setDepartmentOrLocation(inspectionToEdit.departmentOrLocation);
      setOperatorName(inspectionToEdit.operatorName);
      setHourMeter(inspectionToEdit.hourMeter || '');
      setSupervisorName(inspectionToEdit.supervisorName || '');
      setItems(inspectionToEdit.items || []);
      if (inspectionToEdit.liftingEquipmentItems) {
        setCraneLiftingItems(inspectionToEdit.liftingEquipmentItems);
      }
      if (inspectionToEdit.operationalTestItems) {
        setManliftTestItems(inspectionToEdit.operationalTestItems);
      }
      setNotes(inspectionToEdit.notes || '');
      setFinalDecision(inspectionToEdit.finalDecision);
    } else {
      setCardType(defaultCardType);
      setItems(getDefaultChecklistForType(defaultCardType));
      setCraneLiftingItems(JSON.parse(JSON.stringify(CRANE_LIFTING_CHECKLIST)));
      setManliftTestItems(JSON.parse(JSON.stringify(MANLIFT_SECTION_4)));
      setDate(new Date().toISOString().slice(0, 10));
      setNotes('');
      setFinalDecision('operational');
    }
  }, [inspectionToEdit, defaultCardType, isOpen]);

  if (!isOpen) return null;

  const currentTemplate = EQUIPMENT_CARD_TEMPLATES[cardType];

  const handleCardTypeChange = (newType: EquipmentCardType) => {
    setCardType(newType);
    setItems(getDefaultChecklistForType(newType));
    if (newType === 'forklift') {
      setEquipmentNumber('FL-04');
      setEquipmentType('كلارك شوكي ديزل 3 طن');
    } else if (newType === 'crane') {
      setEquipmentNumber('CR-02');
      setEquipmentType('ونش تلسكوبي مجنزرة 50 طن');
    } else if (newType === 'manlift') {
      setEquipmentNumber('ML-01');
      setEquipmentType('Boom Lift 26m JLG');
    } else {
      setEquipmentNumber(`${newType.slice(0, 2).toUpperCase()}-10`);
      setEquipmentType(EQUIPMENT_CARD_TEMPLATES[newType].titleAr);
    }
  };

  const handleItemStatusChange = (
    list: EquipmentInspectionCheckItem[], 
    setList: React.Dispatch<React.SetStateAction<EquipmentInspectionCheckItem[]>>, 
    id: string, 
    newStatus: 'ok' | 'not_ok' | 'na'
  ) => {
    setList(list.map(it => it.id === id ? { ...it, status: newStatus } : it));

    // If marked not_ok on critical, suggest out of service
    if (newStatus === 'not_ok') {
      const item = list.find(it => it.id === id);
      if (item?.isCritical) {
        setFinalDecision('out_of_service');
      }
    }
  };

  const handleItemNoteChange = (
    list: EquipmentInspectionCheckItem[], 
    setList: React.Dispatch<React.SetStateAction<EquipmentInspectionCheckItem[]>>, 
    id: string, 
    note: string
  ) => {
    setList(list.map(it => it.id === id ? { ...it, notes: note } : it));
  };

  // Detect any failed items
  const failedItems = [
    ...items.filter(it => it.status === 'not_ok'),
    ...(cardType === 'crane' ? craneLiftingItems.filter(it => it.status === 'not_ok') : []),
    ...(cardType === 'manlift' ? manliftTestItems.filter(it => it.status === 'not_ok') : [])
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipmentNumber.trim() || !operatorName.trim()) {
      alert(language === 'ar' ? 'يرجى إدخال رقم المعدة واسم المشغل/السائق.' : 'Please enter equipment number and operator name.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (inspectionToEdit) {
        await updateEquipmentDailyInspection(inspectionToEdit.id, {
          cardType,
          equipmentNumber,
          equipmentType,
          date,
          departmentOrLocation,
          operatorName,
          hourMeter: currentTemplate.fields.hasHourMeter ? hourMeter : undefined,
          items,
          liftingEquipmentItems: cardType === 'crane' ? craneLiftingItems : undefined,
          operationalTestItems: cardType === 'manlift' ? manliftTestItems : undefined,
          notes,
          finalDecision,
          supervisorName,
        });
        alert(language === 'ar' ? 'تم حفظ التعديلات على كارت الفحص بنجاح' : 'Inspection card updated successfully');
      } else {
        await createEquipmentDailyInspection({
          cardType,
          equipmentNumber,
          equipmentType,
          date,
          departmentOrLocation,
          operatorName,
          hourMeter: currentTemplate.fields.hasHourMeter ? hourMeter : undefined,
          items,
          liftingEquipmentItems: cardType === 'crane' ? craneLiftingItems : undefined,
          operationalTestItems: cardType === 'manlift' ? manliftTestItems : undefined,
          notes,
          finalDecision,
          supervisorName,
          operatorSignature: `${operatorName} (توقيع معتمد)`,
          supervisorSignature: `${supervisorName} (اعتماد السلامة)`,
          inspectorId: user?.uid,
        });
        alert(language === 'ar' ? 'تم تسجيل واعتماد كارت الفحص بنجاح' : 'Inspection card created successfully');
      }
      onClose();
    } catch (err) {
      console.error(err);
      alert(language === 'ar' ? 'حدث خطأ أثناء حفظ كارت الفحص' : 'Failed to save');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto">
      <div 
        className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/50">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{currentTemplate.icon}</span>
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                {inspectionToEdit 
                  ? (language === 'ar' ? `تعديل ${currentTemplate.titleAr} (${equipmentNumber})` : `Edit ${currentTemplate.titleEn} (${equipmentNumber})`)
                  : `${currentTemplate.titleAr} (${currentTemplate.titleEn})`
                }
              </h2>
              <p className="text-xs text-slate-500">
                {language === 'ar' ? 'استمارة الفحص الدوري اليومي قبل التشغيل المعتمدة' : 'Pre-operation daily inspection checklist'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-xs">
          
          {/* Card Type Selector */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              اختر كارت فحص المعدة أو الأداة:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(Object.keys(EQUIPMENT_CARD_TEMPLATES) as EquipmentCardType[]).map((tId) => {
                const tmpl = EQUIPMENT_CARD_TEMPLATES[tId];
                const isSelected = cardType === tId;
                return (
                  <button
                    key={tId}
                    type="button"
                    onClick={() => handleCardTypeChange(tId)}
                    className={`p-2.5 rounded-2xl border text-start flex items-center gap-2 transition ${
                      isSelected
                        ? 'bg-amber-500/10 border-amber-500 ring-2 ring-amber-500 text-slate-900 dark:text-white font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="text-lg shrink-0">{tmpl.icon}</span>
                    <span className="truncate">{tmpl.titleAr}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Equipment Meta Info Form */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {currentTemplate.fields.equipmentNoLabel} *
              </label>
              <input
                type="text"
                required
                value={equipmentNumber}
                onChange={(e) => setEquipmentNumber(e.target.value)}
                placeholder="FL-04 أو CR-02"
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>

            {currentTemplate.fields.hasEquipmentType && (
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  نوع وموديل المعدة
                </label>
                <input
                  type="text"
                  value={equipmentType}
                  onChange={(e) => setEquipmentType(e.target.value)}
                  placeholder="مثال: Scissor Lift أو Boom Lift أو تلسكوبي"
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                القسم / الموقع *
              </label>
              <input
                type="text"
                required
                value={departmentOrLocation}
                onChange={(e) => setDepartmentOrLocation(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {currentTemplate.fields.operatorLabel} *
              </label>
              <input
                type="text"
                required
                value={operatorName}
                onChange={(e) => setOperatorName(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                التاريخ *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>

            {currentTemplate.fields.hasHourMeter && (
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  عداد التشغيل (Hour Meter)
                </label>
                <input
                  type="text"
                  value={hourMeter}
                  onChange={(e) => setHourMeter(e.target.value)}
                  placeholder="2450 ساعة"
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            )}
          </div>

          {/* Checklist Items Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {cardType === 'crane' ? 'فحص قبل التشغيل' : 'بنود الفحص اليومي'}:
              </h3>
              <div className="flex items-center gap-3 text-[11px] font-bold">
                <span className="text-emerald-600">سليم ✔</span>
                <span className="text-rose-600">غير سليم ✖</span>
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <table className="w-full text-start">
                <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="py-2.5 px-3 text-start w-12 text-center">#</th>
                    <th className="py-2.5 px-3 text-start">البند المطلوب فحصه</th>
                    <th className="py-2.5 px-3 text-center w-28">الحالة</th>
                    <th className="py-2.5 px-3 text-start w-56">ملاحظات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {items.map((it, idx) => (
                    <tr 
                      key={it.id} 
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition ${
                        it.status === 'not_ok' ? 'bg-rose-50/50 dark:bg-rose-950/20' : ''
                      }`}
                    >
                      <td className="py-2 px-3 text-center text-slate-400 font-mono">
                        {idx + 1}
                      </td>
                      <td className="py-2 px-3 font-semibold text-slate-800 dark:text-slate-200">
                        {it.label}
                        {it.isCritical && (
                          <span className="ms-1.5 text-[9px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 font-bold">
                            بند أمان جوهري
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <div className="inline-flex rounded-xl p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                          <button
                            type="button"
                            onClick={() => handleItemStatusChange(items, setItems, it.id, 'ok')}
                            className={`px-2 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                              it.status === 'ok' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'
                            }`}
                          >
                            <Check className="w-3 h-3 stroke-[3]" />
                            <span>سليم</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleItemStatusChange(items, setItems, it.id, 'not_ok')}
                            className={`px-2 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                              it.status === 'not_ok' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'
                            }`}
                          >
                            <X className="w-3 h-3 stroke-[3]" />
                            <span>غير سليم</span>
                          </button>
                        </div>
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={it.notes || ''}
                          onChange={(e) => handleItemNoteChange(items, setItems, it.id, e.target.value)}
                          placeholder="ملاحظات..."
                          className="w-full px-2 py-1 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Additional Lifting Equipment Section for Crane */}
          {cardType === 'crane' && (
            <div className="space-y-3 pt-3">
              <h3 className="font-black text-xs uppercase tracking-wider text-amber-700 dark:text-amber-400">
                فحص معدات وأدوات الرفع (Rigging & Lifting Gear):
              </h3>
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <table className="w-full text-start">
                  <thead className="bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 font-bold border-b border-amber-200 dark:border-amber-800">
                    <tr>
                      <th className="py-2.5 px-3 text-start w-12 text-center">#</th>
                      <th className="py-2.5 px-3 text-start">البند</th>
                      <th className="py-2.5 px-3 text-center w-28">الحالة</th>
                      <th className="py-2.5 px-3 text-start w-56">ملاحظات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {craneLiftingItems.map((it, idx) => (
                      <tr key={it.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                        <td className="py-2 px-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                        <td className="py-2 px-3 font-semibold text-slate-800 dark:text-slate-200">{it.label}</td>
                        <td className="py-2 px-3 text-center">
                          <div className="inline-flex rounded-xl p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            <button
                              type="button"
                              onClick={() => handleItemStatusChange(craneLiftingItems, setCraneLiftingItems, it.id, 'ok')}
                              className={`px-2 py-1 rounded-lg text-xs font-bold ${
                                it.status === 'ok' ? 'bg-emerald-600 text-white' : 'text-slate-500'
                              }`}
                            >
                              سليم
                            </button>
                            <button
                              type="button"
                              onClick={() => handleItemStatusChange(craneLiftingItems, setCraneLiftingItems, it.id, 'not_ok')}
                              className={`px-2 py-1 rounded-lg text-xs font-bold ${
                                it.status === 'not_ok' ? 'bg-rose-600 text-white' : 'text-slate-500'
                              }`}
                            >
                              غير سليم
                            </button>
                          </div>
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={it.notes || ''}
                            onChange={(e) => handleItemNoteChange(craneLiftingItems, setCraneLiftingItems, it.id, e.target.value)}
                            className="w-full px-2 py-1 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Additional Operational Test Section for Manlift */}
          {cardType === 'manlift' && (
            <div className="space-y-3 pt-3">
              <h3 className="font-black text-xs uppercase tracking-wider text-purple-700 dark:text-purple-400">
                رابعاً: اختبار التشغيل والحركة (Operational & Motion Tests):
              </h3>
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <table className="w-full text-start">
                  <thead className="bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-300 font-bold border-b border-purple-200 dark:border-purple-800">
                    <tr>
                      <th className="py-2.5 px-3 text-start w-12 text-center">#</th>
                      <th className="py-2.5 px-3 text-start">بند اختبار التشغيل</th>
                      <th className="py-2.5 px-3 text-center w-28">الحالة</th>
                      <th className="py-2.5 px-3 text-start w-56">ملاحظات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {manliftTestItems.map((it, idx) => (
                      <tr key={it.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                        <td className="py-2 px-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                        <td className="py-2 px-3 font-semibold text-slate-800 dark:text-slate-200">{it.label}</td>
                        <td className="py-2 px-3 text-center">
                          <div className="inline-flex rounded-xl p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            <button
                              type="button"
                              onClick={() => handleItemStatusChange(manliftTestItems, setManliftTestItems, it.id, 'ok')}
                              className={`px-2 py-1 rounded-lg text-xs font-bold ${
                                it.status === 'ok' ? 'bg-emerald-600 text-white' : 'text-slate-500'
                              }`}
                            >
                              سليم
                            </button>
                            <button
                              type="button"
                              onClick={() => handleItemStatusChange(manliftTestItems, setManliftTestItems, it.id, 'not_ok')}
                              className={`px-2 py-1 rounded-lg text-xs font-bold ${
                                it.status === 'not_ok' ? 'bg-rose-600 text-white' : 'text-slate-500'
                              }`}
                            >
                              غير سليم
                            </button>
                          </div>
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={it.notes || ''}
                            onChange={(e) => handleItemNoteChange(manliftTestItems, setManliftTestItems, it.id, e.target.value)}
                            className="w-full px-2 py-1 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Immediate Shutdown Reasons Warning Box */}
          {currentTemplate.shutdownReasons && currentTemplate.shutdownReasons.length > 0 && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60">
              <div className="flex items-center gap-2 font-bold text-rose-800 dark:text-rose-300 mb-2">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>أسباب الإيقاف الفوري الإلزامية للمعدة (Immediate Shutdown Conditions):</span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-rose-700 dark:text-rose-300">
                {currentTemplate.shutdownReasons.map((reason, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="font-bold">•</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Failed Items Alert */}
          {failedItems.length > 0 && (
            <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
              <span>
                تنبيه: تم تسجيل ({failedItems.length}) بنداً غير سليم. ينصح بتعيين القرار النهائي إلى "غير صالحة للتشغيل" حتى يتم الإصلاح.
              </span>
            </div>
          )}

          {/* Final Decision & Notes */}
          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
            <div>
              <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                القرار النهائي لحالة المعدة / الأداة: *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFinalDecision('operational')}
                  className={`p-3 rounded-2xl border text-center font-bold text-xs flex items-center justify-center gap-2 transition ${
                    finalDecision === 'operational'
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-md'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>المعدة صالحة للتشغيل والعمل الآمن</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFinalDecision('out_of_service')}
                  className={`p-3 rounded-2xl border text-center font-bold text-xs flex items-center justify-center gap-2 transition ${
                    finalDecision === 'out_of_service'
                      ? 'bg-rose-600 text-white border-rose-700 shadow-md'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <XCircle className="w-4 h-4" />
                  <span>غير صالحة للتشغيل ويمنع استخدامها حتى الإصلاح</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                ملاحظات الأعطال والإجراءات التصحيحية المطلوبة:
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="سجل أي أعطال تحتاج صيانة ميكانيكية أو كهربائية..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <span className="font-bold text-slate-500 block mb-1">اعتماد الفحص - المشغل / السائق:</span>
                <input
                  type="text"
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>

              <div>
                <span className="font-bold text-slate-500 block mb-1">اعتماد الفحص - مشرف السلامة:</span>
                <input
                  type="text"
                  value={supervisorName}
                  onChange={(e) => setSupervisorName(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl"
          >
            إلغاء
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit}
            className="px-6 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center gap-2 shadow-md transition"
          >
            <FileCheck2 className="w-4 h-4" />
            <span>{inspectionToEdit ? 'حفظ التعديلات' : 'حفظ واعتماد كارت الفحص'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
