import React, { useState } from 'react';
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

const MainLayout: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [permitsSubTab, setPermitsSubTab] = useState<'active' | 'archive'>('active');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isPermitFormOpen, setIsPermitFormOpen] = useState(false);
  const [editingPermit, setEditingPermit] = useState<Permit | null>(null);
  const [selectedPermitForDetails, setSelectedPermitForDetails] = useState<Permit | null>(null);
  const [selectedPermitForPrint, setSelectedPermitForPrint] = useState<Permit | null>(null);

  const { isAdmin } = useAuth();

  const handleNavigateTab = (tab: NavTab) => {
    if (tab === 'archive') {
      setCurrentTab('permits');
      setPermitsSubTab('archive');
    } else {
      if (tab === 'permits') {
        setPermitsSubTab('active');
      }
      setCurrentTab(tab);
    }
  };

  const handleOpenPrint = (permit: Permit) => {
    setSelectedPermitForPrint(permit);
  };

  const handleOpenDetails = (permit: Permit) => {
    setSelectedPermitForDetails(permit);
  };

  const handleOpenCreatePermit = () => {
    setEditingPermit(null);
    setIsPermitFormOpen(true);
  };

  const handleOpenEditPermit = (permit: Permit) => {
    setEditingPermit(permit);
    setIsPermitFormOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors">
      
      {/* Top Navbar */}
      <Navbar 
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        
        {/* Sidebar Navigation */}
        <Sidebar 
          currentTab={currentTab}
          onSelectTab={handleNavigateTab}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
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
        onClose={() => setIsAuthModalOpen(false)} 
      />

      <PermitFormModal 
        isOpen={isPermitFormOpen} 
        permitToEdit={editingPermit}
        onClose={() => {
          setIsPermitFormOpen(false);
          setEditingPermit(null);
        }} 
      />

      {selectedPermitForDetails && (
        <PermitDetailsModal 
          permit={selectedPermitForDetails}
          onClose={() => setSelectedPermitForDetails(null)}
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
          onClose={() => setSelectedPermitForPrint(null)}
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
