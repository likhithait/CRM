// src/components/buyers/BuyerDashboard.tsx
import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Edit, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { BuyerLead, BuyerFilters, City, PropertyType, Status, Timeline } from '@/types/buyer';

interface BuyerDashboardProps {
  buyers: BuyerLead[];
  onEditBuyer: (buyer: BuyerLead) => void;
  onViewBuyer: (buyer: BuyerLead) => void;
}

export const BuyerDashboard = ({ buyers, onEditBuyer, onViewBuyer }: BuyerDashboardProps) => {
  const [filters, setFilters] = useState<BuyerFilters>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const pageSize = 10;

  const cities: City[] = ['Chandigarh', 'Mohali', 'Zirakpur', 'Panchkula', 'Other'];
  const propertyTypes: PropertyType[] = ['Apartment', 'Villa', 'Plot', 'Office', 'Retail'];
  const statuses: Status[] = ['New', 'Qualified', 'Contacted', 'Visited', 'Negotiation', 'Converted', 'Dropped'];
  const timelines: Timeline[] = ['0-3m', '3-6m', '>6m', 'Exploring'];

  const filteredBuyers = useMemo(() => {
    return buyers.filter(buyer => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          buyer.fullName.toLowerCase().includes(query) ||
          buyer.phone.includes(query) ||
          (buyer.email && buyer.email.toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }

      // Filters (ignore "all")
      if (filters.city && filters.city !== "all" && buyer.city !== filters.city) return false;
      if (filters.propertyType && filters.propertyType !== "all" && buyer.propertyType !== filters.propertyType) return false;
      if (filters.status && filters.status !== "all" && buyer.status !== filters.status) return false;
      if (filters.timeline && filters.timeline !== "all" && buyer.timeline !== filters.timeline) return false;

      return true;
    });
  }, [buyers, filters, searchQuery]);

  const totalPages = Math.ceil(filteredBuyers.length / pageSize);
  const paginatedBuyers = filteredBuyers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const getStatusBadgeVariant = (status: Status) => {
    switch (status) {
      case 'New': return 'secondary';
      case 'Qualified': return 'default';
      case 'Contacted': return 'outline';
      case 'Visited': return 'outline';
      case 'Negotiation': return 'default';
      case 'Converted': return 'default';
      case 'Dropped': return 'destructive';
      default: return 'secondary';
    }
  };

  const formatBudget = (min?: number, max?: number) => {
    if (!min && !max) return '-';
    const formatAmount = (amount: number) => {
      if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
      if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
      return `₹${amount.toLocaleString()}`;
    };

    if (min && max) return `${formatAmount(min)} - ${formatAmount(max)}`;
    if (min) return `₹${formatAmount(min)}+`;
    if (max) return `Up to ${formatAmount(max)}`;
    return '-';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const clearFilters = () => {
    setFilters({});
    setSearchQuery('');
    setCurrentPage(1);
  };

  const activeFiltersCount = Object.values(filters).filter(v => v && v !== "all").length + (searchQuery ? 1 : 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Leads</p>
                <p className="text-2xl font-bold text-crm-primary">{buyers.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">New Leads</p>
                <p className="text-2xl font-bold text-status-new">{buyers.filter(b => b.status === 'New').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Converted</p>
                <p className="text-2xl font-bold text-crm-accent">{buyers.filter(b => b.status === 'Converted').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Leads</p>
                <p className="text-2xl font-bold text-crm-primary">
                  {buyers.filter(b => !['Converted', 'Dropped'].includes(b.status)).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <span>Buyer Leads</span>
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {activeFiltersCount} filter{activeFiltersCount > 1 ? 's' : ''} applied
                </Badge>
              )}
            </CardTitle>

            {activeFiltersCount > 0 && (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear Filters
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
            {/* Search */}
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, phone, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* City Filter */}
            <Select
              value={filters.city || "all"}
              onValueChange={(value: City | "all") =>
                setFilters({ ...filters, city: value === "all" ? undefined : value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All Cities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cities</SelectItem>
                {cities.map(city => (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Property Type Filter */}
            <Select
              value={filters.propertyType || "all"}
              onValueChange={(value: PropertyType | "all") =>
                setFilters({ ...filters, propertyType: value === "all" ? undefined : value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All Properties" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Properties</SelectItem>
                {propertyTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select
              value={filters.status || "all"}
              onValueChange={(value: Status | "all") =>
                setFilters({ ...filters, status: value === "all" ? undefined : value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {statuses.map(status => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Timeline Filter */}
            <Select
              value={filters.timeline || "all"}
              onValueChange={(value: Timeline | "all") =>
                setFilters({ ...filters, timeline: value === "all" ? undefined : value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All Timelines" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Timelines</SelectItem>
                {timelines.map(timeline => (
                  <SelectItem key={timeline} value={timeline}>{timeline}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Results Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader className="bg-crm-table-header">
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Budget</TableHead>
                  <TableHead>Timeline</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedBuyers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      No buyer leads found matching your criteria
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedBuyers.map((buyer) => (
                    <TableRow key={buyer.id} className="hover:bg-crm-row-hover">
                      <TableCell className="font-medium">
                        <div>
                          <p className="font-semibold">{buyer.fullName}</p>
                          {buyer.email && <p className="text-sm text-muted-foreground">{buyer.email}</p>}
                        </div>
                      </TableCell>
                      <TableCell>{buyer.phone}</TableCell>
                      <TableCell>{buyer.city}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span>{buyer.propertyType}</span>
                          {buyer.bhk && <span className="text-sm text-muted-foreground">{buyer.bhk} BHK</span>}
                        </div>
                      </TableCell>
                      <TableCell>{formatBudget(buyer.budgetMin, buyer.budgetMax)}</TableCell>
                      <TableCell>{buyer.timeline}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(buyer.status)}>
                          {buyer.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(buyer.updatedAt)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onViewBuyer(buyer)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onEditBuyer(buyer)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredBuyers.length)} of {filteredBuyers.length} results
              </p>

              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <span className="text-sm">
                  Page {currentPage} of {totalPages}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
