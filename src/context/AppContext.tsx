import React, { createContext, useContext, useEffect, useState } from 'react';

type Language = 'ar' | 'en';
type Theme = 'light' | 'dark';

interface AppContextType {
  language: Language;
  direction: 'rtl' | 'ltr';
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  theme: Theme;
  toggleTheme: () => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  ar: {
    // Brand & Navigation
    'app.name': 'SAFE SITE',
    'app.tagline': 'منظومة السلامة والصحة المهنية الصناعية',
    'nav.dashboard': 'لوحة التحكم',
    'nav.permits': 'تصاريح العمل (PTW)',
    'nav.archive': 'سجل وأرشيف التصاريح',
    'nav.inspections': 'التفتيش على المخاطر',
    'nav.maintenance': 'بلاغات الأعطال والصيانة',
    'nav.incidents': 'تقارير الحوادث والسلامة',
    'nav.equipment': 'فحص المعدات والكروت اليومية',
    'nav.users': 'إدارة المستخدمين والصلاحيات',
    'nav.profile': 'الملف الشخصي',
    'nav.logout': 'تسجيل الخروج',
    'nav.login': 'تسجيل الدخول',

    // Roles
    'role.admin': 'مدير النظام (Admin)',
    'role.safety_supervisor': 'مشرف سلامة وصحة مهنية',
    'role.worker_contractor': 'موظف / مقاول منفذ',

    // Permit Types
    'permit.type.hot_work': 'أعمال ساخنة ولحام',
    'permit.type.confined_space': 'دخول أماكن مغلقة',
    'permit.type.working_at_height': 'العمل على ارتفاعات',
    'permit.type.electrical': 'عزل وصيانة كهربائية (LOTO)',
    'permit.type.excavation': 'حفريات وإنشاءات',
    'permit.type.hazardous_chemical': 'مواد كيميائية خطرة',
    'permit.type.general': 'تصريح أعمال عامة',

    // Permit Status
    'permit.status.draft': 'مسودة',
    'permit.status.pending_approval': 'بانتظار الاعتماد',
    'permit.status.approved': 'معتمد',
    'permit.status.active': 'ساري ومفعل',
    'permit.status.expired': 'منتهي الصلاحية',
    'permit.status.closed': 'مغلق ومكتمل',
    'permit.status.cancelled': 'ملغي',

    // Common
    'action.create': 'إنشاء جديد',
    'action.save': 'حفظ',
    'action.submit': 'إرسال للاعتماد',
    'action.approve': 'اعتماد وتفعيل',
    'action.cancel': 'إلغاء',
    'action.close': 'إغلاق رسمي',
    'action.print': 'طباعة PDF رسمية',
    'action.export_excel': 'تصدير Excel',
    'action.filter': 'تصفية وبحث',
    'action.search': 'بحث...',
    'action.delete': 'حذف',
    'action.view': 'عرض التفاصيل',
    'action.edit': 'تعديل',

    // Stats
    'stat.active_permits': 'التصاريح السارية حالياً',
    'stat.monthly_incidents': 'حوادث الشهر الحالية',
    'stat.open_maintenance': 'أعطال قيد الصيانة',
    'stat.overdue_equipment': 'معدات متأخرة الفحص',
    'stat.safe_hours': 'ساعات عمل بلا إصابات',
    'stat.safety_compliance': 'معدل الامتثال للسلامة',
  },
  en: {
    // Brand & Navigation
    'app.name': 'SAFE SITE',
    'app.tagline': 'Industrial HSE Management System',
    'nav.dashboard': 'Dashboard',
    'nav.permits': 'Permits to Work (PTW)',
    'nav.archive': 'Permits Archive',
    'nav.inspections': 'Risk Inspections',
    'nav.maintenance': 'Breakdowns & Maintenance',
    'nav.incidents': 'Incident Reports',
    'nav.equipment': 'Equipment & Daily Inspection Cards',
    'nav.users': 'User Management & Roles',
    'nav.profile': 'Profile',
    'nav.logout': 'Sign Out',
    'nav.login': 'Sign In',

    // Roles
    'role.admin': 'Administrator',
    'role.safety_supervisor': 'Safety Supervisor',
    'role.worker_contractor': 'Worker / Contractor',

    // Permit Types
    'permit.type.hot_work': 'Hot Work & Welding',
    'permit.type.confined_space': 'Confined Space Entry',
    'permit.type.working_at_height': 'Working at Height',
    'permit.type.electrical': 'Electrical Isolation (LOTO)',
    'permit.type.excavation': 'Excavation & Trenching',
    'permit.type.hazardous_chemical': 'Hazardous Chemicals',
    'permit.type.general': 'General Work Permit',

    // Permit Status
    'permit.status.draft': 'Draft',
    'permit.status.pending_approval': 'Pending Approval',
    'permit.status.approved': 'Approved',
    'permit.status.active': 'Active & Running',
    'permit.status.expired': 'Expired',
    'permit.status.closed': 'Closed & Completed',
    'permit.status.cancelled': 'Cancelled',

    // Common
    'action.create': 'Create New',
    'action.save': 'Save',
    'action.submit': 'Submit for Approval',
    'action.approve': 'Approve & Activate',
    'action.cancel': 'Cancel',
    'action.close': 'Formal Close',
    'action.print': 'Official PDF Print',
    'action.export_excel': 'Export Excel',
    'action.filter': 'Filter & Search',
    'action.search': 'Search...',
    'action.delete': 'Delete',
    'action.view': 'View Details',
    'action.edit': 'Edit',

    // Stats
    'stat.active_permits': 'Active Permits',
    'stat.monthly_incidents': 'Monthly Incidents',
    'stat.open_maintenance': 'Open Maintenance',
    'stat.overdue_equipment': 'Overdue Inspections',
    'stat.safe_hours': 'Safe Man-Hours',
    'stat.safety_compliance': 'HSE Compliance Rate',
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('safesite_lang') as Language) || 'ar';
  });

  const [theme, setThemeState] = useState<Theme>(() => {
    return (localStorage.getItem('safesite_theme') as Theme) || 'light';
  });

  useEffect(() => {
    const dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
    localStorage.setItem('safesite_lang', language);
  }, [language]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('safesite_theme', theme);
  }, [theme]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const toggleLanguage = () => {
    setLanguageState(prev => prev === 'ar' ? 'en' : 'ar');
  };

  const toggleTheme = () => {
    setThemeState(prev => prev === 'light' ? 'dark' : 'light');
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  const direction = language === 'ar' ? 'rtl' : 'ltr';

  return (
    <AppContext.Provider
      value={{
        language,
        direction,
        setLanguage,
        toggleLanguage,
        theme,
        toggleTheme,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
