import React, { useState } from 'react';
import { 
  Users, 
  ShieldCheck, 
  HardHat, 
  Mail, 
  Phone, 
  Building2, 
  UserCheck, 
  Search, 
  ShieldAlert,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { UserProfile, UserRole } from '../../types';

export const UsersManagementView: React.FC = () => {
  const { allUsers, profile, updateUserRole, isAdmin } = useAuth();
  const { t, language } = useApp();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);

  // Fallback demo users if Firestore users collection is freshly created
  const displayUsers: UserProfile[] = allUsers.length > 0 ? allUsers : [
    {
      uid: profile?.uid || 'user-admin',
      name: profile?.name || 'م. خالد المنصور (المدير العام)',
      email: profile?.email || 'admin@safesite.com',
      role: 'admin',
      department: 'الإدارة العليا والسلامة الصناعية',
      phone: '+966 50 123 4567',
      company: 'SAFE SITE Operations',
      createdAt: '2026-01-01T00:00:00Z',
    },
    {
      uid: 'user-sup-1',
      name: 'م. رامي عادل (مشرف سلامة أول)',
      email: 'supervisor@safesite.com',
      role: 'safety_supervisor',
      department: 'إدارة السلامة والصحة المهنية',
      phone: '+966 55 234 5678',
      company: 'SAFE SITE Operations',
      createdAt: '2026-02-15T00:00:00Z',
    },
    {
      uid: 'user-worker-1',
      name: 'سالم الشمري (مقاول ميكانيكا ولحام)',
      email: 'contractor@safesite.com',
      role: 'worker_contractor',
      department: 'شركة أوراسكوم للمقاولات',
      phone: '+966 54 345 6789',
      company: 'أوراسكوم للصناعات',
      createdAt: '2026-03-10T00:00:00Z',
    },
    {
      uid: 'user-worker-2',
      name: 'أحمد كمال (فني سقالات وارتفاعات)',
      email: 'ahmed.scaffold@safesite.com',
      role: 'worker_contractor',
      department: 'المتحدة للخدمات الصناعية',
      phone: '+966 56 456 7890',
      company: 'المتحدة للمقاولات',
      createdAt: '2026-04-01T00:00:00Z',
    }
  ];

  const filteredUsers = displayUsers.filter(u => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const m1 = u.name.toLowerCase().includes(q);
      const m2 = u.email.toLowerCase().includes(q);
      const m3 = (u.department || '').toLowerCase().includes(q);
      if (!m1 && !m2 && !m3) return false;
    }
    return true;
  });

  const handleRoleChange = async (uid: string, newRole: UserRole) => {
    if (!isAdmin) {
      alert(language === 'ar' ? 'عفواً، فقط مدير النظام (Admin) يملك صلاحية تغيير أدوار المستخدمين.' : 'Admin permission required.');
      return;
    }

    setUpdatingUid(uid);
    try {
      await updateUserRole(uid, newRole);
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingUid(null);
    }
  };

  const getRoleBadge = (r: UserRole) => {
    switch (r) {
      case 'admin':
        return { label: t('role.admin'), bg: 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-300 dark:border-rose-800' };
      case 'safety_supervisor':
        return { label: t('role.safety_supervisor'), bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-800' };
      case 'worker_contractor':
        return { label: t('role.worker_contractor'), bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800' };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {language === 'ar' ? 'إدارة المستخدمين والأدوار والصلاحيات (RBAC)' : 'User Management & Role Permissions'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
              {filteredUsers.length} مستخدمين
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'ar'
              ? 'تحديد صلاحيات المدير ومشرف السلامة والمقاول المنفذ وضبط قواعد الحماية المشددة'
              : 'Assign role-based access control (Admin, Supervisor, Contractor)'}
          </p>
        </div>

        {!isAdmin && (
          <div className="px-3.5 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{language === 'ar' ? 'أنت تتصفح بوضع المعاينة، صلاحية التعديل للمدير (Admin) فقط.' : 'Admin rights needed to edit roles.'}</span>
          </div>
        )}
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute start-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === 'ar' ? 'ابحث بالاسم أو البريد الإلكتروني أو القسم...' : 'Search users...'}
            className="w-full ps-9 pe-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-hidden"
          />
        </div>

        <div className="sm:w-56">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-hidden"
          >
            <option value="all">{language === 'ar' ? 'جميع الأدوار والصلاحيات' : 'All Roles'}</option>
            <option value="admin">{t('role.admin')}</option>
            <option value="safety_supervisor">{t('role.safety_supervisor')}</option>
            <option value="worker_contractor">{t('role.worker_contractor')}</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950/50 text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 font-bold">
              <tr>
                <th className="py-3 px-4 text-start">المستخدم</th>
                <th className="py-3 px-4 text-start">البريد الإلكتروني</th>
                <th className="py-3 px-4 text-start">القسم / الشركة</th>
                <th className="py-3 px-4 text-start">الدور الحالي</th>
                <th className="py-3 px-4 text-center">تعديل الصلاحية (Admin)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredUsers.map((u) => {
                const badge = getRoleBadge(u.role);
                const isCurrentLoggedIn = u.uid === profile?.uid;

                return (
                  <tr key={u.uid} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold text-xs">
                          {u.name.slice(0, 1)}
                        </div>
                        <div>
                          <div>{u.name}</div>
                          {isCurrentLoggedIn && (
                            <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold">
                              (أنت - الحساب الحالي)
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-500 whitespace-nowrap">
                      {u.email}
                    </td>

                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      <div>{u.department || 'العمليات الصناعية'}</div>
                      <div className="text-[10px] text-slate-400">{u.phone || '-'}</div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.bg}`}>
                        {badge.label}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <select
                          disabled={!isAdmin || updatingUid === u.uid}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.uid, e.target.value as UserRole)}
                          className="px-2.5 py-1 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 outline-hidden font-bold disabled:opacity-50"
                        >
                          <option value="worker_contractor">موظف / مقاول</option>
                          <option value="safety_supervisor">مشرف سلامة</option>
                          <option value="admin">مدير نظام (Admin)</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
