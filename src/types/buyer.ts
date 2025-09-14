export type City = 'Chandigarh' | 'Mohali' | 'Zirakpur' | 'Panchkula' | 'Other';

export type PropertyType = 'Apartment' | 'Villa' | 'Plot' | 'Office' | 'Retail';

export type BHK = '1' | '2' | '3' | '4' | 'Studio';

export type Purpose = 'Buy' | 'Rent';

export type Timeline = '0-3m' | '3-6m' | '>6m' | 'Exploring';

export type Source = 'Website' | 'Referral' | 'Walk-in' | 'Call' | 'Other';

export type Status = 'New' | 'Qualified' | 'Contacted' | 'Visited' | 'Negotiation' | 'Converted' | 'Dropped';

export interface BuyerLead {
  id: string;
  fullName: string;
  email?: string;
  phone: string;
  city: City;
  propertyType: PropertyType;
  bhk?: BHK;
  purpose: Purpose;
  budgetMin?: number;
  budgetMax?: number;
  timeline: Timeline;
  source: Source;
  status: Status;
  notes?: string;
  tags: string[];
  ownerId: string;
  updatedAt: string;
  createdAt: string;
}

export interface BuyerFilters {
  city?: City;
  propertyType?: PropertyType;
  status?: Status;
  timeline?: Timeline;
  search?: string;
}