import { EquipmentCardType, EquipmentInspectionCheckItem } from '../types';

export interface CardTemplateMetadata {
  id: EquipmentCardType;
  titleAr: string;
  titleEn: string;
  category: 'heavy_machinery' | 'power_tools';
  icon: string;
  requiresLiftingSection?: boolean;
  requiresMultiPhase?: boolean;
  shutdownReasons?: string[];
  fields: {
    operatorLabel: string;
    equipmentNoLabel: string;
    hasHourMeter: boolean;
    hasEquipmentType: boolean;
  };
}

export const EQUIPMENT_CARD_TEMPLATES: Record<EquipmentCardType, CardTemplateMetadata> = {
  forklift: {
    id: 'forklift',
    titleAr: 'كارت الفحص اليومي للكلارك',
    titleEn: 'Forklift Daily Inspection Card',
    category: 'heavy_machinery',
    icon: '🚜',
    fields: {
      operatorLabel: 'اسم السائق',
      equipmentNoLabel: 'رقم الكلارك',
      hasHourMeter: true,
      hasEquipmentType: false,
    },
    shutdownReasons: [
      'تلف أو قطع في سلاسل الرفع',
      'تعطل الفرامل الرئيسية أو فرامل الانتظار',
      'تسريب زيت هيدروليكي مؤثر أو وقود',
      'عدم عمل حزام الأمان أو البوق أو إنذار الرجوع'
    ]
  },
  crane: {
    id: 'crane',
    titleAr: 'كارت الفحص اليومي للونش',
    titleEn: 'Crane Daily Inspection Card',
    category: 'heavy_machinery',
    icon: '🏗️',
    requiresLiftingSection: true,
    fields: {
      operatorLabel: 'اسم المشغل',
      equipmentNoLabel: 'رقم الونش',
      hasHourMeter: true,
      hasEquipmentType: true,
    },
    shutdownReasons: [
      'تلف أو تشوه في خطاف الرفع أو قفل أمان الخطاف',
      'تلف أو انقطاع في أسلاك الرفع (Wire Ropes) أو البكرات',
      'تعطل مؤشر الأحمال (LMI) أو مفاتيح تحديد الحركة (Limit Switches)',
      'تسريب زيوت هيدروليكية أو خلل بالفرامل'
    ]
  },
  manlift: {
    id: 'manlift',
    titleAr: 'كارت الفحص اليومي للمان ليفت',
    titleEn: 'Man Lift Daily Inspection Card',
    category: 'heavy_machinery',
    icon: '🛗',
    requiresMultiPhase: true,
    fields: {
      operatorLabel: 'اسم المشغل',
      equipmentNoLabel: 'رقم المعدة',
      hasHourMeter: true,
      hasEquipmentType: true,
    },
    shutdownReasons: [
      'تعطل زر الإيقاف الطارئ (Emergency Stop).',
      'تلف الدرابزين أو بوابة المنصة.',
      'عدم عمل حساس الميل (Tilt Alarm) أو محدد الحمولة (Load Sensor).',
      'وجود تسريب هيدروليكي مؤثر.',
      'تلف الإطارات أو عدم استقرار المعدة.',
      'عدم صلاحية نقاط ربط حزام الأمان.'
    ]
  },
  drill: {
    id: 'drill',
    titleAr: 'كارت فحص الشنيور',
    titleEn: 'Drill Inspection Card',
    category: 'power_tools',
    icon: '🔩',
    fields: {
      operatorLabel: 'اسم الفاحص',
      equipmentNoLabel: 'كود / رقم الشنيور',
      hasHourMeter: false,
      hasEquipmentType: false,
    },
    shutdownReasons: ['كسر بجسم الشنيور أو كابل عارٍ أو شرز غير طبيعي']
  },
  grinder: {
    id: 'grinder',
    titleAr: 'كارت فحص الصاروخ',
    titleEn: 'Angle Grinder Inspection Card',
    category: 'power_tools',
    icon: '⚙️',
    fields: {
      operatorLabel: 'اسم الفاحص',
      equipmentNoLabel: 'كود / رقم الصاروخ',
      hasHourMeter: false,
      hasEquipmentType: false,
    },
    shutdownReasons: ['غياب واقي القرص (Guard)', 'شروخ أو تلف بقرص الجلخ/القطع', 'تلف كابل الكهرباء أو الفيشة']
  },
  bench_drill: {
    id: 'bench_drill',
    titleAr: 'كارت فحص المثقاب',
    titleEn: 'Bench Drill Inspection Card',
    category: 'power_tools',
    icon: '🏭',
    fields: {
      operatorLabel: 'اسم الفاحص',
      equipmentNoLabel: 'كود / رقم المثقاب',
      hasHourMeter: false,
      hasEquipmentType: false,
    },
    shutdownReasons: ['عدم ثبات الطاولة', 'غياب الحواجز الواقية', 'أصوات أو اهتزازات غير طبيعية بالمحرك']
  },
  welding: {
    id: 'welding',
    titleAr: 'كارت فحص ماكينة اللحام',
    titleEn: 'Welding Machine Inspection Card',
    category: 'power_tools',
    icon: '⚡',
    fields: {
      operatorLabel: 'اسم الفاحص',
      equipmentNoLabel: 'كود / رقم ماكينة اللحام',
      hasHourMeter: false,
      hasEquipmentType: false,
    },
    shutdownReasons: ['تآكل أو قطع في كابل اللحام أو الأرضي', 'تلف حامل الإلكترود', 'وجود آثار تفحم أو سخونة زائدة']
  },
  rotary_hammer: {
    id: 'rotary_hammer',
    titleAr: 'كارت فحص الهيلتي',
    titleEn: 'Rotary Hammer Inspection Card',
    category: 'power_tools',
    icon: '🔨',
    fields: {
      operatorLabel: 'اسم الفاحص',
      equipmentNoLabel: 'كود / رقم الهيلتي',
      hasHourMeter: false,
      hasEquipmentType: false,
    },
    shutdownReasons: ['كسر المقبض الجانبي', 'تلف سلك الكهرباء أو الفيشة', 'خلل في بنطة التكسير أو عزم الدوران']
  }
};

// 1. Forklift checklist items (20 items exact match)
export const FORKLIFT_CHECKLIST: EquipmentInspectionCheckItem[] = [
  { id: 'fl-1', label: 'حالة الإطارات', status: 'ok', isCritical: true },
  { id: 'fl-2', label: 'الشوكات (Forks)', status: 'ok', isCritical: true },
  { id: 'fl-3', label: 'سلاسل الرفع', status: 'ok', isCritical: true },
  { id: 'fl-4', label: 'نظام الرفع والخفض', status: 'ok', isCritical: true },
  { id: 'fl-5', label: 'الفرامل الرئيسية', status: 'ok', isCritical: true },
  { id: 'fl-6', label: 'فرامل الانتظار', status: 'ok', isCritical: true },
  { id: 'fl-7', label: 'عجلة القيادة', status: 'ok' },
  { id: 'fl-8', label: 'البوق (Horn)', status: 'ok' },
  { id: 'fl-9', label: 'إنذار الرجوع للخلف', status: 'ok' },
  { id: 'fl-10', label: 'الأضواء الأمامية والخلفية', status: 'ok' },
  { id: 'fl-11', label: 'لمبة التحذير الدوارة', status: 'ok' },
  { id: 'fl-12', label: 'حزام الأمان', status: 'ok', isCritical: true },
  { id: 'fl-13', label: 'المرآة والرؤية', status: 'ok' },
  { id: 'fl-14', label: 'مستوى الزيت الهيدروليكي', status: 'ok', isCritical: true },
  { id: 'fl-15', label: 'مستوى زيت المحرك', status: 'ok' },
  { id: 'fl-16', label: 'مستوى مياه التبريد', status: 'ok' },
  { id: 'fl-17', label: 'البطارية والتوصيلات', status: 'ok' },
  { id: 'fl-18', label: 'عدم وجود تسريب زيوت أو وقود', status: 'ok', isCritical: true },
  { id: 'fl-19', label: 'طفاية الحريق', status: 'ok', isCritical: true },
  { id: 'fl-20', label: 'نظافة الكلارك', status: 'ok' },
];

// 2. Crane checklist items (20 pre-operational + 6 lifting)
export const CRANE_PRE_CHECKLIST: EquipmentInspectionCheckItem[] = [
  { id: 'cr-1', label: 'الهيكل العام للونش', status: 'ok' },
  { id: 'cr-2', label: 'الإطارات / الجنزير', status: 'ok', isCritical: true },
  { id: 'cr-3', label: 'الخطاف (Hook)', status: 'ok', isCritical: true },
  { id: 'cr-4', label: 'قفل أمان الخطاف', status: 'ok', isCritical: true },
  { id: 'cr-5', label: 'أسلاك الرفع (Wire Rope)', status: 'ok', isCritical: true },
  { id: 'cr-6', label: 'البكرات (Sheaves)', status: 'ok' },
  { id: 'cr-7', label: 'الذراع (Boom)', status: 'ok', isCritical: true },
  { id: 'cr-8', label: 'مؤشرات الأحمال (LMI)', status: 'ok', isCritical: true },
  { id: 'cr-9', label: 'أجهزة تحديد الحركة (Limit Switches)', status: 'ok', isCritical: true },
  { id: 'cr-10', label: 'الفرامل', status: 'ok', isCritical: true },
  { id: 'cr-11', label: 'أجهزة التحكم والتشغيل', status: 'ok' },
  { id: 'cr-12', label: 'البوق وأجهزة الإنذار', status: 'ok' },
  { id: 'cr-13', label: 'الأضواء التحذيرية', status: 'ok' },
  { id: 'cr-14', label: 'المرايا وكاميرات الرؤية', status: 'ok' },
  { id: 'cr-15', label: 'مستوى زيت المحرك', status: 'ok' },
  { id: 'cr-16', label: 'مستوى الزيت الهيدروليكي', status: 'ok', isCritical: true },
  { id: 'cr-17', label: 'مستوى مياه التبريد', status: 'ok' },
  { id: 'cr-18', label: 'البطارية والتوصيلات', status: 'ok' },
  { id: 'cr-19', label: 'عدم وجود تسريب زيوت', status: 'ok', isCritical: true },
  { id: 'cr-20', label: 'طفاية الحريق', status: 'ok', isCritical: true },
];

export const CRANE_LIFTING_CHECKLIST: EquipmentInspectionCheckItem[] = [
  { id: 'crl-1', label: 'السلاسل', status: 'ok', isCritical: true },
  { id: 'crl-2', label: 'الوايرات', status: 'ok', isCritical: true },
  { id: 'crl-3', label: 'الأحزمة (Slings)', status: 'ok', isCritical: true },
  { id: 'crl-4', label: 'الشكلات (Shackles)', status: 'ok', isCritical: true },
  { id: 'crl-5', label: 'نقاط التثبيت', status: 'ok', isCritical: true },
  { id: 'crl-6', label: 'بطاقات الفحص للمعدات', status: 'ok' },
];

// 3. Man Lift checklist items (4 sections)
export const MANLIFT_SECTION_1: EquipmentInspectionCheckItem[] = [
  { id: 'ml1-1', label: 'الحالة العامة للمعدة', status: 'ok', category: 'أولاً: الفحص العام قبل التشغيل' },
  { id: 'ml1-2', label: 'عدم وجود تلف أو شروخ بالهيكل', status: 'ok', isCritical: true, category: 'أولاً: الفحص العام قبل التشغيل' },
  { id: 'ml1-3', label: 'الإطارات أو الجنزير', status: 'ok', isCritical: true, category: 'أولاً: الفحص العام قبل التشغيل' },
  { id: 'ml1-4', label: 'البطارية أو الوقود', status: 'ok', category: 'أولاً: الفحص العام قبل التشغيل' },
  { id: 'ml1-5', label: 'مستوى الزيت الهيدروليكي', status: 'ok', isCritical: true, category: 'أولاً: الفحص العام قبل التشغيل' },
  { id: 'ml1-6', label: 'عدم وجود تسريب زيوت', status: 'ok', isCritical: true, category: 'أولاً: الفحص العام قبل التشغيل' },
  { id: 'ml1-7', label: 'نظافة منصة العمل', status: 'ok', category: 'أولاً: الفحص العام قبل التشغيل' },
  { id: 'ml1-8', label: 'نظافة الدرابزينات والحواجز', status: 'ok', category: 'أولاً: الفحص العام قبل التشغيل' },
];

export const MANLIFT_SECTION_2: EquipmentInspectionCheckItem[] = [
  { id: 'ml2-1', label: 'لوحة التحكم الأرضية', status: 'ok', category: 'ثانياً: فحص أنظمة التشغيل' },
  { id: 'ml2-2', label: 'لوحة التحكم بالمنصة', status: 'ok', category: 'ثانياً: فحص أنظمة التشغيل' },
  { id: 'ml2-3', label: 'أزرار التشغيل والإيقاف', status: 'ok', category: 'ثانياً: فحص أنظمة التشغيل' },
  { id: 'ml2-4', label: 'زر الإيقاف الطارئ (Emergency Stop)', status: 'ok', isCritical: true, category: 'ثانياً: فحص أنظمة التشغيل' },
  { id: 'ml2-5', label: 'جهاز الإنذار', status: 'ok', category: 'ثانياً: فحص أنظمة التشغيل' },
  { id: 'ml2-6', label: 'البوق (Horn)', status: 'ok', category: 'ثانياً: فحص أنظمة التشغيل' },
  { id: 'ml2-7', label: 'أجهزة التحذير الضوئية', status: 'ok', category: 'ثانياً: فحص أنظمة التشغيل' },
  { id: 'ml2-8', label: 'عدادات التشغيل والمؤشرات', status: 'ok', category: 'ثانياً: فحص أنظمة التشغيل' },
];

export const MANLIFT_SECTION_3: EquipmentInspectionCheckItem[] = [
  { id: 'ml3-1', label: 'رفع وخفض المنصة', status: 'ok', isCritical: true, category: 'ثالثاً: فحص أنظمة الرفع والأمان' },
  { id: 'ml3-2', label: 'حركة الذراع (إن وجدت)', status: 'ok', category: 'ثالثاً: فحص أنظمة الرفع والأمان' },
  { id: 'ml3-3', label: 'نظام التوازن (Leveling System)', status: 'ok', isCritical: true, category: 'ثالثاً: فحص أنظمة الرفع والأمان' },
  { id: 'ml3-4', label: 'حساسات الميل (Tilt Alarm)', status: 'ok', isCritical: true, category: 'ثالثاً: فحص أنظمة الرفع والأمان' },
  { id: 'ml3-5', label: 'محدد الحمولة (Load Sensor)', status: 'ok', isCritical: true, category: 'ثالثاً: فحص أنظمة الرفع والأمان' },
  { id: 'ml3-6', label: 'بوابة الدخول للمنصة', status: 'ok', isCritical: true, category: 'ثالثاً: فحص أنظمة الرفع والأمان' },
  { id: 'ml3-7', label: 'الدرابزينات كاملة وسليمة', status: 'ok', isCritical: true, category: 'ثالثاً: فحص أنظمة الرفع والأمان' },
  { id: 'ml3-8', label: 'نقاط تثبيت حزام الأمان', status: 'ok', isCritical: true, category: 'ثالثاً: فحص أنظمة الرفع والأمان' },
];

export const MANLIFT_SECTION_4: EquipmentInspectionCheckItem[] = [
  { id: 'ml4-1', label: 'التحرك للأمام والخلف', status: 'ok', category: 'رابعاً: اختبار التشغيل' },
  { id: 'ml4-2', label: 'التوجيه يمين / يسار', status: 'ok', category: 'رابعاً: اختبار التشغيل' },
  { id: 'ml4-3', label: 'الفرامل', status: 'ok', isCritical: true, category: 'رابعاً: اختبار التشغيل' },
  { id: 'ml4-4', label: 'سرعة الحركة', status: 'ok', category: 'رابعاً: اختبار التشغيل' },
  { id: 'ml4-5', label: 'الرفع والخفض أثناء التشغيل', status: 'ok', category: 'رابعاً: اختبار التشغيل' },
];

// 4. Power tools checklists (8 items each)
export const DRILL_CHECKLIST: EquipmentInspectionCheckItem[] = [
  { id: 'dr-1', label: 'جسم الشنيور سليم ولا يوجد به كسر', status: 'ok', isCritical: true },
  { id: 'dr-2', label: 'مفتاح التشغيل يعمل بكفاءة', status: 'ok' },
  { id: 'dr-3', label: 'سلك الكهرباء سليم', status: 'ok', isCritical: true },
  { id: 'dr-4', label: 'الفيشة سليمة', status: 'ok', isCritical: true },
  { id: 'dr-5', label: 'ظرف الشنيور مثبت جيدًا', status: 'ok' },
  { id: 'dr-6', label: 'لا توجد أصوات أو اهتزازات غير طبيعية', status: 'ok' },
  { id: 'dr-7', label: 'مكان التهوية نظيف وغير مسدود', status: 'ok' },
  { id: 'dr-8', label: 'تم اختبار التشغيل قبل الاستخدام', status: 'ok' },
];

export const GRINDER_CHECKLIST: EquipmentInspectionCheckItem[] = [
  { id: 'gr-1', label: 'جسم الصاروخ سليم', status: 'ok', isCritical: true },
  { id: 'gr-2', label: 'واقي القرص (Guard) موجود ومثبت', status: 'ok', isCritical: true },
  { id: 'gr-3', label: 'قرص القطع أو الجلخ سليم', status: 'ok', isCritical: true },
  { id: 'gr-4', label: 'المقبض الجانبي مثبت', status: 'ok' },
  { id: 'gr-5', label: 'سلك الكهرباء سليم', status: 'ok', isCritical: true },
  { id: 'gr-6', label: 'الفيشة سليمة', status: 'ok', isCritical: true },
  { id: 'gr-7', label: 'مفتاح التشغيل يعمل بكفاءة', status: 'ok' },
  { id: 'gr-8', label: 'لا توجد اهتزازات غير طبيعية', status: 'ok' },
];

export const BENCH_DRILL_CHECKLIST: EquipmentInspectionCheckItem[] = [
  { id: 'bd-1', label: 'جسم المثقاب سليم', status: 'ok', isCritical: true },
  { id: 'bd-2', label: 'مفتاح التشغيل والإيقاف يعمل', status: 'ok' },
  { id: 'bd-3', label: 'الحواجز الواقية سليمة', status: 'ok', isCritical: true },
  { id: 'bd-4', label: 'الطاولة مثبتة جيدًا', status: 'ok' },
  { id: 'bd-5', label: 'ظرف التثبيت سليم', status: 'ok' },
  { id: 'bd-6', label: 'التوصيلات الكهربائية سليمة', status: 'ok', isCritical: true },
  { id: 'bd-7', label: 'لا توجد أصوات غير طبيعية', status: 'ok' },
  { id: 'bd-8', label: 'منطقة العمل نظيفة', status: 'ok' },
];

export const WELDING_CHECKLIST: EquipmentInspectionCheckItem[] = [
  { id: 'wm-1', label: 'جسم ماكينة اللحام سليم', status: 'ok', isCritical: true },
  { id: 'wm-2', label: 'كابل اللحام سليم', status: 'ok', isCritical: true },
  { id: 'wm-3', label: 'كابل الأرضي سليم', status: 'ok', isCritical: true },
  { id: 'wm-4', label: 'حامل الإلكترود سليم', status: 'ok', isCritical: true },
  { id: 'wm-5', label: 'التوصيلات الكهربائية سليمة', status: 'ok', isCritical: true },
  { id: 'wm-6', label: 'فتحات التهوية نظيفة', status: 'ok' },
  { id: 'wm-7', label: 'لا توجد آثار احتراق أو تلف', status: 'ok', isCritical: true },
  { id: 'wm-8', label: 'تم اختبار التشغيل', status: 'ok' },
];

export const ROTARY_HAMMER_CHECKLIST: EquipmentInspectionCheckItem[] = [
  { id: 'rh-1', label: 'جسم الهيلتي سليم', status: 'ok', isCritical: true },
  { id: 'rh-2', label: 'مفتاح التشغيل يعمل بكفاءة', status: 'ok' },
  { id: 'rh-3', label: 'سلك الكهرباء سليم', status: 'ok', isCritical: true },
  { id: 'rh-4', label: 'الفيشة سليمة', status: 'ok', isCritical: true },
  { id: 'rh-5', label: 'المقبض مثبت جيدًا', status: 'ok' },
  { id: 'rh-6', label: 'بنطة التكسير أو الحفر سليمة', status: 'ok' },
  { id: 'rh-7', label: 'لا توجد اهتزازات أو أصوات غير طبيعية', status: 'ok' },
  { id: 'rh-8', label: 'تم اختبار التشغيل قبل الاستخدام', status: 'ok' },
];

export function getDefaultChecklistForType(cardType: EquipmentCardType): EquipmentInspectionCheckItem[] {
  switch (cardType) {
    case 'forklift': return JSON.parse(JSON.stringify(FORKLIFT_CHECKLIST));
    case 'crane': return JSON.parse(JSON.stringify(CRANE_PRE_CHECKLIST));
    case 'manlift': return [
      ...JSON.parse(JSON.stringify(MANLIFT_SECTION_1)),
      ...JSON.parse(JSON.stringify(MANLIFT_SECTION_2)),
      ...JSON.parse(JSON.stringify(MANLIFT_SECTION_3)),
    ];
    case 'drill': return JSON.parse(JSON.stringify(DRILL_CHECKLIST));
    case 'grinder': return JSON.parse(JSON.stringify(GRINDER_CHECKLIST));
    case 'bench_drill': return JSON.parse(JSON.stringify(BENCH_DRILL_CHECKLIST));
    case 'welding': return JSON.parse(JSON.stringify(WELDING_CHECKLIST));
    case 'rotary_hammer': return JSON.parse(JSON.stringify(ROTARY_HAMMER_CHECKLIST));
  }
}
