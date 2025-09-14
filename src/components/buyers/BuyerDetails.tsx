import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Edit, Phone, Mail, MapPin, Calendar, Tag } from 'lucide-react';
import { BuyerLead } from '@/types/buyer';

interface BuyerDetailsProps {
  buyer: BuyerLead;
  onEdit: () => void;
  onBack: () => void;
}

export const BuyerDetails = ({ buyer, onEdit, onBack }: BuyerDetailsProps) => {
  const formatBudget = (min?: number, max?: number) => {
    if (!min && !max) return 'Not specified';
    const formatAmount = (amount: number) => {
      if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
      if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
      return `₹${amount.toLocaleString()}`;
    };
    
    if (min && max) return `${formatAmount(min)} - ${formatAmount(max)}`;
    if (min) return `₹${formatAmount(min)}+`;
    if (max) return `Up to ${formatAmount(max)}`;
    return 'Not specified';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'New': return 'bg-blue-100 text-blue-800';
      case 'Qualified': return 'bg-yellow-100 text-yellow-800';
      case 'Contacted': return 'bg-purple-100 text-purple-800';
      case 'Visited': return 'bg-indigo-100 text-indigo-800';
      case 'Negotiation': return 'bg-orange-100 text-orange-800';
      case 'Converted': return 'bg-green-100 text-green-800';
      case 'Dropped': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <Button onClick={onEdit} className="bg-crm-primary hover:bg-crm-primary/90">
          <Edit className="h-4 w-4 mr-2" />
          Edit Lead
        </Button>
      </div>

      {/* Main Details Card */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl text-crm-primary">{buyer.fullName}</CardTitle>
              <p className="text-muted-foreground mt-1">Lead ID: {buyer.id}</p>
            </div>
            <Badge className={`${getStatusColor(buyer.status)} border-0`}>
              {buyer.status}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-crm-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{buyer.phone}</p>
                </div>
              </div>
              
              {buyer.email && (
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-crm-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{buyer.email}</p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-crm-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">City</p>
                  <p className="font-medium">{buyer.city}</p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Property Requirements */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Property Requirements</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Property Type</p>
                <p className="font-medium">{buyer.propertyType}</p>
              </div>
              
              {buyer.bhk && (
                <div>
                  <p className="text-sm text-muted-foreground">BHK</p>
                  <p className="font-medium">{buyer.bhk} BHK</p>
                </div>
              )}
              
              <div>
                <p className="text-sm text-muted-foreground">Purpose</p>
                <p className="font-medium">{buyer.purpose}</p>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground">Budget</p>
                <p className="font-medium">{formatBudget(buyer.budgetMin, buyer.budgetMax)}</p>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground">Timeline</p>
                <p className="font-medium">{buyer.timeline}</p>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground">Source</p>
                <p className="font-medium">{buyer.source}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Notes */}
          {buyer.notes && (
            <>
              <div>
                <h3 className="text-lg font-semibold mb-3">Notes</h3>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="text-foreground whitespace-pre-wrap">{buyer.notes}</p>
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Tags */}
          {buyer.tags.length > 0 && (
            <>
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center">
                  <Tag className="h-5 w-5 mr-2" />
                  Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {buyer.tags.map(tag => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Timeline */}
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Timeline
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="font-medium">{formatDate(buyer.createdAt)}</p>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground">Last Updated</p>
                <p className="font-medium">{formatDate(buyer.updatedAt)}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* History Section (Mock) */}
      <Card>
        <CardHeader>
          <CardTitle>Activity History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start space-x-3 pb-4 border-b border-border">
              <div className="w-2 h-2 bg-crm-primary rounded-full mt-2"></div>
              <div className="flex-1">
                <p className="font-medium">Lead created</p>
                <p className="text-sm text-muted-foreground">
                  Initial lead information captured from {buyer.source.toLowerCase()}
                </p>
                <p className="text-xs text-muted-foreground mt-1">{formatDate(buyer.createdAt)}</p>
              </div>
            </div>
            
            {buyer.status !== 'New' && (
              <div className="flex items-start space-x-3 pb-4 border-b border-border">
                <div className="w-2 h-2 bg-crm-accent rounded-full mt-2"></div>
                <div className="flex-1">
                  <p className="font-medium">Status updated to {buyer.status}</p>
                  <p className="text-sm text-muted-foreground">
                    Lead status changed by system administrator
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{formatDate(buyer.updatedAt)}</p>
                </div>
              </div>
            )}
            
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-muted rounded-full mt-2"></div>
              <div className="flex-1">
                <p className="font-medium">Last activity</p>
                <p className="text-sm text-muted-foreground">
                  Lead information last updated
                </p>
                <p className="text-xs text-muted-foreground mt-1">{formatDate(buyer.updatedAt)}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};