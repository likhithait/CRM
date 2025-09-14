import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Upload, Download, FileText, AlertCircle, CheckCircle, X } from 'lucide-react';
import { BuyerLead } from '@/types/buyer';
import { useToast } from '@/hooks/use-toast';

interface ImportError {
  row: number;
  field: string;
  message: string;
  value: string;
}

interface ImportExportManagerProps {
  buyers: BuyerLead[];
  onImportBuyers: (buyers: Partial<BuyerLead>[]) => void;
}

export const ImportExportManager = ({ buyers, onImportBuyers }: ImportExportManagerProps) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importErrors, setImportErrors] = useState<ImportError[]>([]);
  const [importResults, setImportResults] = useState<{
    total: number;
    successful: number;
    failed: number;
  } | null>(null);

  // CSV Headers
  const csvHeaders = [
    'fullName',
    'email',
    'phone',
    'city',
    'propertyType',
    'bhk',
    'purpose',
    'budgetMin',
    'budgetMax',
    'timeline',
    'source',
    'notes',
    'tags',
    'status'
  ];

  const validateBuyerData = (data: any, rowIndex: number): ImportError[] => {
    const errors: ImportError[] = [];

    // Required field validations
    if (!data.fullName || data.fullName.length < 2) {
      errors.push({
        row: rowIndex,
        field: 'fullName',
        message: 'Full name must be at least 2 characters',
        value: data.fullName || ''
      });
    }

    if (!data.phone || !/^\d{10,15}$/.test(data.phone)) {
      errors.push({
        row: rowIndex,
        field: 'phone',
        message: 'Phone must be 10-15 digits',
        value: data.phone || ''
      });
    }

    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push({
        row: rowIndex,
        field: 'email',
        message: 'Invalid email format',
        value: data.email
      });
    }

    // Enum validations
    const validCities = ['Chandigarh', 'Mohali', 'Zirakpur', 'Panchkula', 'Other'];
    if (!data.city || !validCities.includes(data.city)) {
      errors.push({
        row: rowIndex,
        field: 'city',
        message: `City must be one of: ${validCities.join(', ')}`,
        value: data.city || ''
      });
    }

    const validPropertyTypes = ['Apartment', 'Villa', 'Plot', 'Office', 'Retail'];
    if (!data.propertyType || !validPropertyTypes.includes(data.propertyType)) {
      errors.push({
        row: rowIndex,
        field: 'propertyType',
        message: `Property type must be one of: ${validPropertyTypes.join(', ')}`,
        value: data.propertyType || ''
      });
    }

    // BHK validation for apartments and villas
    if ((data.propertyType === 'Apartment' || data.propertyType === 'Villa') && !data.bhk) {
      errors.push({
        row: rowIndex,
        field: 'bhk',
        message: 'BHK is required for apartments and villas',
        value: data.bhk || ''
      });
    }

    const validPurposes = ['Buy', 'Rent'];
    if (!data.purpose || !validPurposes.includes(data.purpose)) {
      errors.push({
        row: rowIndex,
        field: 'purpose',
        message: `Purpose must be one of: ${validPurposes.join(', ')}`,
        value: data.purpose || ''
      });
    }

    const validTimelines = ['0-3m', '3-6m', '>6m', 'Exploring'];
    if (!data.timeline || !validTimelines.includes(data.timeline)) {
      errors.push({
        row: rowIndex,
        field: 'timeline',
        message: `Timeline must be one of: ${validTimelines.join(', ')}`,
        value: data.timeline || ''
      });
    }

    const validSources = ['Website', 'Referral', 'Walk-in', 'Call', 'Other'];
    if (!data.source || !validSources.includes(data.source)) {
      errors.push({
        row: rowIndex,
        field: 'source',
        message: `Source must be one of: ${validSources.join(', ')}`,
        value: data.source || ''
      });
    }

    // Budget validation
    const budgetMin = data.budgetMin ? parseInt(data.budgetMin) : 0;
    const budgetMax = data.budgetMax ? parseInt(data.budgetMax) : 0;

    if (budgetMin && budgetMax && budgetMax < budgetMin) {
      errors.push({
        row: rowIndex,
        field: 'budgetMax',
        message: 'Maximum budget must be greater than minimum budget',
        value: data.budgetMax
      });
    }

    return errors;
  };

  const parseCSV = (text: string) => {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);
    if (lines.length === 0) return [];

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const rows = lines.slice(1);

    return rows.map(row => {
      const values = row.split(',').map(v => v.trim().replace(/"/g, ''));
      const obj: any = {};
      
      headers.forEach((header, index) => {
        obj[header] = values[index] || '';
      });

      // Process tags
      if (obj.tags) {
        obj.tags = obj.tags.split(';').map((tag: string) => tag.trim()).filter((tag: string) => tag);
      } else {
        obj.tags = [];
      }

      return obj;
    });
  };

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast({
        title: "Invalid File Type",
        description: "Please select a CSV file",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      toast({
        title: "File Too Large",
        description: "Please select a file smaller than 5MB",
        variant: "destructive",
      });
      return;
    }

    setIsImporting(true);
    setImportProgress(0);
    setImportErrors([]);
    setImportResults(null);

    try {
      const text = await file.text();
      const rows = parseCSV(text);

      if (rows.length === 0) {
        throw new Error('CSV file is empty or invalid');
      }

      if (rows.length > 200) {
        throw new Error('Maximum 200 rows allowed per import');
      }

      // Simulate progress
      setImportProgress(25);

      // Validate all rows
      const allErrors: ImportError[] = [];
      const validBuyers: Partial<BuyerLead>[] = [];

      rows.forEach((row, index) => {
        const rowErrors = validateBuyerData(row, index + 2); // +2 for header and 0-based index
        allErrors.push(...rowErrors);

        if (rowErrors.length === 0) {
          validBuyers.push({
            fullName: row.fullName,
            email: row.email || undefined,
            phone: row.phone,
            city: row.city,
            propertyType: row.propertyType,
            bhk: row.bhk || undefined,
            purpose: row.purpose,
            budgetMin: row.budgetMin ? parseInt(row.budgetMin) : undefined,
            budgetMax: row.budgetMax ? parseInt(row.budgetMax) : undefined,
            timeline: row.timeline,
            source: row.source,
            notes: row.notes || undefined,
            tags: row.tags || [],
            status: row.status || 'New',
          });
        }
      });

      setImportProgress(75);

      // Set results
      setImportErrors(allErrors);
      setImportResults({
        total: rows.length,
        successful: validBuyers.length,
        failed: allErrors.length > 0 ? rows.length - validBuyers.length : 0
      });

      setImportProgress(100);

      if (validBuyers.length > 0) {
        onImportBuyers(validBuyers);
        toast({
          title: "Import Completed",
          description: `Successfully imported ${validBuyers.length} leads${allErrors.length > 0 ? ` (${allErrors.length} errors)` : ''}`,
        });
      } else {
        toast({
          title: "Import Failed",
          description: "No valid leads could be imported. Please check the errors below.",
          variant: "destructive",
        });
      }

    } catch (error) {
      toast({
        title: "Import Error",
        description: error instanceof Error ? error.message : "Failed to import CSV file",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const downloadSampleCSV = () => {
    const sampleData = [
      {
        fullName: 'John Doe',
        email: 'john.doe@example.com',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Apartment',
        bhk: '3',
        purpose: 'Buy',
        budgetMin: '5000000',
        budgetMax: '8000000',
        timeline: '0-3m',
        source: 'Website',
        notes: 'Looking for modern apartment',
        tags: 'Hot Lead;IT Professional',
        status: 'New'
      }
    ];

    const csvContent = [
      csvHeaders.join(','),
      ...sampleData.map(row => csvHeaders.map(header => `"${(row as any)[header] || ''}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'buyer_leads_sample.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportBuyers = () => {
    if (buyers.length === 0) {
      toast({
        title: "No Data to Export",
        description: "There are no buyer leads to export",
        variant: "destructive",
      });
      return;
    }

    const csvContent = [
      csvHeaders.join(','),
      ...buyers.map(buyer => 
        csvHeaders.map(header => {
          let value = (buyer as any)[header] || '';
          if (header === 'tags' && Array.isArray(value)) {
            value = value.join(';');
          }
          return `"${value}"`;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `buyer_leads_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Export Successful",
      description: `Exported ${buyers.length} buyer leads to CSV`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Download className="h-5 w-5" />
            <span>Export Leads</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Export all buyer leads to a CSV file for backup or external analysis.
          </p>
          
          <div className="flex items-center space-x-4">
            <Button onClick={exportBuyers} className="bg-crm-primary hover:bg-crm-primary/90">
              <Download className="h-4 w-4 mr-2" />
              Export All Leads ({buyers.length})
            </Button>
            
            <Button variant="outline" onClick={downloadSampleCSV}>
              <FileText className="h-4 w-4 mr-2" />
              Download Sample CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Import Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Upload className="h-5 w-5" />
            <span>Import Leads</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Import Requirements:</strong>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>CSV format only, maximum 200 rows</li>
                <li>Required columns: fullName, phone, city, propertyType, purpose, timeline, source</li>
                <li>BHK is required for Apartment and Villa property types</li>
                <li>All enum values must match exactly (case-sensitive)</li>
                <li>Tags should be separated by semicolons (;)</li>
              </ul>
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <div>
              <Label htmlFor="csv-file">Select CSV File</Label>
              <Input
                id="csv-file"
                type="file"
                accept=".csv"
                ref={fileInputRef}
                onChange={handleFileImport}
                disabled={isImporting}
                className="mt-2"
              />
            </div>

            {isImporting && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Processing...</span>
                  <span className="text-sm text-muted-foreground">{importProgress}%</span>
                </div>
                <Progress value={importProgress} />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Import Results */}
      {importResults && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              {importResults.failed === 0 ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-yellow-600" />
              )}
              <span>Import Results</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-crm-primary">{importResults.total}</p>
                <p className="text-sm text-muted-foreground">Total Rows</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{importResults.successful}</p>
                <p className="text-sm text-muted-foreground">Successful</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">{importResults.failed}</p>
                <p className="text-sm text-muted-foreground">Failed</p>
              </div>
            </div>

            {importErrors.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-semibold text-destructive">Import Errors:</h4>
                <div className="max-h-60 overflow-y-auto space-y-1">
                  {importErrors.map((error, index) => (
                    <div key={index} className="text-sm bg-destructive/10 p-2 rounded border-l-2 border-destructive">
                      <span className="font-medium">Row {error.row}, {error.field}:</span> {error.message}
                      {error.value && <span className="text-muted-foreground"> (value: "{error.value}")</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};