import React, { useState, useMemo } from 'react';
import { 
  Archive, 
  Search, 
  Filter, 
  Download, 
  Printer, 
  Calendar, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  Building, 
  MapPin, 
  Eye, 
  Flame, 
  Box, 
  TrendingUp, 
  Zap, 
  Shovel, 
  FlaskConical, 
  FileText,
  FileSpreadsheet,
  BarChart3,
  CheckCircle2,
  AlertCircle,
  Pencil
} from 'lucide-react';
import { usePermits } from '../../context/PermitContext';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { Permit, PermitType, PermitStatus } from '../../types';
import { canEditPermit } from '../../utils/permissions';

interface PermitsArchiveViewProps {
  onViewPermit: (permit: Permit) => void;
  onPrintPermit: (permit: Permit) => void;
  onEditPermit?: (permit: Permit) => void;
}

const MONTH_NAMES_AR: Record<string, string> = {
  '01': 'يناير',
  '02': 'فبراير',
  '03': 'مارس',
  '04': 'أبريل',
  '05': 'مايو',
  '06': 'يونيو',
  '07': 'يوليو',
  '08': 'أغسطس',
  '09': 'سبتمبر',
  '10': 'أكتوبر',
  '11': 'نوفمبر',
  '12': 'ديسمبر'
};

const MONTH_NAMES_EN: Record<string, string> = {
  '01': 'January',
  '02': 'February',
  '03': 'March',
  '04': 'April',
  '05': 'May',
  '06': 'June',
  '07': 'July',
  '08': 'August',
  '09': 'September',
  '10': 'October',
  '11': 'November',
  '12': 'December'
};

export const PermitsArchiveView: React.FC<PermitsArchiveViewProps> = ({
  onViewPermit,
  onPrintPermit,
  onEditPermit,
}) => {
  const { archivedPermits, groupedArchive, exportArchiveToCSV } = usePermits();
  const { user, profile } = useAuth();
  const { t, language } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState('');

  // Selected year and month (default to newest)
  const years = Object.keys(groupedArchive).sort().reverse();
  const initialYear = years[0] || '2026';
  const [selectedYear, setSelectedYear] = useState<string>(initialYear);

  const monthsInSelectedYear = Object.keys(groupedArchive[selectedYear] || {}).sort().reverse();
  const initialMonth = monthsInSelectedYear[0] || '10';
  const [selectedMonth, setSelectedMonth] = useState<string>(initialMonth);

  // Expanded accordions state
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    [`${selectedYear}-${selectedMonth}`]: true
  });

  const toggleAccordion = (key: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Filtered archived permits
  const currentMonthPermits = useMemo(() => {
    return groupedArchive[selectedYear]?.[selectedMonth] || [];
  }, [groupedArchive, selectedYear, selectedMonth]);

  const filteredPermits = useMemo(() => {
    return currentMonthPermits.filter(p => {
      if (selectedType !== 'all' && p.type !== selectedType) return false;
      if (selectedStatus !== 'all' && p.status !== selectedStatus) return false;
      if (dateFilter && !p.endDateTime.startsWith(dateFilter) && !p.createdAt.startsWith(dateFilter)) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const m1 = p.permitNumber.toLowerCase().includes(q);
        const m2 = p.title.toLowerCase().includes(q);
        const m3 = p.location.toLowerCase().includes(q);
        const m4 = p.contractor.toLowerCase().includes(q);
        if (!m1 && !m2 && !m3 && !m4) return false;
      }
      return true;
    });
  }, [currentMonthPermits, selectedType, selectedStatus, dateFilter, searchQuery]);

  // Statistics for the selected month
  const monthStats = useMemo(() => {
    const total = currentMonthPermits.length;
    const hotWork = currentMonthPermits.filter(p => p.type === 'hot_work').length;
    const confined = currentMonthPermits.filter(p => p.type === 'confined_space').length;
    const closedCount = currentMonthPermits.filter(p => p.status === 'closed').length;
    const expiredCount = currentMonthPermits.filter(p => p.status === 'expired').length;
    const cancelledCount = currentMonthPermits.filter(p => p.status === 'cancelled').length;

    return {
      total,
      hotWork,
      confined,
      closedCount,
      expiredCount,
      cancelledCount,
      completionRate: total > 0 ? Math.round((closedCount / total) * 100) : 100
    };
  }, [currentMonthPermits]);

  const getMonthLabel = (m: string) => {
    return language === 'ar' ? (MONTH_NAMES_AR[m] || m) : (MONTH_NAMES_EN[m] || m);
  };

  const getStatusBadge = (status: PermitStatus) => {
    switch (status) {
      case 'closed':
        return { label: t('permit.status.closed'), bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800' };
      case 'expired':
        return { label: t('permit.status.expired'), bg: 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-300 dark:border-rose-800' };
      case 'cancelled':
        return { label: t('permit.status.cancelled'), bg: 'bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-300 border-red-300 dark:border-red-800' };
      default:
        return { label: status, bg: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700' };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header and Export actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {language === 'ar' ? 'سجل وأرشيف تصاريح العمل' : 'Permits Archive & Historical Register'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              {archivedPermits.length} {language === 'ar' ? 'تصريح مؤرشف' : 'archived'}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'ar'
              ? 'مستودع السجلات التاريخية للتصاريح المنتهية والمغلقة مقسمة بالشهور والسنوات مع إمكانية التصدير'
              : 'Permanent archive of expired, closed and completed industrial work permits'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportArchiveToCSV(filteredPermits)}
            className="px-3.5 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition"
            title="تصدير السجل إلى Excel"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{language === 'ar' ? 'تصدير Excel (CSV)' : 'Export Excel'}</span>
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-2 border border-slate-300 dark:border-slate-700 transition"
          >
            <Printer className="w-4 h-4" />
            <span>{language === 'ar' ? 'طباعة تقرير الشهر' : 'Print Monthly Report'}</span>
          </button>
        </div>
      </div>

      {/* Year & Month Selection Tabs */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        
        {/* Years Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs font-bold text-slate-400 ps-1">
            {language === 'ar' ? 'السنة:' : 'Year:'}
          </span>
          {years.length === 0 ? (
            <span className="text-xs font-mono font-bold text-slate-500">2026</span>
          ) : (
            years.map(y => (
              <button
                key={y}
                onClick={() => {
                  setSelectedYear(y);
                  const firstM = Object.keys(groupedArchive[y] || {})[0];
                  if (firstM) setSelectedMonth(firstM);
                }}
                className={`px-3.5 py-1.5 rounded-xl font-mono text-xs font-bold transition ${
                  selectedYear === y
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {y}
              </button>
            ))
          )}
        </div>

        {/* Months Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs font-bold text-slate-400 ps-1">
            {language === 'ar' ? 'الشهور:' : 'Months:'}
          </span>
          {monthsInSelectedYear.map(m => {
            const count = groupedArchive[selectedYear]?.[m]?.length || 0;
            return (
              <button
                key={m}
                onClick={() => setSelectedMonth(m)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  selectedMonth === m
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{getMonthLabel(m)}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 font-mono">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

      </div>

      {/* Month Analytics Summary Card */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{language === 'ar' ? 'إجمالي تصاريح الشهر' : 'Total Permits'}</span>
            <Archive className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {monthStats.total}
          </div>
          <span className="text-[10px] text-slate-500">
            {language === 'ar' ? `لشهر ${getMonthLabel(selectedMonth)} ${selectedYear}` : `for ${getMonthLabel(selectedMonth)}`}
          </span>
        </div>

        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{language === 'ar' ? 'مغلقة ومكتملة' : 'Closed Successfully'}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
            {monthStats.closedCount}
          </div>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
            {monthStats.completionRate}% معدل الإغلاق
          </span>
        </div>

        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{language === 'ar' ? 'أعمال ساخنة' : 'Hot Work'}</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 font-mono">
            {monthStats.hotWork}
          </div>
          <span className="text-[10px] text-slate-500">
            {language === 'ar' ? 'لحام وقطع حراري' : 'welding & thermal'}
          </span>
        </div>

        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>{language === 'ar' ? 'أماكن مغلقة' : 'Confined Space'}</span>
            <Box className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-black text-purple-600 dark:text-purple-400 font-mono">
            {monthStats.confined}
          </div>
          <span className="text-[10px] text-slate-500">
            {language === 'ar' ? 'خزانات وأنفاق' : 'tanks & vessels'}
          </span>
        </div>
      </div>

      {/* Advanced Filters */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute start-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'ar' ? 'بحث في الأرشيف (رقم، موقع، مقاول...)' : 'Search archive...'}
            className="w-full ps-9 pe-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-hidden"
          />
        </div>

        <div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-hidden"
          >
            <option value="all">{language === 'ar' ? 'كل أنواع الأعمال' : 'All Types'}</option>
            <option value="hot_work">{t('permit.type.hot_work')}</option>
            <option value="confined_space">{t('permit.type.confined_space')}</option>
            <option value="working_at_height">{t('permit.type.working_at_height')}</option>
            <option value="electrical">{t('permit.type.electrical')}</option>
            <option value="excavation">{t('permit.type.excavation')}</option>
            <option value="hazardous_chemical">{t('permit.type.hazardous_chemical')}</option>
          </select>
        </div>

        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-hidden"
          >
            <option value="all">{language === 'ar' ? 'كل الحالات' : 'All Statuses'}</option>
            <option value="closed">{t('permit.status.closed')}</option>
            <option value="expired">{t('permit.status.expired')}</option>
            <option value="cancelled">{t('permit.status.cancelled')}</option>
          </select>
        </div>
      </div>

      {/* Archived Permits Table / Accordion */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        
        {/* Accordion header for the month */}
        <div 
          onClick={() => toggleAccordion(`${selectedYear}-${selectedMonth}`)}
          className="p-4 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/40 transition"
        >
          <div className="flex items-center gap-2.5">
            <Calendar className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              {language === 'ar' ? `سجل تصاريح شهر ${getMonthLabel(selectedMonth)} ${selectedYear}` : `Permits of ${getMonthLabel(selectedMonth)} ${selectedYear}`}
            </h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono font-bold">
              {filteredPermits.length}
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-500 text-xs">
            <span>{expandedSections[`${selectedYear}-${selectedMonth}`] ? (language === 'ar' ? 'طي السجل' : 'Collapse') : (language === 'ar' ? 'توسيع السجل' : 'Expand')}</span>
            {expandedSections[`${selectedYear}-${selectedMonth}`] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>

        {/* Accordion content */}
        {expandedSections[`${selectedYear}-${selectedMonth}`] && (
          <div className="overflow-x-auto">
            {filteredPermits.length === 0 ? (
              <div className="p-10 text-center text-slate-400 text-xs">
                {language === 'ar' ? 'لا توجد تصاريح مؤرشفة في هذا الشهر تطابق الفلاتر المحددة' : 'No archived permits matching filter'}
              </div>
            ) : (
              <table className="w-full text-start text-xs">
                <thead className="bg-slate-50/70 dark:bg-slate-950/40 text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 font-bold">
                  <tr>
                    <th className="py-3 px-4 text-start">رقم التصريح</th>
                    <th className="py-3 px-4 text-start">موضوع العمل</th>
                    <th className="py-3 px-4 text-start">النوع</th>
                    <th className="py-3 px-4 text-start">الموقع والمقاول</th>
                    <th className="py-3 px-4 text-start">الحالة</th>
                    <th className="py-3 px-4 text-start">تاريخ الانتهاء</th>
                    <th className="py-3 px-4 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {filteredPermits.map((permit) => {
                    const badge = getStatusBadge(permit.status);

                    return (
                      <tr 
                        key={permit.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          {permit.permitNumber}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white max-w-xs truncate">
                          {permit.title}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-medium">
                            {t(`permit.type.${permit.type}`)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate">
                          <div>{permit.location}</div>
                          <div className="text-[10px] text-slate-400">{permit.contractor}</div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.bg}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-500 whitespace-nowrap">
                          {permit.endDateTime.replace('T', ' ')}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {canEditPermit(permit, user, profile) && onEditPermit && (
                              <button
                                onClick={() => onEditPermit(permit)}
                                className="p-1.5 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                                title={language === 'ar' ? 'تعديل التصريح (صلاحية المدير للمنتهي/الملغي)' : 'Edit Permit'}
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => onViewPermit(permit)}
                              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                              title="عرض التفاصيل"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onPrintPermit(permit)}
                              className="p-1.5 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                              title="طباعة PDF"
                            >
                              <Printer className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

      </div>

    </div>
  );
};
