import React, { useState, useEffect } from 'react';
import { 
  FileCheck, 
  Plus, 
  Search, 
  Flame, 
  Box, 
  TrendingUp, 
  Zap, 
  Shovel, 
  FlaskConical, 
  FileText, 
  Clock, 
  Calendar, 
  Printer, 
  Eye, 
  Archive,
  Layers,
  Pencil
} from 'lucide-react';
import { usePermits } from '../../context/PermitContext';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { Permit, PermitStatus, PermitType } from '../../types';
import { PermitsArchiveView } from '../archive/PermitsArchiveView';
import { canEditPermit } from '../../utils/permissions';

interface PermitsViewProps {
  onOpenCreateModal: () => void;
  onViewPermit: (permit: Permit) => void;
  onPrintPermit: (permit: Permit) => void;
  onEditPermit: (permit: Permit) => void;
  initialSubTab?: 'active' | 'archive';
}

export const PermitsView: React.FC<PermitsViewProps> = ({
  onOpenCreateModal,
  onViewPermit,
  onPrintPermit,
  onEditPermit,
  initialSubTab = 'active'
}) => {
  const { permits, activePermits, pendingPermits, archivedPermits } = usePermits();
  const { isSupervisor, user, profile } = useAuth();
  const { t, language } = useApp();

  // Sub-tab switcher: Active permits vs Permits Archive
  const [activeSubTab, setActiveSubTab] = useState<'active' | 'archive'>(initialSubTab);

  useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  const [statusFilter, setStatusFilter] = useState<'all_active' | 'active' | 'pending'>('all_active');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Active or current non-archived permits
  const currentWorkingPermits = permits.filter(p => p.status !== 'expired' && p.status !== 'closed' && p.status !== 'cancelled' && p.status !== 'draft');

  const filteredPermits = currentWorkingPermits.filter(p => {
    // Status filter
    if (statusFilter === 'active' && p.status !== 'active') return false;
    if (statusFilter === 'pending' && p.status !== 'pending_approval') return false;

    // Type filter
    if (typeFilter !== 'all' && p.type !== typeFilter) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchNum = p.permitNumber.toLowerCase().includes(q);
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchLoc = p.location.toLowerCase().includes(q);
      const matchContractor = p.contractor.toLowerCase().includes(q);
      if (!matchNum && !matchTitle && !matchLoc && !matchContractor) return false;
    }

    return true;
  });

  const getTypeIcon = (type: PermitType) => {
    switch (type) {
      case 'hot_work': return <Flame className="w-4 h-4 text-amber-500" />;
      case 'confined_space': return <Box className="w-4 h-4 text-purple-500" />;
      case 'working_at_height': return <TrendingUp className="w-4 h-4 text-blue-500" />;
      case 'electrical': return <Zap className="w-4 h-4 text-yellow-500" />;
      case 'excavation': return <Shovel className="w-4 h-4 text-orange-500" />;
      case 'hazardous_chemical': return <FlaskConical className="w-4 h-4 text-emerald-500" />;
      default: return <FileText className="w-4 h-4 text-slate-500" />;
    }
  };

  const getStatusBadge = (status: PermitStatus) => {
    switch (status) {
      case 'active':
        return { label: t('permit.status.active'), bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800' };
      case 'pending_approval':
        return { label: t('permit.status.pending_approval'), bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-800' };
      default:
        return { label: status, bg: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700' };
    }
  };

  const calculateRemainingTime = (endDateTime: string) => {
    const diff = new Date(endDateTime).getTime() - Date.now();
    if (diff <= 0) return { text: language === 'ar' ? 'منتهي الصلاحية' : 'Expired', expired: true };
    const hours = Math.floor(diff / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    return {
      text: language === 'ar' ? `متبقي ${hours} ساعة و ${mins} دقيقة` : `${hours}h ${mins}m left`,
      expired: false
    };
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner and Sub-tab Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {language === 'ar' ? 'تصاريح العمل الصناعية (PTW)' : 'Permits to Work (PTW)'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              {activeSubTab === 'active' ? `${currentWorkingPermits.length} نشط` : `${archivedPermits.length} مؤرشف`}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'ar' 
              ? 'إصدار واعتماد تصاريح العمل الساخنة والأماكن المغلقة، ومتابعة سجل وتاريخ التصاريح المؤرشفة'
              : 'Issue, approve and track permits to work with comprehensive historical archive'}
          </p>
        </div>

        <button
          onClick={onOpenCreateModal}
          className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition hover:scale-102"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>{language === 'ar' ? 'إصدار تصريح عمل جديد' : 'Issue New Permit'}</span>
        </button>
      </div>

      {/* Primary Sub-Tab Switcher (Active Permits vs Permits Archive) */}
      <div className="flex p-1.5 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 w-full sm:w-fit">
        <button
          onClick={() => setActiveSubTab('active')}
          className={`flex-1 sm:flex-none px-5 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'active'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <FileCheck className="w-4 h-4 text-emerald-500" />
          <span>{language === 'ar' ? 'التصاريح النشطة والسارية' : 'Active & Running Permits'}</span>
          <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-mono text-[10px]">
            {currentWorkingPermits.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('archive')}
          className={`flex-1 sm:flex-none px-5 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'archive'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Archive className="w-4 h-4 text-amber-500" />
          <span>{language === 'ar' ? 'سجل وأرشيف تصاريح العمل' : 'Permits Archive'}</span>
          <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 font-mono text-[10px]">
            {archivedPermits.length}
          </span>
        </button>
      </div>

      {/* SUB-TAB 1: ACTIVE PERMITS */}
      {activeSubTab === 'active' && (
        <div className="space-y-6">
          
          {/* Filter and Search Bar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex flex-col md:flex-row gap-3">
              
              {/* Search Box */}
              <div className="flex-1 relative">
                <Search className="w-4 h-4 absolute start-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === 'ar' ? 'ابحث برقم التصريح، العنوان، الموقع، أو اسم المقاول...' : 'Search by permit no, title, location...'}
                  className="w-full ps-9 pe-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Type dropdown */}
              <div className="w-full md:w-56">
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-hidden"
                >
                  <option value="all">{language === 'ar' ? 'جميع أنواع التصاريح' : 'All Permit Types'}</option>
                  <option value="hot_work">{t('permit.type.hot_work')}</option>
                  <option value="confined_space">{t('permit.type.confined_space')}</option>
                  <option value="working_at_height">{t('permit.type.working_at_height')}</option>
                  <option value="electrical">{t('permit.type.electrical')}</option>
                  <option value="excavation">{t('permit.type.excavation')}</option>
                  <option value="hazardous_chemical">{t('permit.type.hazardous_chemical')}</option>
                  <option value="general">{t('permit.type.general')}</option>
                </select>
              </div>
            </div>

            {/* Status Tabs without Draft */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setStatusFilter('all_active')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  statusFilter === 'all_active'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {language === 'ar' ? 'الكل النشط' : 'All Active'} ({currentWorkingPermits.length})
              </button>

              <button
                onClick={() => setStatusFilter('active')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  statusFilter === 'active'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{language === 'ar' ? 'ساري ومفعل' : 'Running & Active'}</span>
                <span className="text-[10px] opacity-80">({activePermits.length})</span>
              </button>

              <button
                onClick={() => setStatusFilter('pending')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  statusFilter === 'pending'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{language === 'ar' ? 'بانتظار الاعتماد' : 'Pending Approval'}</span>
                <span className="text-[10px] opacity-80">({pendingPermits.length})</span>
              </button>
            </div>
          </div>

          {/* Permits Grid List */}
          {filteredPermits.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800">
              <FileCheck className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
              <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300">
                {language === 'ar' ? 'لا توجد تصاريح عمل نشطة مطابقة للشروط' : 'No matching active permits found'}
              </h3>
              <p className="text-xs text-slate-400 mt-1 mb-4">
                {language === 'ar' ? 'يمكنك إصدار تصريح جديد أو الانتقال لسجل وأرشيف التصاريح' : 'Create a new permit or switch to archive'}
              </p>
              <div className="flex justify-center gap-2">
                <button
                  onClick={onOpenCreateModal}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl"
                >
                  {language === 'ar' ? 'إصدار تصريح الآن' : 'Issue Permit Now'}
                </button>
                <button
                  onClick={() => setActiveSubTab('archive')}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl"
                >
                  {language === 'ar' ? 'عرض الأرشيف' : 'View Archive'}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPermits.map((permit) => {
                const badge = getStatusBadge(permit.status);
                const remaining = calculateRemainingTime(permit.endDateTime);

                return (
                  <div
                    key={permit.id}
                    className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div>
                      {/* Card Header */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 group-hover:scale-105 transition-transform">
                            {getTypeIcon(permit.type)}
                          </div>
                          <span className="font-mono font-black text-xs text-slate-900 dark:text-white">
                            {permit.permitNumber}
                          </span>
                        </div>

                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.bg}`}>
                          {badge.label}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2 line-clamp-2 leading-snug">
                        {permit.title}
                      </h3>

                      {/* Location & Contractor */}
                      <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 mb-4">
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-400">📍</span>
                          <span className="truncate">{permit.location}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-400">🏢</span>
                          <span className="truncate">{permit.contractor}</span>
                        </div>
                      </div>

                      {/* Validity Timer Badge */}
                      {permit.status === 'active' && (
                        <div className={`p-2.5 rounded-2xl mb-4 text-xs font-bold flex items-center justify-between ${
                          remaining.expired 
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' 
                            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        }`}>
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{remaining.text}</span>
                          </div>
                          <span className="text-[10px] font-mono opacity-80">
                            حتى {permit.endDateTime.slice(11, 16)}
                          </span>
                        </div>
                      )}

                      {/* Hazards Pill tags */}
                      <div className="flex flex-wrap gap-1 mb-4">
                        {permit.hazards.slice(0, 2).map((h, i) => (
                          <span key={i} className="text-[10px] px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 font-medium truncate max-w-[140px]">
                            ⚠️ {h}
                          </span>
                        ))}
                        {permit.hazards.length > 2 && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono">
                            +{permit.hazards.length - 2}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Action Buttons */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      {canEditPermit(permit, user, profile) && (
                        <button
                          onClick={() => onEditPermit(permit)}
                          className="p-2 rounded-xl text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:text-amber-700 transition"
                          title={language === 'ar' ? 'تعديل التصريح' : 'Edit Permit'}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        onClick={() => onPrintPermit(permit)}
                        className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        title="طباعة PDF الرسمية"
                      >
                        <Printer className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onViewPermit(permit)}
                        className="flex-1 py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-amber-500 hover:text-slate-950 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{language === 'ar' ? 'عرض واعتماد' : 'View & Approve'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* SUB-TAB 2: INTEGRATED PERMITS ARCHIVE */}
      {activeSubTab === 'archive' && (
        <PermitsArchiveView
          onViewPermit={onViewPermit}
          onPrintPermit={onPrintPermit}
          onEditPermit={onEditPermit}
        />
      )}

    </div>
  );
};
