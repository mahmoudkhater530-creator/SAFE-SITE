import React from 'react';
import { 
  LayoutDashboard, 
  FileCheck, 
  Archive, 
  ClipboardCheck, 
  Wrench, 
  AlertTriangle, 
  Cog, 
  Users, 
  ShieldAlert,
  ChevronRight,
  ChevronLeft,
  X
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { usePermits } from '../../context/PermitContext';

export type NavTab = 
  | 'dashboard' 
  | 'permits' 
  | 'archive' 
  | 'inspections' 
  | 'maintenance' 
  | 'incidents' 
  | 'equipment' 
  | 'users';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  isOpen,
  onClose
}) => {
  const { t, language } = useApp();
  const { isAdmin, isSupervisor } = useAuth();
  const { activePermits, archivedPermits, pendingPermits } = usePermits();

  const navItems = [
    {
      id: 'dashboard' as NavTab,
      label: t('nav.dashboard'),
      icon: LayoutDashboard,
      badge: null,
      color: 'text-sky-500',
    },
    {
      id: 'permits' as NavTab,
      label: t('nav.permits'),
      icon: FileCheck,
      badge: activePermits.length > 0 ? activePermits.length : null,
      badgeColor: 'bg-emerald-500 text-white',
      color: 'text-emerald-500',
    },
    {
      id: 'inspections' as NavTab,
      label: t('nav.inspections'),
      icon: ClipboardCheck,
      badge: null,
      color: 'text-indigo-500',
    },
    {
      id: 'maintenance' as NavTab,
      label: t('nav.maintenance'),
      icon: Wrench,
      badge: '1',
      badgeColor: 'bg-amber-500 text-slate-950 font-bold',
      color: 'text-amber-500',
    },
    {
      id: 'incidents' as NavTab,
      label: t('nav.incidents'),
      icon: AlertTriangle,
      badge: null,
      color: 'text-rose-500',
    },
    {
      id: 'equipment' as NavTab,
      label: t('nav.equipment'),
      icon: Cog,
      badge: '! 1',
      badgeColor: 'bg-rose-500 text-white font-bold',
      color: 'text-blue-500',
    },
    {
      id: 'users' as NavTab,
      label: t('nav.users'),
      icon: Users,
      badge: isAdmin ? (language === 'ar' ? 'مدير' : 'Admin') : null,
      badgeColor: 'bg-rose-500/20 text-rose-600 dark:text-rose-400',
      color: 'text-purple-500',
      adminOnly: true,
    },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed lg:static top-16 bottom-0 z-40 w-72 bg-white dark:bg-slate-900 border-e border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : (language === 'ar' ? 'translate-x-full lg:translate-x-0' : '-translate-x-full lg:translate-x-0')
        }`}
      >
        {/* Mobile Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800 lg:hidden">
          <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
            {language === 'ar' ? 'أقسام النظام الرئيسية' : 'Main Modules'}
          </span>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {language === 'ar' ? 'العمليات والتصاريح' : 'Operations & Permits'}
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all group ${
                  isActive
                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? 'text-amber-500' : item.color}`} />
                  <span>{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.badge && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  )}
                  {isActive && (
                    language === 'ar' 
                      ? <ChevronLeft className="w-4 h-4 text-amber-500" />
                      : <ChevronRight className="w-4 h-4 text-amber-500" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Safety Metric Status Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 m-3 rounded-2xl border">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="w-4 h-4 text-emerald-500" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {language === 'ar' ? 'مؤشر السلامة اليومي' : 'Daily Safety Metric'}
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 mb-2 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-amber-500 h-2 rounded-full w-[96%]" />
          </div>
          <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            <span>{language === 'ar' ? 'نسبة الامتثال' : 'Compliance'}</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">96.8%</span>
          </div>
        </div>

      </aside>
    </>
  );
};
