import { Building2, Users, FileText, Upload, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  activeTab: 'dashboard' | 'new-lead' | 'import-export';
  onTabChange: (tab: 'dashboard' | 'new-lead' | 'import-export') => void;
}

export const Header = ({ activeTab, onTabChange }: HeaderProps) => {
  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Building2 className="h-8 w-8 text-crm-primary" />
            <div>
              <h1 className="text-2xl font-bold text-crm-primary">LeadManager</h1>
              <p className="text-sm text-muted-foreground">Buyer Lead Intake System</p>
            </div>
          </div>
          
          <nav className="flex items-center space-x-1">
            <Button
              variant={activeTab === 'dashboard' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onTabChange('dashboard')}
              className="flex items-center space-x-2"
            >
              <Users className="h-4 w-4" />
              <span>Dashboard</span>
            </Button>
            
            <Button
              variant={activeTab === 'new-lead' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onTabChange('new-lead')}
              className="flex items-center space-x-2"
            >
              <FileText className="h-4 w-4" />
              <span>New Lead</span>
            </Button>
            
            <Button
              variant={activeTab === 'import-export' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onTabChange('import-export')}
              className="flex items-center space-x-2"
            >
              <Upload className="h-4 w-4" />
              <span>Import/Export</span>
            </Button>
          </nav>
        </div>
      </div>
    </header>
  );
};