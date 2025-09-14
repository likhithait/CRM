import { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { BuyerDashboard } from '@/components/buyers/BuyerDashboard';
import { BuyerForm } from '@/components/buyers/BuyerForm';
import { BuyerDetails } from '@/components/buyers/BuyerDetails';
import { ImportExportManager } from '@/components/buyers/ImportExportManager';
import { BuyerLead } from '@/types/buyer';
import { mockBuyerLeads } from '@/data/mockData';
import { useToast } from '@/hooks/use-toast';

type View = 'dashboard' | 'new-lead' | 'edit-lead' | 'view-lead' | 'import-export';

const Index = () => {
  const { toast } = useToast();
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [buyers, setBuyers] = useState<BuyerLead[]>(mockBuyerLeads);
  const [selectedBuyer, setSelectedBuyer] = useState<BuyerLead | null>(null);

  const handleTabChange = (tab: 'dashboard' | 'new-lead' | 'import-export') => {
    setActiveView(tab);
    setSelectedBuyer(null);
  };

  const handleCreateLead = (buyerData: Partial<BuyerLead>) => {
    const newBuyer: BuyerLead = {
      id: Date.now().toString(),
      fullName: buyerData.fullName!,
      email: buyerData.email,
      phone: buyerData.phone!,
      city: buyerData.city!,
      propertyType: buyerData.propertyType!,
      bhk: buyerData.bhk,
      purpose: buyerData.purpose!,
      budgetMin: buyerData.budgetMin,
      budgetMax: buyerData.budgetMax,
      timeline: buyerData.timeline!,
      source: buyerData.source!,
      status: 'New',
      notes: buyerData.notes,
      tags: buyerData.tags || [],
      ownerId: 'current-user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setBuyers(prev => [newBuyer, ...prev]);
    setActiveView('dashboard');
  };

  const handleEditLead = (buyerData: Partial<BuyerLead>) => {
    if (!selectedBuyer) return;

    const updatedBuyer: BuyerLead = {
      ...selectedBuyer,
      ...buyerData,
      updatedAt: new Date().toISOString(),
    };

    setBuyers(prev => prev.map(buyer => 
      buyer.id === selectedBuyer.id ? updatedBuyer : buyer
    ));
    setSelectedBuyer(updatedBuyer);
    setActiveView('view-lead');
  };

  const handleViewBuyer = (buyer: BuyerLead) => {
    setSelectedBuyer(buyer);
    setActiveView('view-lead');
  };

  const handleEditBuyer = (buyer: BuyerLead) => {
    setSelectedBuyer(buyer);
    setActiveView('edit-lead');
  };

  const handleImportBuyers = (importedBuyers: Partial<BuyerLead>[]) => {
    const newBuyers: BuyerLead[] = importedBuyers.map(buyerData => ({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      fullName: buyerData.fullName!,
      email: buyerData.email,
      phone: buyerData.phone!,
      city: buyerData.city!,
      propertyType: buyerData.propertyType!,
      bhk: buyerData.bhk,
      purpose: buyerData.purpose!,
      budgetMin: buyerData.budgetMin,
      budgetMax: buyerData.budgetMax,
      timeline: buyerData.timeline!,
      source: buyerData.source!,
      status: buyerData.status || 'New',
      notes: buyerData.notes,
      tags: buyerData.tags || [],
      ownerId: 'current-user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));

    setBuyers(prev => [...newBuyers, ...prev]);
  };

  const handleBackToDashboard = () => {
    setActiveView('dashboard');
    setSelectedBuyer(null);
  };

  const handleCancelForm = () => {
    setActiveView('dashboard');
    setSelectedBuyer(null);
  };

  const getActiveTab = (): 'dashboard' | 'new-lead' | 'import-export' => {
    switch (activeView) {
      case 'dashboard':
      case 'view-lead':
      case 'edit-lead':
        return 'dashboard';
      case 'new-lead':
        return 'new-lead';
      case 'import-export':
        return 'import-export';
      default:
        return 'dashboard';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        activeTab={getActiveTab()} 
        onTabChange={handleTabChange} 
      />
      
      <main className="container mx-auto px-6 py-8">
        {activeView === 'dashboard' && (
          <BuyerDashboard
            buyers={buyers}
            onEditBuyer={handleEditBuyer}
            onViewBuyer={handleViewBuyer}
          />
        )}

        {activeView === 'new-lead' && (
          <BuyerForm
            onSave={handleCreateLead}
            onCancel={handleCancelForm}
          />
        )}

        {activeView === 'edit-lead' && selectedBuyer && (
          <BuyerForm
            buyer={selectedBuyer}
            onSave={handleEditLead}
            onCancel={handleBackToDashboard}
            isEdit={true}
          />
        )}

        {activeView === 'view-lead' && selectedBuyer && (
          <BuyerDetails
            buyer={selectedBuyer}
            onEdit={() => setActiveView('edit-lead')}
            onBack={handleBackToDashboard}
          />
        )}

        {activeView === 'import-export' && (
          <ImportExportManager
            buyers={buyers}
            onImportBuyers={handleImportBuyers}
          />
        )}
      </main>
    </div>
  );
};

export default Index;
