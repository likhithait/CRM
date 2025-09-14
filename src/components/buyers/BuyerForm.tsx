import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { X, Plus, Save, ArrowLeft } from 'lucide-react';
import { BuyerLead, City, PropertyType, BHK, Purpose, Timeline, Source, Status } from '@/types/buyer';
import { useToast } from '@/hooks/use-toast';

interface BuyerFormProps {
  buyer?: BuyerLead;
  onSave: (buyer: Partial<BuyerLead>) => void;
  onCancel: () => void;
  isEdit?: boolean;
}

export const BuyerForm = ({ buyer, onSave, onCancel, isEdit = false }: BuyerFormProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    fullName: buyer?.fullName || '',
    email: buyer?.email || '',
    phone: buyer?.phone || '',
    city: buyer?.city || '' as City,
    propertyType: buyer?.propertyType || '' as PropertyType,
    bhk: buyer?.bhk || '' as BHK,
    purpose: buyer?.purpose || '' as Purpose,
    budgetMin: buyer?.budgetMin?.toString() || '',
    budgetMax: buyer?.budgetMax?.toString() || '',
    timeline: buyer?.timeline || '' as Timeline,
    source: buyer?.source || '' as Source,
    status: buyer?.status || 'New' as Status,
    notes: buyer?.notes || '',
    tags: buyer?.tags || []
  });

  const [newTag, setNewTag] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const cities: City[] = ['Chandigarh', 'Mohali', 'Zirakpur', 'Panchkula', 'Other'];
  const propertyTypes: PropertyType[] = ['Apartment', 'Villa', 'Plot', 'Office', 'Retail'];
  const bhkOptions: BHK[] = ['1', '2', '3', '4', 'Studio'];
  const purposes: Purpose[] = ['Buy', 'Rent'];
  const timelines: Timeline[] = ['0-3m', '3-6m', '>6m', 'Exploring'];
  const sources: Source[] = ['Website', 'Referral', 'Walk-in', 'Call', 'Other'];
  const statuses: Status[] = ['New', 'Qualified', 'Contacted', 'Visited', 'Negotiation', 'Converted', 'Dropped'];

  const requiresBHK = formData.propertyType === 'Apartment' || formData.propertyType === 'Villa';

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName || formData.fullName.length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters';
    }

    if (!formData.phone || !/^\d{10,15}$/.test(formData.phone)) {
      newErrors.phone = 'Phone must be 10-15 digits';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.city) {
      newErrors.city = 'City is required';
    }

    if (!formData.propertyType) {
      newErrors.propertyType = 'Property type is required';
    }

    if (requiresBHK && !formData.bhk) {
      newErrors.bhk = 'BHK is required for apartments and villas';
    }

    if (!formData.purpose) {
      newErrors.purpose = 'Purpose is required';
    }

    if (!formData.timeline) {
      newErrors.timeline = 'Timeline is required';
    }

    if (!formData.source) {
      newErrors.source = 'Source is required';
    }

    const budgetMin = formData.budgetMin ? parseInt(formData.budgetMin) : 0;
    const budgetMax = formData.budgetMax ? parseInt(formData.budgetMax) : 0;

    if (budgetMin && budgetMax && budgetMax < budgetMin) {
      newErrors.budgetMax = 'Maximum budget must be greater than minimum budget';
    }

    if (formData.notes && formData.notes.length > 1000) {
      newErrors.notes = 'Notes must be less than 1000 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form",
        variant: "destructive",
      });
      return;
    }

    const buyerData: Partial<BuyerLead> = {
      ...formData,
      budgetMin: formData.budgetMin ? parseInt(formData.budgetMin) : undefined,
      budgetMax: formData.budgetMax ? parseInt(formData.budgetMax) : undefined,
      bhk: requiresBHK ? formData.bhk : undefined,
    };

    onSave(buyerData);
    
    toast({
      title: isEdit ? "Lead Updated" : "Lead Created",
      description: `${formData.fullName}'s lead has been ${isEdit ? 'updated' : 'created'} successfully.`,
    });
  };

  const addTag = () => {
    if (newTag && !formData.tags.includes(newTag)) {
      setFormData({ ...formData, tags: [...formData.tags, newTag] });
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData({ ...formData, tags: formData.tags.filter(tag => tag !== tagToRemove) });
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center space-x-2">
          <span>{isEdit ? 'Edit Lead' : 'Create New Lead'}</span>
        </CardTitle>
        <Button variant="outline" size="sm" onClick={onCancel}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className={errors.fullName ? 'border-destructive' : ''}
              />
              {errors.fullName && <p className="text-sm text-destructive">{errors.fullName}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={errors.email ? 'border-destructive' : ''}
              />
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone *</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={errors.phone ? 'border-destructive' : ''}
              />
              {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">City *</Label>
              <Select value={formData.city} onValueChange={(value: City) => setFormData({ ...formData, city: value })}>
                <SelectTrigger className={errors.city ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select city" />
                </SelectTrigger>
                <SelectContent>
                  {cities.map(city => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.city && <p className="text-sm text-destructive">{errors.city}</p>}
            </div>
          </div>

          {/* Property Information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="propertyType">Property Type *</Label>
              <Select value={formData.propertyType} onValueChange={(value: PropertyType) => setFormData({ ...formData, propertyType: value })}>
                <SelectTrigger className={errors.propertyType ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select property type" />
                </SelectTrigger>
                <SelectContent>
                  {propertyTypes.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.propertyType && <p className="text-sm text-destructive">{errors.propertyType}</p>}
            </div>

            {requiresBHK && (
              <div className="space-y-2">
                <Label htmlFor="bhk">BHK *</Label>
                <Select value={formData.bhk} onValueChange={(value: BHK) => setFormData({ ...formData, bhk: value })}>
                  <SelectTrigger className={errors.bhk ? 'border-destructive' : ''}>
                    <SelectValue placeholder="Select BHK" />
                  </SelectTrigger>
                  <SelectContent>
                    {bhkOptions.map(bhk => (
                      <SelectItem key={bhk} value={bhk}>{bhk} BHK</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.bhk && <p className="text-sm text-destructive">{errors.bhk}</p>}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose *</Label>
              <Select value={formData.purpose} onValueChange={(value: Purpose) => setFormData({ ...formData, purpose: value })}>
                <SelectTrigger className={errors.purpose ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select purpose" />
                </SelectTrigger>
                <SelectContent>
                  {purposes.map(purpose => (
                    <SelectItem key={purpose} value={purpose}>{purpose}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.purpose && <p className="text-sm text-destructive">{errors.purpose}</p>}
            </div>
          </div>

          {/* Budget Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="budgetMin">Minimum Budget (INR)</Label>
              <Input
                id="budgetMin"
                type="number"
                value={formData.budgetMin}
                onChange={(e) => setFormData({ ...formData, budgetMin: e.target.value })}
                placeholder="e.g., 5000000"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="budgetMax">Maximum Budget (INR)</Label>
              <Input
                id="budgetMax"
                type="number"
                value={formData.budgetMax}
                onChange={(e) => setFormData({ ...formData, budgetMax: e.target.value })}
                placeholder="e.g., 8000000"
                className={errors.budgetMax ? 'border-destructive' : ''}
              />
              {errors.budgetMax && <p className="text-sm text-destructive">{errors.budgetMax}</p>}
            </div>
          </div>

          {/* Timeline and Source */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="timeline">Timeline *</Label>
              <Select value={formData.timeline} onValueChange={(value: Timeline) => setFormData({ ...formData, timeline: value })}>
                <SelectTrigger className={errors.timeline ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select timeline" />
                </SelectTrigger>
                <SelectContent>
                  {timelines.map(timeline => (
                    <SelectItem key={timeline} value={timeline}>{timeline}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.timeline && <p className="text-sm text-destructive">{errors.timeline}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="source">Source *</Label>
              <Select value={formData.source} onValueChange={(value: Source) => setFormData({ ...formData, source: value })}>
                <SelectTrigger className={errors.source ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  {sources.map(source => (
                    <SelectItem key={source} value={source}>{source}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.source && <p className="text-sm text-destructive">{errors.source}</p>}
            </div>

            {isEdit && (
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value: Status) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Any additional notes or requirements..."
              className={errors.notes ? 'border-destructive' : ''}
              rows={4}
            />
            {errors.notes && <p className="text-sm text-destructive">{errors.notes}</p>}
            <p className="text-sm text-muted-foreground">{formData.notes.length}/1000 characters</p>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label htmlFor="tags">Tags</Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {formData.tags.map(tag => (
                <Badge key={tag} variant="secondary" className="flex items-center space-x-1">
                  <span>{tag}</span>
                  <X className="h-3 w-3 cursor-pointer" onClick={() => removeTag(tag)} />
                </Badge>
              ))}
            </div>
            <div className="flex space-x-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Add a tag..."
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              />
              <Button type="button" variant="outline" size="sm" onClick={addTag}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" className="bg-crm-primary hover:bg-crm-primary/90">
              <Save className="h-4 w-4 mr-2" />
              {isEdit ? 'Update Lead' : 'Create Lead'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};