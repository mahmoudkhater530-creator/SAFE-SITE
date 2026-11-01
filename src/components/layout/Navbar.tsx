import React from 'react';
import { 
  ShieldCheck, 
  Moon, 
  Sun, 
  Languages, 
  LogOut, 
  User as UserIcon, 
  Menu, 
  HardHat, 
  KeyRound,
  CheckCircle2,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

interface NavbarProps {
  onToggleSidebar: () => void;
  onOpenAuthModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, onOpenAuthModal }) => {
  const { user, profile, role, logout, quickDemoLogin } = useAuth();
  const { language, toggleLanguage, theme, toggleTheme, t } = useApp();
  const [showRoleMenu, setShowRoleMenu] = React.useState(false);

  const getRoleBadge = (r: UserRole) => {
    switch (r) {
      case 'admin':
        return { label: t('role.admin'), bg: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border-rose-300 dark:border-rose-800' };
      case 'safety_supervisor':
        return { label: t('role.safety_supervisor'), bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border-amber-300 dark:border-amber-800' };
      case 'worker_contractor':
        return { label: t('role.worker_contractor'), bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800' };
    }
  };

  const badge = getRoleBadge(role);

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
        
        {/* Left / Start: Brand & Mobile Hamburger */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-hidden shrink-0"
            aria-label="القائمة"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-emerald-600 flex items-center justify-center text-white shadow-md shadow-amber-500/20">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-base sm:text-xl tracking-tight whitespace-nowrap text-slate-900 dark:text-white font-sans">SAFE SITE</span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold rounded-sm bg-amber-500 text-slate-950 uppercase tracking-wider">HSE</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden sm:block">
                {language === 'ar' ? 'إدارة السلامة والصحة المهنية' : 'Industrial Safety Management'}
              </p>
            </div>
          </div>
        </div>

        {/* Right / End: Role switch, Theme, Lang, User */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          
          {/* Quick Role Perspective Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className={`flex items-center gap-1.5 text-xs font-semibold px-2 sm:px-2.5 py-1.5 rounded-lg border transition-all ${badge.bg}`}
              title="تغيير صلاحية العرض للمعاينة السريعة"
            >
              <HardHat className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline max-w-[130px] truncate">{badge.label}</span>
              <ChevronDown className="hidden sm:block w-3.5 h-3.5 opacity-70" />
            </button>

            {showRoleMenu && (
              <div 
                className="absolute end-0 mt-2 w-64 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 p-2 z-50 animate-in fade-in zoom-in-95 duration-100"
                onClick={() => setShowRoleMenu(false)}
              >
                <div className="px-3 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 mb-1">
                  {language === 'ar' ? 'تبديل دور المستخدم (للمعاينة)' : 'Switch Role (Preview)'}
                </div>
                <button
                  onClick={() => quickDemoLogin('admin')}
                  className="w-full text-start flex items-center justify-between px-3 py-2.5 text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                    {t('role.admin')}
                  </span>
                  {role === 'admin' && <CheckCircle2 className="w-4 h-4 text-rose-500" />}
                </button>
                <button
                  onClick={() => quickDemoLogin('safety_supervisor')}
                  className="w-full text-start flex items-center justify-between px-3 py-2.5 text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    {t('role.safety_supervisor')}
                  </span>
                  {role === 'safety_supervisor' && <CheckCircle2 className="w-4 h-4 text-amber-500" />}
                </button>
                <button
                  onClick={() => quickDemoLogin('worker_contractor')}
                  className="w-full text-start flex items-center justify-between px-3 py-2.5 text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    {t('role.worker_contractor')}
                  </span>
                  {role === 'worker_contractor' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                </button>
              </div>
            )}
          </div>

          {/* Language Toggle */}
          <button
            onClick={toggleLanguage}
            className="p-1.5 sm:p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 flex items-center gap-1 text-xs font-bold"
            title="تبديل اللغة / Toggle Language"
          >
            <Languages className="w-4 h-4" />
            <span className="hidden sm:inline">{language === 'ar' ? 'EN' : 'عربي'}</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-1.5 sm:p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
            title="الوضع الليلي / Dark Mode"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Auth Button or User Profile */}
          {user ? (
            <div className="flex items-center gap-2">
              <div className="hidden md:flex flex-col text-end">
                <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                  {profile?.name || user.email?.split('@')[0]}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[120px]">
                  {profile?.department || user.email}
                </span>
              </div>
              <button
                onClick={logout}
                className="p-1.5 sm:p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900"
                title={t('nav.logout')}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span className="hidden min-[400px]:inline">{t('nav.login')}</span>
            </button>
          )}

        </div>
      </div>
    </header>
  );
};
