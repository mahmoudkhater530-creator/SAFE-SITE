import React, { useState, useEffect } from 'react';
import { AppProvider } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PermitProvider } from './context/PermitContext';
import { HseProvider } from './context/HseContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { DashboardView } from './components/dashboard/DashboardView';
import { PermitsView } from './components/permits/PermitsView';
import { PermitsArchiveView } from './components/archive/PermitsArchiveView';
import { RiskInspectionsView } from './components/modules/RiskInspectionsView';
import { MaintenanceTicketsView } from './components/modules/MaintenanceTicketsView';
import { IncidentReportsView } from './components/modules/IncidentReportsView';
import { EquipmentView } from './components/modules/EquipmentView';
import { UsersManagementView } from './components/users/UsersManagementView';
import { AuthModal } from './components/auth/AuthModal';
import { PermitFormModal } from './components/permits/PermitFormModal';
import { PermitDetailsModal } from './components/permits/PermitDetailsModal';
import { PermitPrintView } from './components/permits/PermitPrintView';
import { Permit } from './types';

type SubTab = 'active' | 'archive';

// ---- History helpers (زر الرجوع) ----
const openOverlayHistory = () => {
  const s = window.history.state || {};
  if (s.overlay) return; // نافذة مفتوحة بالفعل، منكررش
  window.history.pushState({ ...s, overlay: true }, '');
};

const closeOverlayHistory = () => {
  if (window.history.state && window.history.state.overlay) {
    window.history.back();
  }
};

const MainLayout: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [permitsSubTab, setPermitsSubTab] = useState<SubTab>('active');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isPermitFormOpen, setIsPermitFormOpen] = useState(false);
  const [editingPermit, setEditingPermit] = useState<Permit | null>(null);
  const [selectedPermitForDetails, setSelectedPermitForDetails] = useState<Permit | null>(null);
  const [selectedPermitForPrint, setSelectedPermitForPrint] = useState<Permit | null>(null);

  const { isAdmin } = useAuth();

  // ربط زر الرجوع
  useEffect(() => {
    window.history.replaceState({ tab: 'dashboard', sub: 'active' }, '');

    const onPopState = (e: PopStateEvent) => {
      // اقفل أي نافذة أو قائمة مفتوحة
      setIsSidebarOpen(false);
      setIsAuthModalOpen(false);
      setIsPermitFormOpen(false);
      setEditingPermit(null);
      setSelectedPermitForDetails(null);
      setSelectedPermitForPrint(null);

      const s = e.state;
      if (s && s.tab) {
        setCurrentTab(s.tab as NavTab);
        setPermitsSubTab((s.sub as SubTab) || 'active');
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigateTab = (tab: NavTab) => {
    let nextTab: NavTab = tab;
    let nextSub: SubTab = 'active';
    if (tab === 'archive') {
      nextTab = 'permits';
      nextSub = 'archive';
    }

    const s = window.history.state || {};
    const next = { tab: nextTab, sub: nextSub };
    if (s.overlay) {
      window.history.replaceState(next, '');
    } else if (s.tab !== nextTab || s.sub !== nextSub) {
      window.history.pushState(next, '');
    }

    setCurrentTab(nextTab);
    setPermitsSubTab(nextSub);
    setIsSidebarOpen(false);
  };

  // القائمة الجانبية
  const toggleSidebar = () => {
    if (isSidebarOpen) {
      closeSidebar();
    } else {
      setIsSidebarOpen(true);
      openOverlayHistory();
    }
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
    closeOverlayHistory();
  };

  // نافذة تسجيل الدخول
  const openAuthModal = () => {
    setIsAuthModalOpen(true);
    openOverlayHistory();
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    closeOverlayHistory();
  };

  // التصاريح
  const handleOpenPrint = (permit: Permit) => {
    setSelectedPermitForPrint(permit);
    openOverlayHistory();
  };

  const handleOpenDetails = (permit: Permit) => {
    setSelectedPermitForDetails(permit);
    openOverlayHistory();
  };

  const handleOpenCreatePermit = () => {
    setEditingPermit(null);
    setIsPermitFormOpen(true);
    openOverlayHistory();
  };

  const handleOpenEditPermit = (permit: Permit) => {
    setEditingPermit(permit);
    setIsPermitFormOpen(true);
    openOverlayHistory();
  };

  const closePermitForm = () => {
    setIsPermitFormOpen(false);
    setEditingPermit(null);
    closeOverlayHistory();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors">
      
      {/* Top Navbar */}
      <Navbar 
        onToggleSidebar={toggleSidebar}
        onOpenAuthModal={openAuthModal}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        
        {/* Sidebar Navigation */}
        <Sidebar 
          currentTab={currentTab}
          onSelectTab={handleNavigateTab}
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
        />

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-full">
          {currentTab === 'dashboard' && (
            <DashboardView 
              onNavigateTab={handleNavigateTab}
              onOpenCreatePermit={handleOpenCreatePermit}
              onViewPermit={handleOpenDetails}
              onPrintPermit={handleOpenPrint}
            />
          )}

          {(currentTab === 'permits' || currentTab === 'archive') && (
            <PermitsView 
              onOpenCreateModal={handleOpenCreatePermit}
              onEditPermit={handleOpenEditPermit}
              onViewPermit={handleOpenDetails}
              onPrintPermit={handleOpenPrint}
              initialSubTab={currentTab === 'archive' ? 'archive' : permitsSubTab}
            />
          )}

          {currentTab === 'inspections' && (
            <RiskInspectionsView />
          )}

          {currentTab === 'maintenance' && (
            <MaintenanceTicketsView />
          )}

          {currentTab === 'incidents' && (
            <IncidentReportsView />
          )}

          {currentTab === 'equipment' && (
            <EquipmentView />
          )}

          {currentTab === 'users' && (
            <UsersManagementView />
          )}
        </main>
      </div>

      {/* Global Modals */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={closeAuthModal} 
      />

      <PermitFormModal 
        isOpen={isPermitFormOpen} 
        permitToEdit={editingPermit}
        onClose={closePermitForm} 
      />

      {selectedPermitForDetails && (
        <PermitDetailsModal 
          permit={selectedPermitForDetails}
          onClose={() => {
            setSelectedPermitForDetails(null);
            closeOverlayHistory();
          }}
          onEdit={(p) => {
            setSelectedPermitForDetails(null);
            handleOpenEditPermit(p);
          }}
          onPrint={(p) => {
            setSelectedPermitForDetails(null);
            setSelectedPermitForPrint(p);
          }}
        />
      )}

      {selectedPermitForPrint && (
        <PermitPrintView 
          permit={selectedPermitForPrint}
          onClose={() => {
            setSelectedPermitForPrint(null);
            closeOverlayHistory();
          }}
        />
      )}

    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <PermitProvider>
          <HseProvider>
            <MainLayout />
          </HseProvider>
        </PermitProvider>
      </AuthProvider>
    </AppProvider>
  );
}
