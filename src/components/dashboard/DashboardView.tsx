import React from 'react';
import { 
  FileCheck, 
  AlertTriangle, 
  Wrench, 
  Clock, 
  ShieldCheck, 
  Plus, 
  ArrowUpRight, 
  CheckCircle2, 
  Flame, 
  Box, 
  TrendingUp, 
  Zap, 
  Cog, 
  Eye, 
  Printer, 
  Activity
} from 'lucide-react';
import { usePermits } from '../../context/PermitContext';
import { useHse } from '../../context/HseContext';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { NavTab } from '../layout/Sidebar';
import { Permit } from '../../types';

interface DashboardViewProps {
  onNavigateTab: (tab: NavTab) => void;
  onOpenCreatePermit: () => void;
  onViewPermit: (permit: Permit) => void;
  onPrintPermit: (permit: Permit) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigateTab,
  onOpenCreatePermit,
  onViewPermit,
  onPrintPermit,
}) => {
  const { permits, activePermits, pendingPermits, archivedPermits } = usePermits();
  const { incidents, maintenance, equipment } = useHse();
  const { profile } = useAuth();
  const { t, language } = useApp();

  const openMaintenanceCount = maintenance.filter(m => m.status === 'new' || m.status === 'in_progress').length;
  const overdueEquipmentCount = equipment.filter(e => new Date(e.nextInspectionDate) < new Date()).length;
  const monthlyIncidentsCount = incidents.length;

  // Types distribution
  const typeStats = {
    hot_work: permits.filter(p => p.type === 'hot_work').length,
    confined_space: permits.filter(p => p.type === 'confined_space').length,
    working_at_height: permits.filter(p => p.type === 'working_at_height').length,
    electrical: permits.filter(p => p.type === 'electrical').length,
    others: permits.filter(p => !['hot_work', 'confined_space', 'working_at_height', 'electrical'].includes(p.type)).length,
  };

  const totalAll = permits.length || 1;

  return (
    <div className="space-y-6">
      
      {/* Industrial Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 p-6 sm:p-8 text-white border border-slate-800 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-bold mb-3">
              <ShieldCheck className="w-4 h-4" />
              <span>{language === 'ar' ? 'منظومة SAFE SITE للسلامة والصحة المهنية' : 'SAFE SITE Industrial HSE Platform'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight mb-2">
              {language === 'ar' 
                ? `مرحباً، ${profile?.name || 'فريق السلامة الصناعية'}`
                : `Welcome, ${profile?.name || 'HSE Team'}`}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {language === 'ar'
                ? 'إدارة محكمة لتصاريح العمل الساخنة والأماكن المغلقة، ومتابعة فورية للمخاطر وفق المعايير العالمية OSHA & ISO 45001.'
                : 'Authoritative control of industrial work permits and risk inspections.'}
            </p>
          </div>

          {/* Safe Man-Hours Stat */}
          <div className="bg-white/10 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white/20 text-center min-w-[200px]">
            <span className="text-[11px] font-bold text-amber-300 block mb-1 uppercase tracking-wider">
              {language === 'ar' ? 'ساعات عمل آمنة بلا إصابات' : 'Safe Man-Hours (LTI Free)'}
            </span>
            <div className="text-2xl sm:text-3xl font-black font-mono text-white tracking-wide">
              1,452,800
            </div>
            <span className="text-[10px] text-emerald-400 font-bold mt-1 block flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Zero Lost-Time Injuries</span>
            </span>
          </div>
        </div>

        {/* Decorative background circle */}
        <div className="absolute -end-10 -bottom-10 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
      </div>

      {/* 4 Main KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Active Permits */}
        <div 
          onClick={() => onNavigateTab('permits')}
          className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t('stat.active_permits')}
            </span>
            <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
              <FileCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white font-mono mb-1">
            {activePermits.length}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>{pendingPermits.length} بانتظار الاعتماد</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" />
          </div>
        </div>

        {/* Incidents this Month */}
        <div 
          onClick={() => onNavigateTab('incidents')}
          className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t('stat.monthly_incidents')}
            </span>
            <div className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white font-mono mb-1">
            {monthlyIncidentsCount}
          </div>
          <div className="flex items-center justify-between text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
            <span>شبه حادث (Near-Miss)</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Open Maintenance */}
        <div 
          onClick={() => onNavigateTab('maintenance')}
          className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t('stat.open_maintenance')}
            </span>
            <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform">
              <Wrench className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white font-mono mb-1">
            {openMaintenanceCount}
          </div>
          <div className="flex items-center justify-between text-[11px] text-amber-600 dark:text-amber-400 font-bold">
            <span>1 عطل عاجل قيد الإصلاح</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Overdue Equipment */}
        <div 
          onClick={() => onNavigateTab('equipment')}
          className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {t('stat.overdue_equipment')}
            </span>
            <div className="p-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
              <Cog className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-rose-600 dark:text-rose-400 font-mono mb-1">
            {overdueEquipmentCount}
          </div>
          <div className="flex items-center justify-between text-[11px] text-rose-600 dark:text-rose-400 font-bold">
            <span>تتطلب فحص ومعايرة</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </div>
        </div>

      </div>

      {/* Main Content Split: Active Permits Table + Visual Progress Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Active Running Permits (2 Columns) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                {language === 'ar' ? 'تصاريح العمل السارية والمفعلة حالياً' : 'Active Work Permits Running On-Site'}
              </h2>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenCreatePermit}
                className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>{language === 'ar' ? 'تصريح جديد' : 'New Permit'}</span>
              </button>
              
              <button
                onClick={() => onNavigateTab('permits')}
                className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                {language === 'ar' ? 'عرض الكل ←' : 'View All →'}
              </button>
            </div>
          </div>

          {activePermits.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              لا توجد تصاريح عمل سارية حالياً بالموقع
            </div>
          ) : (
            <div className="space-y-3">
              {activePermits.slice(0, 3).map((permit) => (
                <div
                  key={permit.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-amber-400 dark:hover:border-amber-600 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xs text-amber-600 dark:text-amber-400">
                        {permit.permitNumber}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold">
                        {t(`permit.type.${permit.type}`)}
                      </span>
                    </div>
                    <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">
                      {permit.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 truncate max-w-md">
                      📍 {permit.location} • 🏢 {permit.contractor}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onPrintPermit(permit)}
                      className="p-2 rounded-xl text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
                      title="طباعة PDF"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onViewPermit(permit)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs flex items-center gap-1 shadow-xs transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'عرض' : 'View'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Work Type Distribution & Quick Health */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white mb-1">
              {language === 'ar' ? 'توزيع أنواع تصاريح العمل' : 'Permits by Category'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'ar' ? 'نسب وتوزيع التصاريح حسب درجات الخطورة' : 'Distribution of active risks'}
            </p>
          </div>

          <div className="space-y-3 text-xs">
            {/* Hot work */}
            <div>
              <div className="flex justify-between font-bold mb-1">
                <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  <span>{t('permit.type.hot_work')}</span>
                </span>
                <span className="font-mono text-slate-500">{typeStats.hot_work}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-amber-500 h-2 rounded-full" 
                  style={{ width: `${Math.min(100, (typeStats.hot_work / totalAll) * 100)}%` }} 
                />
              </div>
            </div>

            {/* Confined Space */}
            <div>
              <div className="flex justify-between font-bold mb-1">
                <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                  <Box className="w-3.5 h-3.5 text-purple-500" />
                  <span>{t('permit.type.confined_space')}</span>
                </span>
                <span className="font-mono text-slate-500">{typeStats.confined_space}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-purple-500 h-2 rounded-full" 
                  style={{ width: `${Math.min(100, (typeStats.confined_space / totalAll) * 100)}%` }} 
                />
              </div>
            </div>

            {/* Working at Height */}
            <div>
              <div className="flex justify-between font-bold mb-1">
                <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                  <TrendingUp className="w-3.5 h-3.5 text-blue-500" />
                  <span>{t('permit.type.working_at_height')}</span>
                </span>
                <span className="font-mono text-slate-500">{typeStats.working_at_height}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-blue-500 h-2 rounded-full" 
                  style={{ width: `${Math.min(100, (typeStats.working_at_height / totalAll) * 100)}%` }} 
                />
              </div>
            </div>

            {/* Electrical LOTO */}
            <div>
              <div className="flex justify-between font-bold mb-1">
                <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                  <Zap className="w-3.5 h-3.5 text-yellow-500" />
                  <span>{t('permit.type.electrical')}</span>
                </span>
                <span className="font-mono text-slate-500">{typeStats.electrical}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-yellow-500 h-2 rounded-full" 
                  style={{ width: `${Math.min(100, (typeStats.electrical / totalAll) * 100)}%` }} 
                />
              </div>
            </div>
          </div>

          {/* Quick link to archive */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => onNavigateTab('archive')}
              className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center gap-2 transition"
            >
              <span>{language === 'ar' ? 'استعراض أرشيف التصاريح بالشهور' : 'Browse Monthly Archive'}</span>
              <span>←</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
