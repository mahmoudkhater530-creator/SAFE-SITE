import React, { useState, useEffect } from 'react';
import { 
  X, 
  Flame, 
  Box, 
  TrendingUp, 
  Zap, 
  Shovel, 
  FlaskConical, 
  FileText, 
  ShieldAlert, 
  CheckSquare, 
  Calendar, 
  Clock, 
  Building, 
  MapPin, 
  Check, 
  Plus, 
  PenTool,
  Save,
  Send,
  AlertTriangle
} from 'lucide-react';
import { usePermits } from '../../context/PermitContext';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { PermitType, PermitStatus, Permit } from '../../types';

interface PermitFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  permitToEdit?: Permit | null;
}

const COMMON_HAZARDS: Record<PermitType, string[]> = {
  hot_work: [
    'شرر وحرارة مرتفعة ولهب مكشوف',
    'احتمالية غازات أو أبخرة قابلة للاشتعال',
    'خطر حريق وانفجار بالأماكن المجاورة',
    'دخان وأبخرة سامة ناتجة عن اللحام',
    'أسطح ومواد ساخنة تسبب حروق'
  ],
  confined_space: [
    'نقص الأكسجين (أقل من 19.5%) أو زيادته',
    'تراكم غازات سامة مثل كبريتيد الهيدروجين H2S وأول أكسيد الكربون CO',
    'صعوبة الإنقاذ والإخلاء السريع في الطوارئ',
    'مخاطر الغمر بالسوائل أو المواد الصلبة',
    'إضاءة ورؤية محدودة وأرضية زلقة'
  ],
  working_at_height: [
    'السقوط من ارتفاعات تتجاوز 1.8 متر',
    'سقوط المعدات والعدد على الأفراد في الأسفل',
    'عدم استقرار السقالات أو السلالم',
    'سرعة الرياح وتقلبات الطقس العاتية',
    'القرب من خطوط الكهرباء الهوائية'
  ],
  electrical: [
    'الصعق بالتيار الكهربائي المباشر',
    'وميض وانفجار القوس الكهربائي (Arc Flash)',
    'شحنات كهروستاتيكية متبقية بالمكثفات',
    'إعادة توصيل التيار بالخطأ أثناء الصيانة',
    'حرائق الكابلات واللوحات'
  ],
  excavation: [
    'انهيار التربة وجدران الحفر',
    'اصطدام بالخدمات المدفونة (أنابيب غاز، كابلات ضغط عالي)',
    'سقوط أفراد أو معدات ثقيلة داخل الخندق',
    'تراكم مياه جوفية أو غازات ثقيلة بقاع الحفر',
    'اهتزازات ناتجة عن حركة المرور المجاورة'
  ],
  hazardous_chemical: [
    'استنشاق أبخرة أو رذاذ كيميائي سام أو حارق',
    'ملامسة الجلد والعينين للأحماض والقلويات المركزة',
    'اشتعال أو انفجار ناتج عن تفاعل كيميائي طارد للحرارة',
    'انسكاب كيميائي يهدد البيئة والصرف الصناعي'
  ],
  general: [
    'مخاطر المناولة اليدوية للأوزان الثقيلة',
    'الانزلاق والتعثر والاصطدام',
    'ضوضاء بيئة العمل الصناعية',
    'استخدام أدوات ومعدات حادة أو دوارة'
  ]
};

const COMMON_PRECAUTIONS: Record<PermitType, string[]> = {
  hot_work: [
    'فحص نسبة الغازات (LEL 0%) قبل البدء وطوال فترة العمل',
    'توفير مراقب حريق (Fire Watch) مع طفايات مناسبة لمدة 60 دقيقة بعد انتهاء العمل',
    'تغطية المصارف والمعدات المجاورة بأقمشة مانعة للهب مبللة بالماء',
    'عزل أنابيب المواد البترولية وفصلها بأقراص حجب (Blinding / Spade)',
    'تأمين خراطيم الأكسجين والأسيتيلين بصمامات مانعة للارتداد (Flashback Arrestors)'
  ],
  confined_space: [
    'فحص مستمر لتركيزات الغازات الأربعة (O2, LEL, CO, H2S) بكاشف معتمد',
    'تأمين تهوية قسرية ميكانيكية مستمرة بهواء نقي',
    'تجهيز ونش ثلاثي (Tripod) مع حبل إنقاذ وسرج أمان معلق بالخارج',
    'تعيين مراقب دخول/خروج دائم ومسجل سجل الحضور',
    'استخدام إنارة ومعدات كهربائية محمية ضد الانفجار (Explosion Proof 24V)'
  ],
  working_at_height: [
    'تثبيت حزام الأمان المزدوج بنقاط تثبيت معتمدة دائمة (100% Tie-Off)',
    'تطويق المنطقة السفلية بشريط تحذيري ومنع مرور المشاة تماماً',
    'ربط جميع العدد اليدوية بحبال تثبيت لمنع سقوطها (Tool Lanyards)',
    'فحص كارت اعتماد السقالة (Scaffold Tag - Green) وتاريخ صلاحيتها',
    'إيقاف العمل فوراً عند وصول سرعة الرياح لأكثر من 20 كم/ساعة'
  ],
  electrical: [
    'تطبيق نظام عزل الطاقة والقفل والوسم (LOTO) بمفاتيح شخصية',
    'اختبار خلو الجهد الكهربائي (Zero Voltage Verification) قبل بدء اللمس',
    'توصيل أرضي حماية مؤقت لتفريغ أي شحنات راجعة',
    'استخدام مفكات وعدد يدوية معزولة معتمدة حتى 1000 فولت',
    'تأمين لوحات التحكم بحواجز عازلة لمنع التلامس العرضي'
  ],
  excavation: [
    'المسح الراداري والتأكد من مخططات الخدمات الأرضية المدفونة',
    'تدعيم جوانب الحفر بسقائل السند (Shoring) أو تشطيب الجوانب بميول آمنة',
    'وضع سياج صلب وحواجز تحذيرية مضيئة بارتفاع لا يقل عن متر',
    'توفير سلالم وصول وخروج آمنة كل 7.5 متر على طول مسار الحفر',
    'إبعاد نواتج الحفر والمعدات الثقيلة مسافة متر على الأقل من الحافة'
  ],
  hazardous_chemical: [
    'التأكد من جاهزية دش الطوارئ ومغسلة العيون وفحص تدفق الماء',
    'توفير طقم امتصاص الانسكاب الكيميائي (Spill Kit) وحاويات مخصصة',
    'الرجوع لصحيفة بيانات سلامة المادة (MSDS) والتأكد من مطابقة التعليمات',
    'عزل وتأريض خطوط نقل المواد الكيميائية لتفريغ الشحنات الساكنة'
  ],
  general: [
    'تنظيم وترتيب موقع العمل والحفاظ على الممرات سالكة',
    'فحص سلامة المعدات والأدوات والتأكد من أغطية الحماية',
    'التأكد من التهوية والإضاءة الكافية بموقع العمل'
  ]
};

const PPE_OPTIONS = [
  'خوذة أمان معتمدة (Safety Helmet)',
  'حذاء سلامة بنعل فولاذي ومقاوم للحرارة (Steel-toe Boots)',
  'نظارة حماية من الشرر والمقذوفات (Safety Glasses)',
  'قناع واقي لوجه اللحام (Welding Shield)',
  'حزام أمان كامل للجسم مزدوج الخطاف (Full Body Harness)',
  'قفازات جلدية طويلة للحام والحرارة (Welding Leather Gloves)',
  'قفازات مطاطية مقاومة للمواد الكيميائية (Nitrile / Butyl Gloves)',
  'قفازات عازلة للجهد الكهربائي (High Voltage Rubber Gloves)',
  'كمامة تنفس واقية من الأتربة والأبخرة (Respirator Mask)',
  'جهاز تنفس مستقل أسطوانات للطوارئ (SCBA)',
  'سدادات أذن أو واقيات سمعية (Ear Muffs)',
  'سترة فسفورية عاكسة للضوء (Hi-Vis Vest)'
];

export const PermitFormModal: React.FC<PermitFormModalProps> = ({ 
  isOpen, 
  onClose,
  permitToEdit 
}) => {
  const { createPermit, updatePermit } = usePermits();
  const { user, profile, isSupervisor, isAdmin } = useAuth();
  const { t, language } = useApp();

  const [type, setType] = useState<PermitType>('hot_work');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [contractor, setContractor] = useState(profile?.company || 'شركة المقاولات المنفذة');
  const [workDescription, setWorkDescription] = useState('');

  // Hazards, Precautions, PPE
  const [hazards, setHazards] = useState<string[]>(COMMON_HAZARDS['hot_work']);
  const [customHazard, setCustomHazard] = useState('');

  const [precautions, setPrecautions] = useState<string[]>(COMMON_PRECAUTIONS['hot_work']);
  const [customPrecaution, setCustomPrecaution] = useState('');

  const [ppe, setPpe] = useState<string[]>([
    'خوذة أمان معتمدة (Safety Helmet)',
    'حذاء سلامة بنعل فولاذي ومقاوم للحرارة (Steel-toe Boots)',
    'نظارة حماية من الشرر والمقذوفات (Safety Glasses)'
  ]);

  // Gas testing
  const [gasTestingRequired, setGasTestingRequired] = useState(false);
  const [o2, setO2] = useState('20.9%');
  const [lel, setLel] = useState('0%');
  const [h2s, setH2s] = useState('0 ppm');
  const [co, setCo] = useState('0 ppm');

  // Dates
  const now = new Date();
  const startDefault = new Date(now.getTime() + 1800000).toISOString().slice(0, 16);
  const endDefault = new Date(now.getTime() + 28800000).toISOString().slice(0, 16);

  const [startDateTime, setStartDateTime] = useState(startDefault);
  const [endDateTime, setEndDateTime] = useState(endDefault);

  // Signatures
  const [requesterSignature, setRequesterSignature] = useState(profile?.name ? `Signed by ${profile.name}` : '');
  const [approverNotes, setApproverNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (permitToEdit) {
      setType(permitToEdit.type);
      setTitle(permitToEdit.title);
      setLocation(permitToEdit.location);
      setContractor(permitToEdit.contractor || '');
      setWorkDescription(permitToEdit.workDescription || '');
      setHazards(permitToEdit.hazards || []);
      setPrecautions(permitToEdit.precautions || []);
      setPpe(permitToEdit.ppe || []);
      setGasTestingRequired(!!permitToEdit.gasTestingRequired);
      setStartDateTime(permitToEdit.startDateTime);
      setEndDateTime(permitToEdit.endDateTime);
      setRequesterSignature(permitToEdit.requesterSignature || '');
    } else {
      setType('hot_work');
      setTitle('');
      setLocation('');
      setContractor(profile?.company || 'شركة المقاولات المنفذة');
      setWorkDescription('');
      setHazards(COMMON_HAZARDS['hot_work']);
      setPrecautions(COMMON_PRECAUTIONS['hot_work']);
      setPpe([
        'خوذة أمان معتمدة (Safety Helmet)',
        'حذاء سلامة بنعل فولاذي ومقاوم للحرارة (Steel-toe Boots)',
        'نظارة حماية من الشرر والمقذوفات (Safety Glasses)'
      ]);
      setGasTestingRequired(false);
      setStartDateTime(new Date(Date.now() + 1800000).toISOString().slice(0, 16));
      setEndDateTime(new Date(Date.now() + 28800000).toISOString().slice(0, 16));
      setRequesterSignature(profile?.name ? `Signed by ${profile.name}` : '');
    }
  }, [permitToEdit, isOpen]);

  if (!isOpen) return null;

  const handleTypeChange = (newType: PermitType) => {
    setType(newType);
    setHazards(COMMON_HAZARDS[newType] || []);
    setPrecautions(COMMON_PRECAUTIONS[newType] || []);
    if (newType === 'hot_work' || newType === 'confined_space' || newType === 'hazardous_chemical') {
      setGasTestingRequired(true);
    }
  };

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    if (list.includes(item)) {
      setList(list.filter(x => x !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleAddCustomHazard = () => {
    if (customHazard.trim() && !hazards.includes(customHazard.trim())) {
      setHazards([...hazards, customHazard.trim()]);
      setCustomHazard('');
    }
  };

  const handleAddCustomPrecaution = () => {
    if (customPrecaution.trim() && !precautions.includes(customPrecaution.trim())) {
      setPrecautions([...precautions, customPrecaution.trim()]);
      setCustomPrecaution('');
    }
  };

  const handleSaveEdit = async () => {
    if (!title.trim() || !location.trim() || !workDescription.trim()) {
      alert(language === 'ar' ? 'يرجى استكمال الحقول الإلزامية: العنوان، الموقع، ووصف العمل.' : 'Please fill required fields.');
      return;
    }

    if (new Date(endDateTime) <= new Date(startDateTime)) {
      alert(language === 'ar' ? 'يجب أن يكون وقت نهاية التصريح بعد وقت البداية!' : 'End time must be after start time.');
      return;
    }

    if (!permitToEdit) return;

    setIsSubmitting(true);
    try {
      const gasDetails = gasTestingRequired 
        ? `الأكسجين: ${o2} | LEL: ${lel} | H2S: ${h2s} | CO: ${co}`
        : undefined;

      await updatePermit(permitToEdit.id, {
        title,
        type,
        location,
        contractor,
        workDescription,
        hazards,
        precautions,
        ppe,
        gasTestingRequired,
        gasTestingDetails: gasDetails,
        startDateTime,
        endDateTime,
      });

      alert(language === 'ar' ? 'تم حفظ التعديلات بنجاح' : 'Permit updated successfully');
      onClose();
    } catch (err) {
      console.error('Error updating permit:', err);
      alert(language === 'ar' ? 'حدث خطأ أثناء حفظ التعديلات' : 'Failed to save changes');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (targetStatus: PermitStatus) => {
    if (!title.trim() || !location.trim() || !workDescription.trim()) {
      alert(language === 'ar' ? 'يرجى استكمال الحقول الإلزامية: العنوان، الموقع، ووصف العمل.' : 'Please fill required fields.');
      return;
    }

    if (new Date(endDateTime) <= new Date(startDateTime)) {
      alert(language === 'ar' ? 'يجب أن يكون وقت نهاية التصريح بعد وقت البداية!' : 'End time must be after start time.');
      return;
    }

    setIsSubmitting(true);
    try {
      const gasDetails = gasTestingRequired 
        ? `الأكسجين: ${o2} | LEL: ${lel} | H2S: ${h2s} | CO: ${co}`
        : undefined;

      await createPermit({
        title,
        type,
        location,
        contractor,
        workDescription,
        hazards,
        precautions,
        ppe,
        gasTestingRequired,
        gasTestingDetails: gasDetails,
        startDateTime,
        endDateTime,
        status: targetStatus,
        requesterId: user?.uid || 'guest-requester',
        requesterName: profile?.name || 'م. أحمد خالد',
        requesterSignature: requesterSignature || (profile?.name ? `Signed - ${profile.name}` : 'Certified Requester Signature'),
        requesterDate: new Date().toISOString(),
        ...(targetStatus === 'approved' || targetStatus === 'active' ? {
          approverId: user?.uid,
          approverName: profile?.name || 'مشرف السلامة المعتمد',
          approverSignature: `Approved by HSE - ${profile?.name || 'HSE Lead'}`,
          approvalDate: new Date().toISOString(),
          approvalNotes: approverNotes || 'تمت المراجعة والاعتماد والمطابقة مع متطلبات السلامة.'
        } : {})
      });

      alert(language === 'ar' ? 'تم إصدار تصريح العمل بنجاح' : 'Permit created successfully');
      onClose();
    } catch (err) {
      console.error('Error creating permit:', err);
      alert(language === 'ar' ? 'حدث خطأ أثناء إصدار التصريح' : 'Failed to create permit');
    } finally {
      setIsSubmitting(false);
    }
  };

  const typeConfig: { id: PermitType; label: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
    { id: 'hot_work', label: t('permit.type.hot_work'), icon: Flame, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800' },
    { id: 'confined_space', label: t('permit.type.confined_space'), icon: Box, color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/40 border-purple-300 dark:border-purple-800' },
    { id: 'working_at_height', label: t('permit.type.working_at_height'), icon: TrendingUp, color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-800' },
    { id: 'electrical', label: t('permit.type.electrical'), icon: Zap, color: 'text-yellow-500 bg-yellow-50 dark:bg-yellow-950/40 border-yellow-300 dark:border-yellow-800' },
    { id: 'excavation', label: t('permit.type.excavation'), icon: Shovel, color: 'text-orange-500 bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-800' },
    { id: 'hazardous_chemical', label: t('permit.type.hazardous_chemical'), icon: FlaskConical, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800' },
    { id: 'general', label: t('permit.type.general'), icon: FileText, color: 'text-slate-500 bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-700' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shadow-md">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-slate-900 dark:text-white">
                  {permitToEdit 
                    ? (language === 'ar' ? `تعديل تصريح العمل - ${permitToEdit.permitNumber}` : `Edit Permit - ${permitToEdit.permitNumber}`)
                    : (language === 'ar' ? 'إصدار تصريح عمل صناعي جديد (PTW)' : 'Issue New Permit to Work (PTW)')
                  }
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-mono font-bold">
                  {permitToEdit ? permitToEdit.permitNumber : 'PTW-2026-AUTO'}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {permitToEdit
                  ? (language === 'ar' ? 'تعديل بيانات واحتياطات السلامة ومواعيد التصريح الحالي' : 'Modify permit specifications, safety controls and timeframe')
                  : (language === 'ar' ? 'استمارة تقييم المخاطر وتصريح العمل الآمن طبقاً للمعايير الدولية' : 'Permit to Work and Safe System of Work Form')
                }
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

        {/* Scrollable Form Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">

          {/* 1. Permit Type Selection */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
              1. {language === 'ar' ? 'نوع وتصنيف تصريح العمل' : 'Permit Classification'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {typeConfig.map((item) => {
                const Icon = item.icon;
                const isSelected = type === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTypeChange(item.id)}
                    className={`p-3 rounded-2xl border text-start flex flex-col gap-2 transition-all ${
                      isSelected
                        ? 'ring-2 ring-amber-500 border-amber-500 bg-amber-500/10 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className={`p-2 rounded-xl ${item.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-amber-500" />}
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-snug">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Basic Info (Title, Location, Contractor, Description) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {language === 'ar' ? 'عنوان أو موضوع العمل المطلوب' : 'Work Title'} *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={language === 'ar' ? 'مثال: أعمال لحام وقطع حراري بخط الأنابيب الرئيسي' : 'e.g. Welding and pipe cutting on main header'}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {language === 'ar' ? 'الموقع الدقيق / منطقة المصنع' : 'Exact Location / Area'} *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute start-3 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={language === 'ar' ? 'المنطقة الصناعية ب - وحدة التقطير 3' : 'Distillation Unit 3, Sector B'}
                  className="w-full ps-9 pe-3 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {language === 'ar' ? 'المقاول / الجهة المنفذة' : 'Contractor / Executing Party'} *
              </label>
              <div className="relative">
                <Building className="w-4 h-4 absolute start-3 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  value={contractor}
                  onChange={(e) => setContractor(e.target.value)}
                  placeholder={language === 'ar' ? 'شركة المقاولات المنفذة' : 'Contractor Name'}
                  className="w-full ps-9 pe-3 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-hidden"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {language === 'ar' ? 'وصف تفصيلي لطبيعة العمل والمعدات المستخدمة' : 'Detailed Work Description & Tools'} *
              </label>
              <textarea
                rows={3}
                required
                value={workDescription}
                onChange={(e) => setWorkDescription(e.target.value)}
                placeholder={language === 'ar' ? 'اذكر تفاصيل الخطوات، الأدوات الميكانيكية، وأي مصادر حرارة أو قوى محركة...' : 'Specify steps, tools, machinery and procedures...'}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-hidden"
              />
            </div>
          </div>

          {/* 3. Hazards Identified */}
          <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                2. {language === 'ar' ? 'المخاطر المحتملة المحددة (Hazards Identified)' : 'Hazards Identified'}
              </label>
              <span className="text-[11px] text-slate-500">
                {hazards.length} {language === 'ar' ? 'مخاطر محددة' : 'hazards selected'}
              </span>
            </div>

            <div className="space-y-2 mb-3">
              {hazards.map((h, idx) => (
                <div key={idx} className="flex items-center justify-between bg-white dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                  <span className="text-slate-800 dark:text-slate-200 font-medium">⚠️ {h}</span>
                  <button
                    type="button"
                    onClick={() => setHazards(hazards.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-rose-500 p-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={customHazard}
                onChange={(e) => setCustomHazard(e.target.value)}
                placeholder={language === 'ar' ? 'أضف خطر إضافي محدد...' : 'Add custom hazard...'}
                className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-hidden"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCustomHazard())}
              />
              <button
                type="button"
                onClick={handleAddCustomHazard}
                className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
              </button>
            </div>
          </div>

          {/* 4. Safety Precautions */}
          <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4" />
                3. {language === 'ar' ? 'احتياطات وإجراءات السلامة الإلزامية (Precautions)' : 'Mandatory Precautions'}
              </label>
              <span className="text-[11px] text-slate-500">
                {precautions.length} {language === 'ar' ? 'احتياطات مفعلة' : 'precautions active'}
              </span>
            </div>

            <div className="space-y-2 mb-3">
              {precautions.map((p, idx) => (
                <div key={idx} className="flex items-center justify-between bg-white dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                  <span className="text-slate-800 dark:text-slate-200 font-medium">🛡️ {p}</span>
                  <button
                    type="button"
                    onClick={() => setPrecautions(precautions.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-rose-500 p-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={customPrecaution}
                onChange={(e) => setCustomPrecaution(e.target.value)}
                placeholder={language === 'ar' ? 'أضف إجراء احترازي إضافي...' : 'Add custom precaution...'}
                className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-hidden"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCustomPrecaution())}
              />
              <button
                type="button"
                onClick={handleAddCustomPrecaution}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
              </button>
            </div>
          </div>

          {/* 5. PPE Checklist */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              4. {language === 'ar' ? 'مهمات ومعدات الوقاية الشخصية المطلوبة (PPE)' : 'Required PPE'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {PPE_OPTIONS.map((item, idx) => {
                const checked = ppe.includes(item);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleItem(ppe, setPpe, item)}
                    className={`flex items-start gap-2 p-2.5 rounded-xl border text-start text-xs font-medium transition ${
                      checked
                        ? 'bg-amber-500/10 border-amber-500 text-slate-900 dark:text-white font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                      checked ? 'bg-amber-500 border-amber-500 text-slate-950' : 'border-slate-300 dark:border-slate-600'
                    }`}>
                      {checked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. Gas Testing (Optional / Conditional) */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40">
            <div className="flex items-center justify-between mb-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={gasTestingRequired}
                  onChange={(e) => setGasTestingRequired(e.target.checked)}
                  className="w-4 h-4 rounded-md accent-amber-500"
                />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {language === 'ar' ? 'فحص واختبار الغازات بالموقع مطلوب (Gas Testing Required)' : 'Gas Testing Required'}
                </span>
              </label>
              {gasTestingRequired && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 font-bold">
                  إلزامي للسلامة
                </span>
              )}
            </div>

            {gasTestingRequired && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    الأكسجين (O2)
                  </label>
                  <input
                    type="text"
                    value={o2}
                    onChange={(e) => setO2(e.target.value)}
                    placeholder="20.9%"
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    الاشتعال (LEL %)
                  </label>
                  <input
                    type="text"
                    value={lel}
                    onChange={(e) => setLel(e.target.value)}
                    placeholder="0%"
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    H2S (كبريتيد الهيدروجين)
                  </label>
                  <input
                    type="text"
                    value={h2s}
                    onChange={(e) => setH2s(e.target.value)}
                    placeholder="0 ppm"
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    CO (أول أكسيد الكربون)
                  </label>
                  <input
                    type="text"
                    value={co}
                    onChange={(e) => setCo(e.target.value)}
                    placeholder="0 ppm"
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 7. Start & End Validity Date Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {language === 'ar' ? 'تاريخ ووقت بداية سريان التصريح' : 'Valid From (Start Date & Time)'} *
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute start-3 top-3 text-slate-400" />
                <input
                  type="datetime-local"
                  required
                  value={startDateTime}
                  onChange={(e) => setStartDateTime(e.target.value)}
                  className="w-full ps-9 pe-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {language === 'ar' ? 'تاريخ ووقت انتهاء التصريح (الحد الأقصى)' : 'Valid Until (End Date & Time)'} *
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 absolute start-3 top-3 text-slate-400" />
                <input
                  type="datetime-local"
                  required
                  value={endDateTime}
                  onChange={(e) => setEndDateTime(e.target.value)}
                  className="w-full ps-9 pe-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-hidden"
                />
              </div>
              <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1">
                * {language === 'ar' ? 'سيتحول التصريح تلقائياً لحالة "منتهي" عند انقضاء هذا الوقت وينتقل للأرشيف.' : 'Will automatically expire after this time.'}
              </p>
            </div>
          </div>

          {/* 8. Digital Signature & Approval Box */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {language === 'ar' ? 'توقيع طالب التصريح (المسؤول التنفيذي)' : 'Requester Digital Signature'}
              </label>
              <div className="relative">
                <PenTool className="w-4 h-4 absolute start-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={requesterSignature}
                  onChange={(e) => setRequesterSignature(e.target.value)}
                  placeholder="Certified Signature"
                  className="w-full ps-9 pe-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                />
              </div>
              <span className="text-[10px] text-slate-500 mt-1 block">
                {language === 'ar' ? `المقدم: ${profile?.name || user?.email || 'طالب التصريح'}` : `Requester: ${profile?.name || user?.email}`}
              </span>
            </div>

            {isSupervisor && (
              <div>
                <label className="block text-xs font-bold text-amber-700 dark:text-amber-400 mb-1">
                  {language === 'ar' ? 'ملاحظات وتوقيع اعتماد مشرف السلامة (متاح لك كمشرف)' : 'HSE Supervisor Approval Notes'}
                </label>
                <input
                  type="text"
                  value={approverNotes}
                  onChange={(e) => setApproverNotes(e.target.value)}
                  placeholder={language === 'ar' ? 'تمت المطابقة والتحقق من الموقع ومهمات الوقاية' : 'Verified on-site conditions'}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 block font-bold">
                  ✓ {language === 'ar' ? 'لديك صلاحية التفعيل المباشر للتصريح' : 'You have authority to directly activate'}
                </span>
              </div>
            )}
          </div>

        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition"
          >
            {language === 'ar' ? 'إلغاء' : 'Cancel'}
          </button>

          {permitToEdit ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSaveEdit}
              className="px-6 py-2.5 text-xs font-black text-slate-950 bg-amber-500 hover:bg-amber-600 rounded-xl shadow-md flex items-center gap-1.5 transition hover:scale-102"
            >
              <Save className="w-4 h-4" />
              <span>{language === 'ar' ? 'حفظ التعديلات' : 'Save Changes'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmit('pending_approval')}
                className="px-5 py-2.5 text-xs font-black text-slate-950 bg-amber-500 hover:bg-amber-600 rounded-xl shadow-md flex items-center gap-1.5 transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'إرسال للاعتماد الرسمي' : 'Submit for Approval'}</span>
              </button>

              {isSupervisor && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSubmit('active')}
                  className="px-5 py-2 text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md flex items-center gap-1.5 transition"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{language === 'ar' ? 'اعتماد وتفعيل فوري' : 'Direct Approve & Activate'}</span>
                </button>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
