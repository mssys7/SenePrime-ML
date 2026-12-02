export type AppTab =
  | 'concept'
  | 'discover'
  | 'portfolio'
  | 'map'
  | 'chat'
  | 'compliance'
  | 'admin'
  | 'diaspora'
  | 'secondary'
  | 'takaful'
  | 'shop'
  | 'profile'
  | 'tontine';

export type CurrencyCode = 'XOF' | 'EUR' | 'USD';

export interface Milestone {
  title: string;
  month: string;
  completed: boolean;
  progressPhoto?: string;
}

export interface Project {
  id: string;
  name: string;
  category: 'Agriculture' | 'Aviculture' | 'Pisciculture' | 'Transformation';
  location: string;
  region: string;
  totalCost: number;
  sharePrice: number;
  totalShares: number;
  fundedShares: number;
  expectedRoi: number;
  durationMonths: number;
  riskLevel: 'Faible' | 'Modéré' | 'Croissance';
  status: 'Financement Ouvert' | 'En Cours' | 'Récolté & Distribué';
  description: string;
  image: string;
  gpsCoords: { lat: number; lng: number };
  manager: { name: string; role: string; phone: string; email: string };
  milestones: Milestone[];
  investorCount: number;
  guaranteeType: string;
  eligibleEntity: string;
}

export interface UserInvestment {
  id: string;
  projectId: string;
  projectName: string;
  shares: number;
  investedAmount: number;
  expectedReturn: number;
  date: string;
  status: string;
}

export interface SecondaryListing {
  id: string;
  projectId?: string;
  projectName: string;
  shares: number;
  pricePerShare: number;
  sellerName: string;
  region: string;
}

export interface ShopItem {
  id: string;
  name: string;
  projectName: string;
  price: number;
  unit: string;
  image: string;
  available: boolean;
}

export interface ShopOrder {
  id: string;
  itemId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  deliveryMode: 'retrait_bamako' | 'livraison_proche';
  date: string;
  status: 'Confirmée (Séquestre)' | 'En préparation';
}

export interface TontineParticipant {
  id: string;
  name: string;
  phone: string;
  docId: string;
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
  isVerified: boolean;
  cautionPaid: boolean;
  roleTurn: number;
}

export interface TontineCircle {
  id: string;
  name: string;
  region: string;
  monthlyContribution: number;
  totalMembers: number;
  currentTurn: number;
  targetIntrants: string;
  status: 'Actif (En Cours)' | 'Recrutement Ouvert';
  nextBeneficiary: string;
  creatorName: string;
  participants: TontineParticipant[];
}

export interface PlatformUser {
  id: string;
  name: string;
  role: 'Investisseur' | 'Promoteur';
  email: string;
  entity: string;
  docNumber: string;
  phone: string;
  phoneVerified: boolean;
  phoneCountry: string;
  phoneMethod: string;
  status: 'Vérifié & Approuvé' | 'En attente de vérification';
  date: string;
}

export interface SubmittedApplication {
  id: string;
  name: string;
  entity: string;
  region: string;
  cost: number;
  guarantee: string;
  status: 'En attente d’audit' | 'Conforme & Validé' | 'Rejeté';
  date: string;
}

export interface FeasibilityAnalysis {
  marketDemand: string;
  climaticRisk: string;
  operationalTimeline: Array<{ title: string; month: string }>;
  financialViabilityScore: number;
  expertRecommendation: string;
  source?: 'ai' | 'fallback';
}
