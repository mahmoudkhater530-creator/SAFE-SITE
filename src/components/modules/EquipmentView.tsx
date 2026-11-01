import React, { useState } from 'react';
import { 
  Cog, 
  Plus, 
  AlertTriangle, 
  CheckCircle2, 
  Calendar, 
  MapPin, 
  Wrench, 
  Clock, 
  ShieldCheck, 
  Search, 
  Printer, 
  FileCheck2, 
  Trash2, 
  Check, 
  X,
  Layers,
  Sparkles,
  Pencil
} from 'lucide-react';
import { useHse } from '../../context/HseContext';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Equipment, EquipmentDailyInspection, EquipmentCardType } from '../../types';
import { EQUIPMENT_CARD_TEMPLATES } from '../../data/equipmentInspectionTemplates';
import { EquipmentDailyInspectionModal } from '../equipment/EquipmentDailyInspectionModal';
import { EquipmentInspectionPrintView } from '../equipment/EquipmentInspectionPrintView';
import { canEditEquipment, canEditEquipmentInspection } from '../../utils/permissions';

export const EquipmentView: React.FC = () => {
  const { 
    equipment, 
    equipmentInspections, 
    createEquipment, 
    updateEquipment,
    updateEquipmentStatus,
    deleteEquipmentDailyInspection
  } = useHse();
  const { language } = useApp();
  const { user, profile, isSupervisor, isAdmin } = useAuth();

  // Sub-tabs: 'daily_cards' or 'asset_registry'
  const [activeTab, setActiveTab] = useState<'daily_cards' | 'asset_registry'>('daily_cards');

  // Filter state for daily cards
  const [selectedCardType, setSelectedCardType] = useState<string>('all');
  const [search, setSearch] = useState('');

  // Modals state
  const [isInspectionModalOpen, setIsInspectionModalOpen] = useState(false);
  const [selectedDefaultType, setSelectedDefaultType] = useState<EquipmentCardType>('forklift');
  const [selectedInspectionForPrint, setSelectedInspectionForPrint] = useState<EquipmentDailyInspection | null>(null);
  const [editingInspectionCard, setEditingInspectionCard] = useState<EquipmentDailyInspection | null>(null);

  // Modal for adding/editing equipment in registry
  const [showAddEquipmentModal, setShowAddEquipmentModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Equipment | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('معدات رفع ومناولة');
  const [location, setLocation] = useState('');
  const [nextInspectionDate, setNextInspectionDate] = useState(new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
  const [assetFeedback, setAssetFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Filter daily inspections
  const filteredInspections = equipmentInspections.filter(item => {
    if (selectedCardType !== 'all' && item.cardType !== selectedCardType) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const m1 = item.equipmentNumber.toLowerCase().includes(q);
      const m2 = item.operatorName.toLowerCase().includes(q);
      const m3 = (item.departmentOrLocation || '').toLowerCase().includes(q);
      const m4 = (item.equipmentType || '').toLowerCase().includes(q);
      if (!m1 && !m2 && !m3 && !m4) return false;
    }
    return true;
  });

  // Filter asset registry
  const filteredAssets = equipment.filter(e => {
    if (search.trim()) {
      const q = search.toLowerCase();
      const m1 = e.code.toLowerCase().includes(q);
      const m2 = e.name.toLowerCase().includes(q);
      const m3 = e.location.toLowerCase().includes(q);
      if (!m1 && !m2 && !m3) return false;
    }
    return true;
  });

  const openNewAsset = () => {
    setEditingAsset(null);
    setCode('');
    setName('');
    setCategory('معدات رفع ومناولة');
    setLocation('');
    setNextInspectionDate(new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
    setShowAddEquipmentModal(true);
  };

  const openEditAsset = (item: Equipment) => {
    setEditingAsset(item);
    setCode(item.code);
    setName(item.name);
    setCategory(item.category);
    setLocation(item.location);
    setNextInspectionDate(item.nextInspectionDate);
    setShowAddEquipmentModal(true);
  };

  const handleSaveAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingAsset) {
        await updateEquipment(editingAsset.id, {
          code,
          name,
          category,
          location,
          nextInspectionDate
        });
        setAssetFeedback({ type: 'success', message: 'تم حفظ تعديلات المعدة بنجاح' });
      } else {
        await createEquipment({
          code,
          name,
          category,
          location,
          status: 'operational',
          lastInspectionDate: new Date().toISOString().slice(0, 10),
          nextInspectionDate
        });
        setAssetFeedback({ type: 'success', message: 'تمت إضافة المعدة بنجاح' });
      }
      setShowAddEquipmentModal(false);
      setEditingAsset(null);
      setCode('');
      setName('');
      setLocation('');
      setTimeout(() => setAssetFeedback(null), 3500);
    } catch (err: any) {
      setAssetFeedback({ type: 'error', message: err.message || 'حدث خطأ أثناء حفظ المعدة' });
    }
  };

  const getAssetStatusBadge = (s: Equipment['status'], nextDate: string) => {
    const isOverdue = new Date(nextDate) < new Date();
    if (isOverdue) {
      return { label: 'متأخرة الفحص (Overdue)', bg: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 font-bold border border-rose-300 dark:border-rose-800' };
    }
    switch (s) {
      case 'operational': return { label: 'صالح ومطابق', bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300' };
      case 'needs_maintenance': return { label: 'يحتاج صيانة', bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300' };
      case 'out_of_service': return { label: 'خارج الخدمة', bg: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border border-red-300' };
    }
  };

  const openNewInspection = (type: EquipmentCardType = 'forklift') => {
    setEditingInspectionCard(null);
    setSelectedDefaultType(type);
    setIsInspectionModalOpen(true);
  };

  const openEditInspectionCard = (insp: EquipmentDailyInspection) => {
    setEditingInspectionCard(insp);
    setSelectedDefaultType(insp.cardType);
    setIsInspectionModalOpen(true);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {language === 'ar' ? 'فحص ومراقبة المعدات والأجهزة الصناعية' : 'Equipment Inspection & Daily Cards'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              {activeTab === 'daily_cards' ? `${equipmentInspections.length} كروت فحص` : `${equipment.length} معدات`}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'ar'
              ? 'كروت الفحص اليومي المعتمدة للكلارك، الأوناش، المان ليفت، والأدوات الكهربائية (شنيور، صاروخ، مثقاب، ماكينة لحام، هيلتي)'
              : 'Daily inspection cards and asset calibration compliance register'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'daily_cards' ? (
            <button
              onClick={() => openNewInspection('forklift')}
              className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition hover:scale-102"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{language === 'ar' ? 'تسجيل كارت فحص يومي' : 'New Daily Card'}</span>
            </button>
          ) : (
            isSupervisor && (
              <button
                onClick={openNewAsset}
                className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-md transition"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>{language === 'ar' ? 'إضافة أصل جديد' : 'Add Asset'}</span>
              </button>
            )
          )}
        </div>
      </div>

      {assetFeedback && (
        <div className={`p-4 rounded-2xl text-xs font-bold flex items-center justify-between border ${
          assetFeedback.type === 'success'
            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
            : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300'
        }`}>
          <span>{assetFeedback.message}</span>
          <button onClick={() => setAssetFeedback(null)} className="p-1 hover:bg-black/10 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Mode Tabs Switcher */}
      <div className="flex p-1.5 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 w-full sm:w-fit">
        <button
          onClick={() => setActiveTab('daily_cards')}
          className={`flex-1 sm:flex-none px-5 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${
            activeTab === 'daily_cards'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <FileCheck2 className="w-4 h-4 text-amber-500" />
          <span>{language === 'ar' ? 'كروت الفحص اليومي للمعدات والأدوات' : 'Daily Equipment Cards'}</span>
          <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 font-mono text-[10px]">
            {equipmentInspections.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('asset_registry')}
          className={`flex-1 sm:flex-none px-5 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${
            activeTab === 'asset_registry'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Cog className="w-4 h-4 text-blue-500" />
          <span>{language === 'ar' ? 'سجل الأصول ومواعيد المعايرة' : 'Assets & Calibration Tracking'}</span>
          <span className="px-1.5 py-0.2 rounded-full bg-blue-500/20 text-blue-600 dark:text-blue-400 font-mono text-[10px]">
            {equipment.length}
          </span>
        </button>
      </div>

      {/* TAB 1: DAILY INSPECTION CARDS */}
      {activeTab === 'daily_cards' && (
        <div className="space-y-5">
          
          {/* Quick Equipment Type Filter Bar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="w-4 h-4 absolute start-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={language === 'ar' ? 'ابحث برقم المعدة، اسم السائق، أو الموقع...' : 'Search inspection cards...'}
                  className="w-full ps-9 pe-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-hidden"
                />
              </div>

              {/* Quick Actions to create specific card */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <span className="text-[11px] font-bold text-slate-400 shrink-0">إصدار سريع:</span>
                <button
                  onClick={() => openNewInspection('forklift')}
                  className="px-2.5 py-1 text-xs font-bold rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 dark:bg-amber-950 dark:text-amber-200 transition shrink-0"
                >
                  🚜 كلارك
                </button>
                <button
                  onClick={() => openNewInspection('crane')}
                  className="px-2.5 py-1 text-xs font-bold rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-900 dark:bg-blue-950 dark:text-blue-200 transition shrink-0"
                >
                  🏗️ ونش
                </button>
                <button
                  onClick={() => openNewInspection('manlift')}
                  className="px-2.5 py-1 text-xs font-bold rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-900 dark:bg-purple-950 dark:text-purple-200 transition shrink-0"
                >
                  🛗 مان ليفت
                </button>
                <button
                  onClick={() => openNewInspection('grinder')}
                  className="px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200 transition shrink-0"
                >
                  ⚙️ صاروخ
                </button>
                <button
                  onClick={() => openNewInspection('welding')}
                  className="px-2.5 py-1 text-xs font-bold rounded-lg bg-yellow-100 hover:bg-yellow-200 text-yellow-900 dark:bg-yellow-950 dark:text-yellow-200 transition shrink-0"
                >
                  ⚡ ماكينة لحام
                </button>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setSelectedCardType('all')}
                className={`px-3 py-1 text-xs font-bold rounded-xl transition ${
                  selectedCardType === 'all'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                الكل ({equipmentInspections.length})
              </button>

              {(Object.keys(EQUIPMENT_CARD_TEMPLATES) as EquipmentCardType[]).map((tId) => {
                const tmpl = EQUIPMENT_CARD_TEMPLATES[tId];
                const count = equipmentInspections.filter(i => i.cardType === tId).length;
                return (
                  <button
                    key={tId}
                    onClick={() => setSelectedCardType(tId)}
                    className={`px-2.5 py-1 text-xs font-bold rounded-xl transition flex items-center gap-1 ${
                      selectedCardType === tId
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{tmpl.icon}</span>
                    <span>{tmpl.titleAr.replace('كارت الفحص اليومي لـ', '').replace('كارت فحص ', '')}</span>
                    <span className="text-[10px] opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cards Grid List */}
          {filteredInspections.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800">
              <FileCheck2 className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
              <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300">
                لا توجد كروت فحص مسجلة مطابقة للبحث
              </h3>
              <p className="text-xs text-slate-400 mt-1 mb-4">
                قم بتسجيل كارت فحص يومي للكلارك، الونش، المان ليفت، أو الأدوات
              </p>
              <button
                onClick={() => openNewInspection('forklift')}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl"
              >
                تسجيل كارت جديد الآن
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredInspections.map((insp) => {
                const tmpl = EQUIPMENT_CARD_TEMPLATES[insp.cardType] || {
                  titleAr: 'كارت فحص معدة',
                  icon: '🚜'
                };
                const failedCount = insp.items.filter(it => it.status === 'not_ok').length +
                  (insp.liftingEquipmentItems?.filter(it => it.status === 'not_ok').length || 0) +
                  (insp.operationalTestItems?.filter(it => it.status === 'not_ok').length || 0);

                return (
                  <div
                    key={insp.id}
                    className={`bg-white dark:bg-slate-900 rounded-3xl border p-5 shadow-xs flex flex-col justify-between space-y-4 transition ${
                      insp.finalDecision === 'out_of_service'
                        ? 'border-rose-300 dark:border-rose-900/80 bg-rose-50/20'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div>
                      {/* Card Header */}
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{tmpl.icon}</span>
                          <div>
                            <span className="font-mono font-black text-xs text-slate-900 dark:text-white block">
                              {insp.equipmentNumber}
                            </span>
                            <span className="text-[10px] text-slate-500 font-bold">
                              {tmpl.titleAr}
                            </span>
                          </div>
                        </div>

                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          insp.finalDecision === 'operational'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300'
                        }`}>
                          {insp.finalDecision === 'operational' ? 'صالحة للتشغيل ✔' : 'غير صالحة للتشغيل ✖'}
                        </span>
                      </div>

                      {/* Meta Details */}
                      <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 my-3 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl">
                        <div className="flex justify-between">
                          <span className="text-slate-400">📅 التاريخ:</span>
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{insp.date}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">👤 المشغل / الفاحص:</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{insp.operatorName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">📍 الموقع / القسم:</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">{insp.departmentOrLocation}</span>
                        </div>
                        {insp.hourMeter && (
                          <div className="flex justify-between">
                            <span className="text-slate-400">⏱️ عداد التشغيل:</span>
                            <span className="font-mono font-bold text-amber-600">{insp.hourMeter}</span>
                          </div>
                        )}
                      </div>

                      {/* Checklist statistics */}
                      <div className="flex items-center justify-between text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 mb-2">
                        <span className="text-slate-500">بنود الفحص:</span>
                        <div className="flex items-center gap-2">
                          <span className="text-emerald-600 font-bold">
                            {insp.items.filter(it => it.status === 'ok').length} سليم
                          </span>
                          {failedCount > 0 && (
                            <span className="text-rose-600 font-bold">
                              {failedCount} غير سليم ⚠️
                            </span>
                          )}
                        </div>
                      </div>

                      {insp.notes && (
                        <p className="text-[11px] text-slate-500 italic line-clamp-2">
                          {insp.notes}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        onClick={() => setSelectedInspectionForPrint(insp)}
                        className="flex-1 py-1.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>طباعة كارت الفحص PDF</span>
                      </button>

                      {canEditEquipmentInspection(insp, user, profile) && (
                        <button
                          onClick={() => openEditInspectionCard(insp)}
                          className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-xl transition flex items-center gap-1 text-xs font-bold"
                          title="تعديل كارت الفحص"
                        >
                          <Pencil className="w-4 h-4" />
                          <span className="hidden sm:inline">تعديل</span>
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          onClick={() => {
                            if (confirm('حذف كارت الفحص؟')) {
                              deleteEquipmentDailyInspection(insp.id);
                            }
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* TAB 2: ASSET REGISTRY & CALIBRATION */}
      {activeTab === 'asset_registry' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs relative">
            <Search className="w-4 h-4 absolute start-7 top-7 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={language === 'ar' ? 'ابحث بكود المعدة، الاسم، أو الموقع...' : 'Search by code, equipment name...'}
              className="w-full ps-9 pe-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-hidden"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAssets.map((item) => {
              const badge = getAssetStatusBadge(item.status, item.nextInspectionDate);
              const isOverdue = new Date(item.nextInspectionDate) < new Date();

              return (
                <div
                  key={item.id}
                  className={`bg-white dark:bg-slate-900 rounded-3xl border p-5 shadow-xs flex flex-col justify-between space-y-4 transition ${
                    isOverdue ? 'border-rose-300 dark:border-rose-900/80 bg-rose-50/20' : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-xs text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                          {item.code}
                        </span>
                        {canEditEquipment(item, user, profile) && (
                          <button
                            onClick={() => openEditAsset(item)}
                            className="p-1 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition"
                            title="تعديل بيانات المعدة"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badge.bg}`}>
                        {badge.label}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                      {item.name}
                    </h3>
                    <div className="text-xs text-slate-500 mb-3 space-y-1">
                      <div>📂 {item.category}</div>
                      <div>📍 {item.location}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block">آخر فحص:</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{item.lastInspectionDate}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">الفحص القادم:</span>
                        <span className={`font-mono font-bold ${isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-800 dark:text-slate-200'}`}>
                          {item.nextInspectionDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status Update Actions for Supervisor */}
                  {isSupervisor && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex gap-1.5">
                      <button
                        onClick={() => {
                          const next = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
                          updateEquipmentStatus(item.id, 'operational', next);
                        }}
                        className="flex-1 py-1 text-[11px] font-bold rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 hover:bg-emerald-200 transition"
                      >
                        تجديد الفحص ✓
                      </button>
                      <button
                        onClick={() => updateEquipmentStatus(item.id, 'needs_maintenance')}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 hover:bg-amber-200 transition"
                      >
                        طلب صيانة
                      </button>
                      <button
                        onClick={() => updateEquipmentStatus(item.id, 'out_of_service')}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 hover:bg-red-200 transition"
                      >
                        إيقاف
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Daily Inspection Fill Modal */}
      <EquipmentDailyInspectionModal
        isOpen={isInspectionModalOpen}
        onClose={() => {
          setIsInspectionModalOpen(false);
          setEditingInspectionCard(null);
        }}
        defaultCardType={selectedDefaultType}
        inspectionToEdit={editingInspectionCard}
      />

      {/* Print View Modal */}
      {selectedInspectionForPrint && (
        <EquipmentInspectionPrintView
          inspection={selectedInspectionForPrint}
          onClose={() => setSelectedInspectionForPrint(null)}
        />
      )}

      {/* Add / Edit Asset Modal */}
      {showAddEquipmentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {editingAsset ? 'تعديل بيانات المعدة / الأصل' : 'إضافة أصل أو معدة جديدة لقاعدة البيانات'}
            </h3>
            <form onSubmit={handleSaveAsset} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">كود المعدة *</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="CR-03 أو FL-09"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">تصنيف المعدة</label>
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">اسم ووصف المعدة *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: رافعة شوكية هيدروليكية كوماتسو 5 طن"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">موقع التواجد *</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="ساحة الشحن أو المستودع المركزي"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">تاريخ الفحص الدوري القادم *</label>
                <input
                  type="date"
                  required
                  value={nextInspectionDate}
                  onChange={(e) => setNextInspectionDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddEquipmentModal(false);
                    setEditingAsset(null);
                  }}
                  className="px-4 py-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
                >
                  {editingAsset ? 'حفظ التعديلات' : 'حفظ المعدة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
