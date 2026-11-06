/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Sprout, TrendingUp, MapPin, MessageSquare, FileText, ShieldCheck, 
  DollarSign, Users, Award, CheckCircle2, Clock, Send, 
  ChevronRight, AlertCircle, RefreshCw, BarChart3, Building2, Globe, Phone, Mail,
  Zap, Lock, Eye, Star, Heart, ShieldAlert, PlusCircle, Settings, UserCheck, Camera, Upload,
  Repeat, ShoppingBag, CloudSun, HandCoins, ArrowLeft, Download, HelpCircle, Scale, Umbrella, Coins,
  Smartphone, MessageCircle
} from 'lucide-react';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { GpsTerrainMap } from './components/GpsTerrainMap';

interface Milestone {
  title: string;
  month: string;
  completed: boolean;
  progressPhoto?: string;
}

interface Project {
  id: string;
  name: string;
  category: 'Agriculture' | 'Aviculture' | 'Pisciculture' | 'Transformation';
  location: string;
  region: string;
  totalCost: number; // en XOF
  sharePrice: number; // en XOF
  totalShares: number;
  fundedShares: number;
  expectedRoi: number; // pourcentage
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

interface SecondaryListing {
  id: string;
  projectName: string;
  shares: number;
  pricePerShare: number;
  sellerName: string;
  region: string;
}

interface ShopItem {
  id: string;
  name: string;
  projectName: string;
  price: number; // en XOF
  unit: string;
  image: string;
  available: boolean;
}

const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: 'Hub de Transformation & Exportation de Mangues de Sikasso',
    category: 'Transformation',
    location: 'Zone Industrielle de Sikasso',
    region: 'Région de Sikasso, Mali',
    totalCost: 15000000,
    sharePrice: 25000,
    totalShares: 600,
    fundedShares: 540,
    expectedRoi: 22.5,
    durationMonths: 6,
    riskLevel: 'Modéré',
    status: 'Financement Ouvert',
    description: 'Mise à l’échelle d’unités frigorifiques de pointe et d’emballage de jus de mangue biologique pour l’exportation vers les marchés ouest-africains.',
    image: '/src/assets/images/sikasso_mango_plant_1793751941497.jpg',
    gpsCoords: { lat: 11.3175, lng: -5.6665 },
    manager: { name: 'Ousmane Diallo', role: 'Directeur Agro-Transformation', phone: '+223 76 54 32 10', email: 'o.diallo@seneprime.ml' },
    investorCount: 142,
    guaranteeType: 'Nantissement de Matériel Industriel & Contrat d’Achat Garanti',
    eligibleEntity: 'Sikasso Agro-Export SARL (RCCM: MA-SK-2024-B-112)',
    milestones: [
      { title: 'Extension des installations et équipements', month: 'Mois 1', completed: true, progressPhoto: '/src/assets/images/sikasso_mango_plant_1793751941497.jpg' },
      { title: 'Approvisionnement en mangues fraîches', month: 'Mois 2-3', completed: false },
      { title: 'Transformation, mise en bouteille et contrôle qualité', month: 'Mois 4-5', completed: false },
      { title: 'Distribution commerciale et versement des dividendes', month: 'Mois 6', completed: false }
    ]
  },
  {
    id: 'proj-2',
    name: 'Aménagement & Culture Rizicole de l’Office du Niger',
    category: 'Agriculture',
    location: 'Niono, Office du Niger',
    region: 'Région de Ségou, Mali',
    totalCost: 24000000,
    sharePrice: 30000,
    totalShares: 800,
    fundedShares: 760,
    expectedRoi: 18.0,
    durationMonths: 5,
    riskLevel: 'Faible',
    status: 'Financement Ouvert',
    description: 'Culture intensive de riz paddy irrigué par canaux gravitaires sur 120 hectares de sols alluviaux hautement fertiles.',
    image: '/src/assets/images/office_du_niger_rice_1793751941001.jpg',
    gpsCoords: { lat: 14.2500, lng: -5.9931 },
    manager: { name: 'Fatoumata Traoré', role: 'Directrice Agronome', phone: '+223 65 43 21 09', email: 'f.traore@seneprime.ml' },
    investorCount: 218,
    guaranteeType: 'Hypothèque Rurale & Bail Visé par l’Office du Niger',
    eligibleEntity: 'Coopérative Rizicole Jigiya Niono',
    milestones: [
      { title: 'Préparation des sols et semis en canaux', month: 'Mois 1', completed: true, progressPhoto: '/src/assets/images/office_du_niger_rice_1793751941001.jpg' },
      { title: 'Fertilisation et suivi de croissance', month: 'Mois 2-3', completed: false },
      { title: 'Récolte mécanique et battage', month: 'Mois 4', completed: false },
      { title: 'Usinage, conditionnement et vente sur le marché', month: 'Mois 5', completed: false }
    ]
  },
  {
    id: 'proj-3',
    name: 'Ferme Avicole Moderne & Poulets de Chair de Kati',
    category: 'Aviculture',
    location: 'Commune Rurale de Kati',
    region: 'Région de Koulikoro, Mali',
    totalCost: 10000000,
    sharePrice: 20000,
    totalShares: 500,
    fundedShares: 500,
    expectedRoi: 20.0,
    durationMonths: 4,
    riskLevel: 'Croissance',
    status: 'En Cours',
    description: 'Production avicole climatisée à haute densité fournissant des œufs frais et des poulets de chair de qualité supérieure aux marchés de Bamako.',
    image: '/src/assets/images/kati_poultry_farm_1793751941624.jpg',
    gpsCoords: { lat: 12.7447, lng: -8.0728 },
    manager: { name: 'Ibrahim Cissé', role: 'Responsable Aviculture', phone: '+223 70 12 34 56', email: 'i.cisse@seneprime.ml' },
    investorCount: 95,
    guaranteeType: 'Caution Solidaire & Cheptel Assuré',
    eligibleEntity: 'Ferme Avicole Sany Kati SA',
    milestones: [
      { title: 'Arrivée des poussins et mise en place biosécurité', month: 'Mois 1', completed: true, progressPhoto: '/src/assets/images/kati_poultry_farm_1793751941624.jpg' },
      { title: 'Alimentation automatisée et suivi vétérinaire', month: 'Mois 2-3', completed: true, progressPhoto: '/src/assets/images/kati_poultry_farm_1793751941624.jpg' },
      { title: 'Commercialisation et encaissement des recettes', month: 'Mois 4', completed: false }
    ]
  },
  {
    id: 'proj-4',
    name: 'Aquaculture Durable & Bassins de Poissons à Mopti',
    category: 'Pisciculture',
    location: 'Périphérie du Delta Intérieur du Niger',
    region: 'Région de Mopti, Mali',
    totalCost: 12000000,
    sharePrice: 20000,
    totalShares: 600,
    fundedShares: 420,
    expectedRoi: 19.5,
    durationMonths: 6,
    riskLevel: 'Modéré',
    status: 'Financement Ouvert',
    description: 'Élevage commercial de tilapias et de poissons-chats dans des bassins en terre et béton alimentés par des systèmes de filtration fluviale.',
    image: '/src/assets/images/mopti_fish_farm_1793751956619.jpg',
    gpsCoords: { lat: 14.4916, lng: -4.1979 },
    manager: { name: 'Mariam Sangaré', role: 'Spécialiste Aquaculture', phone: '+223 73 89 01 23', email: 'm.sangare@seneprime.ml' },
    investorCount: 112,
    guaranteeType: 'Nantissement des Bassins & Stocks de Poissons',
    eligibleEntity: 'Aquaculture Delta Mopti GIE',
    milestones: [
      { title: 'Empoissonnement et contrôle de la qualité de l’eau', month: 'Mois 1', completed: true, progressPhoto: '/src/assets/images/mopti_fish_farm_1793751956619.jpg' },
      { title: 'Alimentation protéique et suivi de croissance', month: 'Mois 2-4', completed: false },
      { title: 'Pêche et livraison aux restaurants partenaires', month: 'Mois 5-6', completed: false }
    ]
  },
  {
    id: 'proj-5',
    name: 'Atelier de Karité & Presse Industrielle de Koutiala',
    category: 'Transformation',
    location: 'Agro-Hub de Koutiala',
    region: 'Région de Sikasso, Mali',
    totalCost: 18000000,
    sharePrice: 30000,
    totalShares: 600,
    fundedShares: 600,
    expectedRoi: 24.0,
    durationMonths: 6,
    riskLevel: 'Croissance',
    status: 'En Cours',
    description: 'Autonomisation des coopératives féminines via l’extraction mécanique par pression à froid pour produire du beurre de karité brut de qualité cosmétique.',
    image: '/src/assets/images/koutiala_shea_butter_1793751941984.jpg',
    gpsCoords: { lat: 12.3917, lng: -5.4642 },
    manager: { name: 'Aminata Koné', role: 'Directrice de Coopérative', phone: '+223 66 77 88 99', email: 'a.kone@seneprime.ml' },
    investorCount: 178,
    guaranteeType: 'Garantie Solidaire Coopérative & Stocks de Karité Consignés',
    eligibleEntity: 'Coopérative Féminine Kadiouma Koutiala',
    milestones: [
      { title: 'Collecte des amandes par les groupements féminins', month: 'Mois 1-2', completed: true, progressPhoto: '/src/assets/images/koutiala_shea_butter_1793751941984.jpg' },
      { title: 'Pressage mécanique et filtration', month: 'Mois 3-4', completed: true, progressPhoto: '/src/assets/images/koutiala_shea_butter_1793751941984.jpg' },
      { title: 'Conditionnement et expédition pour l’export', month: 'Mois 5-6', completed: false }
    ]
  },
  {
    id: 'proj-6',
    name: 'Verger de Papayers "Red Lady" & Export à Koulikoro',
    category: 'Agriculture',
    location: 'Ceinture Irriguée de Koulikoro',
    region: 'Région de Koulikoro, Mali',
    totalCost: 12500000,
    sharePrice: 25000,
    totalShares: 500,
    fundedShares: 310,
    expectedRoi: 27.5,
    durationMonths: 8,
    riskLevel: 'Croissance',
    status: 'Financement Ouvert',
    description: 'Plantation de papayers haute densité avec irrigation goutte-à-goutte produisant des fruits sucrés de calibre export pour les supermarchés de Bamako.',
    image: '/src/assets/images/sikasso_mango_plant_1793751941497.jpg',
    gpsCoords: { lat: 12.8628, lng: -7.5598 },
    manager: { name: 'Seydou Keita', role: 'Directeur Horticulture', phone: '+223 74 11 22 33', email: 's.keita@seneprime.ml' },
    investorCount: 88,
    guaranteeType: 'Hypothèque Partielle de Terrain & Contrat Supermarché Bamako',
    eligibleEntity: 'Horticulture Koulikoro SARL',
    milestones: [
      { title: 'Installation goutte-à-goutte et repiquage', month: 'Mois 1-2', completed: true, progressPhoto: '/src/assets/images/sikasso_mango_plant_1793751941497.jpg' },
      { title: 'Croissance végétative et gestion florale', month: 'Mois 3-5', completed: false },
      { title: 'Premières récoltes et commercialisation', month: 'Mois 6-8', completed: false }
    ]
  }
];

const INITIAL_SECONDARY_LISTINGS: SecondaryListing[] = [
  { id: 'sec-1', projectName: 'Ferme Avicole Moderne & Poulets de Chair de Kati', shares: 2, pricePerShare: 20000, sellerName: 'Ibrahim Touré (Paris, France)', region: 'France (Diaspora)' },
  { id: 'sec-2', projectName: 'Hub de Transformation de Mangues de Sikasso', shares: 4, pricePerShare: 26000, sellerName: 'Aminata Diallo (Washington, USA)', region: 'USA (Diaspora)' }
];

const INITIAL_SHOP_ITEMS: ShopItem[] = [
  { id: 'shop-1', name: 'Jus de Mangue Bio (Pack de 6)', projectName: 'Hub de Transformation de Mangues de Sikasso', price: 9000, unit: 'Pack 6L', image: '/src/assets/images/sikasso_mango_plant_1793751941497.jpg', available: true },
  { id: 'shop-2', name: 'Riz Local Parfumé de l’Office du Niger', projectName: 'Aménagement & Culture Rizicole de l’Office du Niger', price: 22500, unit: 'Sac de 25kg', image: '/src/assets/images/office_du_niger_rice_1793751941001.jpg', available: true },
  { id: 'shop-3', name: 'Beurre de Karité Pur Artisanal', projectName: 'Atelier de Karité de Koutiala', price: 6500, unit: 'Pot de 1kg', image: '/src/assets/images/koutiala_shea_butter_1793751941984.jpg', available: true }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'concept' | 'discover' | 'portfolio' | 'map' | 'chat' | 'compliance' | 'admin' | 'diaspora' | 'secondary' | 'takaful' | 'shop' | 'profile' | 'tontine'>('concept');
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  const activeTabRef = useRef<HTMLButtonElement>(null);
  const navScrollRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (activeTabRef.current && navScrollRef.current) {
      activeTabRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }, [activeTab]);

  useEffect(() => {
    const handleQuota = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  // User Authentication & Profile Verification State
  const [userRole, setUserRole] = useState<'Investisseur' | 'Promoteur'>('Investisseur');
  const [userName, setUserName] = useState('Mamadou Coulibaly');
  const [userEmail, setUserEmail] = useState('mamadou.c@invest.ml');
  const [userPhone, setUserPhone] = useState('+33 6 12 34 56 78');
  const [userEntity, setUserEntity] = useState('Particulier / Diaspora Paris');
  const [userDocId, setUserDocId] = useState('CNI-ML-8941028');
  const [userDocRccm, setUserDocRccm] = useState('MA-BKO-2024-A-412');
  const [userApprovalStatus, setUserApprovalStatus] = useState<'Vérifié & Approuvé' | 'En attente de vérification'>('Vérifié & Approuvé');
  const [emergencyName, setEmergencyName] = useState('Fatoumata Coulibaly');
  const [emergencyRelation, setEmergencyRelation] = useState('Épouse / Conjointe');
  const [emergencyPhone, setEmergencyPhone] = useState('+223 66 55 44 33');
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  // Diaspora Phone Verification States (WhatsApp / SMS OTP)
  const [userPhoneVerified, setUserPhoneVerified] = useState<boolean>(true);
  const [userPhoneCountry, setUserPhoneCountry] = useState<string>('France (+33)');
  const [userPhoneVerifiedMethod, setUserPhoneVerifiedMethod] = useState<string>('WhatsApp Business OTP');
  const [userPhoneVerifiedAt, setUserPhoneVerifiedAt] = useState<string>('06/11/2026');
  
  // Phone Verification Modal State
  const [phoneOtpModalOpen, setPhoneOtpModalOpen] = useState(false);
  const [phoneVerifyCountryCode, setPhoneVerifyCountryCode] = useState('+33');
  const [phoneVerifyNumberInput, setPhoneVerifyNumberInput] = useState('6 12 34 56 78');
  const [phoneVerifyChannel, setPhoneVerifyChannel] = useState<'whatsapp' | 'sms'>('whatsapp');
  const [phoneVerifyStep, setPhoneVerifyStep] = useState<'input' | 'otp_sent'>('input');
  const [phoneGeneratedOtp, setPhoneGeneratedOtp] = useState('584-291');
  const [phoneOtpInput, setPhoneOtpInput] = useState('');
  const [phoneOtpError, setPhoneOtpError] = useState('');
  const [phoneOtpSuccess, setPhoneOtpSuccess] = useState('');

  // List of platform users for Super Admin review with Diaspora Phone Status
  const [platformUsers, setPlatformUsers] = useState<Array<{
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
  }>>([
    { id: 'usr-1', name: 'Mamadou Coulibaly', role: 'Investisseur', email: 'mamadou.c@invest.ml', entity: 'Diaspora Paris (France)', docNumber: 'CNI-ML-8941028', phone: '+33 6 12 34 56 78', phoneVerified: true, phoneCountry: 'France (+33)', phoneMethod: 'WhatsApp OTP', status: 'Vérifié & Approuvé', date: '2026-02-10' },
    { id: 'usr-2', name: 'Aminata Diallo', role: 'Investisseur', email: 'a.diallo@invest.us', entity: 'Diaspora New York (USA)', docNumber: 'PASS-US-99120', phone: '+1 202 555 0192', phoneVerified: true, phoneCountry: 'USA (+1)', phoneMethod: 'WhatsApp OTP', status: 'Vérifié & Approuvé', date: '2026-02-18' },
    { id: 'usr-3', name: 'Ibrahim Touré', role: 'Investisseur', email: 'i.toure@invest.es', entity: 'Diaspora Barcelone (Espagne)', docNumber: 'NIE-ES-78411', phone: '+34 612 345 678', phoneVerified: true, phoneCountry: 'Espagne (+34)', phoneMethod: 'WhatsApp OTP', status: 'Vérifié & Approuvé', date: '2026-02-25' },
    { id: 'usr-4', name: 'Ousmane Diallo', role: 'Promoteur', email: 'o.diallo@seneprime.ml', entity: 'Sikasso Agro-Export SARL', docNumber: 'RCCM-SK-2024-B', phone: '+223 76 54 32 10', phoneVerified: true, phoneCountry: 'Mali (+223)', phoneMethod: 'SMS National', status: 'Vérifié & Approuvé', date: '2026-01-15' },
    { id: 'usr-5', name: 'Drissa Traoré', role: 'Promoteur', email: 'd.traore@agri.ml', entity: 'Coopérative Maraîchère Kati', docNumber: 'RCCM-KK-2026-C', phone: '+223 66 89 54 21', phoneVerified: false, phoneCountry: 'Mali (+223)', phoneMethod: 'En attente', status: 'En attente de vérification', date: '2026-03-02' }
  ]);

  // Tontine Halal State
  interface TontineParticipant {
    id: string;
    name: string;
    phone: string;
    docId: string; // CNI / NINA / Passeport
    emergencyContact: {
      name: string;
      relation: string; // 'Épouse / Conjoint(e)' | 'Père' | 'Mère' | 'Frère / Sœur' | 'Parent / Garant légal';
      phone: string;
    };
    isVerified: boolean;
    cautionPaid: boolean;
    roleTurn: number;
  }

  interface TontineCircle {
    id: string;
    name: string;
    region: string;
    monthlyContribution: number; // en XOF
    totalMembers: number;
    currentTurn: number;
    targetIntrants: string;
    status: 'Actif (En Cours)' | 'Recrutement Ouvert';
    nextBeneficiary: string;
    creatorName: string;
    participants: TontineParticipant[];
  }

  const [tontineCircles, setTontineCircles] = useState<TontineCircle[]>([
    { 
      id: 'ton-1', 
      name: 'Cercle Maraîchage Sikasso', 
      region: 'Sikasso', 
      monthlyContribution: 25000, 
      totalMembers: 10, 
      currentTurn: 3, 
      targetIntrants: 'Engrais Bio & Semences Tomates', 
      status: 'Actif (En Cours)', 
      nextBeneficiary: 'Aminata Koné',
      creatorName: 'Aminata Koné',
      participants: [
        { id: 'p-1', name: 'Aminata Koné', phone: '+223 76 44 22 11', docId: 'CNI-ML-784192', emergencyContact: { name: 'Souleymane Koné', relation: 'Épouse / Conjoint(e)', phone: '+223 65 11 22 33' }, isVerified: true, cautionPaid: true, roleTurn: 1 },
        { id: 'p-2', name: 'Drissa Traoré', phone: '+223 66 89 54 21', docId: 'CNI-ML-651902', emergencyContact: { name: 'Mariam Traoré', relation: 'Mère', phone: '+223 70 22 44 66' }, isVerified: true, cautionPaid: true, roleTurn: 2 },
        { id: 'p-3', name: 'Mamadou Coulibaly', phone: '+223 76 12 34 56', docId: 'CNI-ML-8941028', emergencyContact: { name: 'Fatoumata Coulibaly', relation: 'Épouse / Conjoint(e)', phone: '+223 66 55 44 33' }, isVerified: true, cautionPaid: true, roleTurn: 3 },
        { id: 'p-4', name: 'Fatoumata Diarra', phone: '+223 78 90 12 34', docId: 'CNI-ML-338192', emergencyContact: { name: 'Bakary Diarra', relation: 'Frère / Sœur', phone: '+223 65 43 21 09' }, isVerified: true, cautionPaid: true, roleTurn: 4 },
        { id: 'p-5', name: 'Ousmane Diallo', phone: '+223 71 33 55 77', docId: 'CNI-ML-992144', emergencyContact: { name: 'Boubacar Diallo', relation: 'Père', phone: '+223 66 11 44 88' }, isVerified: true, cautionPaid: true, roleTurn: 5 },
        { id: 'p-6', name: 'Seydou Keita', phone: '+223 79 55 44 33', docId: 'CNI-ML-441829', emergencyContact: { name: 'Awa Keita', relation: 'Épouse / Conjoint(e)', phone: '+223 66 77 88 99' }, isVerified: true, cautionPaid: true, roleTurn: 6 }
      ]
    },
    { 
      id: 'ton-2', 
      name: 'Cercle Riziculteurs Niono', 
      region: 'Office du Niger (Ségou)', 
      monthlyContribution: 50000, 
      totalMembers: 12, 
      currentTurn: 1, 
      targetIntrants: 'Intrants Riz Irrigué & Carburant Motopompe', 
      status: 'Recrutement Ouvert', 
      nextBeneficiary: 'Ibrahim Traoré',
      creatorName: 'Ibrahim Traoré',
      participants: [
        { id: 'p-11', name: 'Ibrahim Traoré', phone: '+223 66 89 54 21', docId: 'CNI-ML-651902', emergencyContact: { name: 'Mariam Traoré', relation: 'Mère', phone: '+223 70 22 44 66' }, isVerified: true, cautionPaid: true, roleTurn: 1 },
        { id: 'p-12', name: 'Bakary Sanogo', phone: '+223 75 12 33 44', docId: 'CNI-ML-112349', emergencyContact: { name: 'Kadiatou Sanogo', relation: 'Épouse / Conjoint(e)', phone: '+223 66 22 11 00' }, isVerified: true, cautionPaid: true, roleTurn: 2 },
        { id: 'p-13', name: 'Lassana Coulibaly', phone: '+223 74 99 88 77', docId: 'CNI-ML-552140', emergencyContact: { name: 'Modibo Coulibaly', relation: 'Père', phone: '+223 65 33 22 11' }, isVerified: true, cautionPaid: true, roleTurn: 3 }
      ]
    },
    { 
      id: 'ton-3', 
      name: 'Cercle Diaspora Paris - Koulikoro', 
      region: 'Koulikoro', 
      monthlyContribution: 75000, 
      totalMembers: 8, 
      currentTurn: 2, 
      targetIntrants: 'Kits Solaires d’Irrigation Goutte-à-Goutte', 
      status: 'Actif (En Cours)', 
      nextBeneficiary: 'Seydou Keita',
      creatorName: 'Seydou Keita',
      participants: [
        { id: 'p-21', name: 'Seydou Keita', phone: '+223 79 55 44 33', docId: 'CNI-ML-441829', emergencyContact: { name: 'Awa Keita', relation: 'Épouse / Conjoint(e)', phone: '+223 66 77 88 99' }, isVerified: true, cautionPaid: true, roleTurn: 1 },
        { id: 'p-22', name: 'Mamadou Coulibaly', phone: '+223 76 12 34 56', docId: 'CNI-ML-8941028', emergencyContact: { name: 'Fatoumata Coulibaly', relation: 'Épouse / Conjoint(e)', phone: '+223 66 55 44 33' }, isVerified: true, cautionPaid: true, roleTurn: 2 },
        { id: 'p-23', name: 'Alou Tangara', phone: '+223 72 34 56 78', docId: 'CNI-ML-982143', emergencyContact: { name: 'Fatoumata Tangara', relation: 'Mère', phone: '+223 66 44 55 66' }, isVerified: true, cautionPaid: true, roleTurn: 3 }
      ]
    }
  ]);

  const [newTontineName, setNewTontineName] = useState('');
  const [newTontineRegion, setNewTontineRegion] = useState('Région de Bamako');
  const [newTontineContribution, setNewTontineContribution] = useState(30000);
  const [newTontineMembers, setNewTontineMembers] = useState(5);
  const [newTontineIntrants, setNewTontineIntrants] = useState('Semences Certifiées & Engrais');
  const [tontineSuccessMsg, setTontineSuccessMsg] = useState('');
  const [tontineFormError, setTontineFormError] = useState('');
  const [selectedTontineForParticipants, setSelectedTontineForParticipants] = useState<TontineCircle | null>(null);

  // Participants to include when creating a new tontine circle
  const [creatorTontineParticipants, setCreatorTontineParticipants] = useState<TontineParticipant[]>([
    {
      id: 'init-1',
      name: 'Aminata Koné',
      phone: '+223 76 44 22 11',
      docId: 'CNI-ML-784192',
      emergencyContact: {
        name: 'Souleymane Koné',
        relation: 'Épouse / Conjoint(e)',
        phone: '+223 65 11 22 33'
      },
      isVerified: true,
      cautionPaid: true,
      roleTurn: 2
    },
    {
      id: 'init-2',
      name: 'Drissa Traoré',
      phone: '+223 66 89 54 21',
      docId: 'CNI-ML-651902',
      emergencyContact: {
        name: 'Mariam Traoré',
        relation: 'Mère',
        phone: '+223 70 22 44 66'
      },
      isVerified: true,
      cautionPaid: true,
      roleTurn: 3
    }
  ]);

  // Fields for adding a new participant to the circle
  const [candName, setCandName] = useState('');
  const [candPhone, setCandPhone] = useState('');
  const [candDocId, setCandDocId] = useState('');
  const [candEmergencyName, setCandEmergencyName] = useState('');
  const [candEmergencyRelation, setCandEmergencyRelation] = useState('Épouse / Conjoint(e)');
  const [candEmergencyPhone, setCandEmergencyPhone] = useState('');
  const [showAddParticipantForm, setShowAddParticipantForm] = useState(false);

  // Helper checking if user profile is 100% verified and eligible to create/join tontines
  const isUserEligibleForTontine = Boolean(
    userName?.trim().length > 1 &&
    userPhone?.trim().length > 6 &&
    userPhoneVerified &&
    userDocId?.trim().length > 3 &&
    emergencyName?.trim().length > 1 &&
    emergencyRelation?.trim().length > 1 &&
    emergencyPhone?.trim().length > 6 &&
    userApprovalStatus === 'Vérifié & Approuvé'
  );

  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Modals
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [investModalOpen, setInvestModalOpen] = useState(false);

  const [sharesToBuy, setSharesToBuy] = useState(1);
  const [investorName, setInvestorName] = useState('Mamadou Coulibaly');
  const [investorEmail, setInvestorEmail] = useState('mamadou.c@invest.ml');
  const [paymentMethod, setPaymentMethod] = useState<'orange' | 'moov' | 'bank'>('orange');
  const [contractSigned, setContractSigned] = useState(false);
  const [investmentSuccess, setInvestmentSuccess] = useState(false);

  // Portefeuille utilisateur
  const [myInvestments, setMyInvestments] = useState<Array<{
    id: string;
    projectId: string;
    projectName: string;
    shares: number;
    investedAmount: number;
    expectedReturn: number;
    date: string;
    status: string;
  }>>([
    {
      id: 'inv-101',
      projectId: 'proj-3',
      projectName: 'Ferme Avicole Moderne & Poulets de Chair de Kati',
      shares: 5,
      investedAmount: 100000,
      expectedReturn: 120000,
      date: '2026-02-15',
      status: 'Actif (En Cours)'
    },
    {
      id: 'inv-102',
      projectId: 'proj-5',
      projectName: 'Atelier de Karité & Presse Industrielle de Koutiala',
      shares: 3,
      investedAmount: 90000,
      expectedReturn: 111600,
      date: '2026-01-10',
      status: 'Actif (Récolte)'
    }
  ]);

  // Diaspora Currency State
  const [currency, setCurrency] = useState<'XOF' | 'EUR' | 'USD'>('XOF');
  const currencyRates = { XOF: 1, EUR: 0.00152, USD: 0.00165 };
  const currencySymbols = { XOF: 'XOF', EUR: '€', USD: '$' };

  // Secondary Market Listings
  const [secondaryListings, setSecondaryListings] = useState<SecondaryListing[]>(INITIAL_SECONDARY_LISTINGS);

  // Takaful Pool State (Islamic Solidarity Insurance)
  const [takafulFundTotal, setTakafulFundTotal] = useState(4250000);
  const [takafulDonationAmount, setTakafulDonationAmount] = useState(5000);
  const [takafulSuccessMsg, setTakafulSuccessMsg] = useState('');
  const [takafulRoleTab, setTakafulRoleTab] = useState<'investor' | 'farmer' | 'tontine'>('investor');
  const [takafulSimCapital, setTakafulSimCapital] = useState<number>(250000);
  const [takafulFaqOpen, setTakafulFaqOpen] = useState<number | null>(null);

  // Shop state
  const [shopItems, setShopItems] = useState<ShopItem[]>(INITIAL_SHOP_ITEMS);
  const [shopSuccessMsg, setShopSuccessMsg] = useState('');

  // Admin Form State for New Project Listing
  const [newProjName, setNewProjName] = useState('');
  const [newProjCategory, setNewProjCategory] = useState<'Agriculture' | 'Aviculture' | 'Pisciculture' | 'Transformation'>('Agriculture');
  const [newProjEntity, setNewProjEntity] = useState('');
  const [newProjLocation, setNewProjLocation] = useState('');
  const [newProjRegion, setNewProjRegion] = useState('Région de Bamako, Mali');
  const [newProjCost, setNewProjCost] = useState(10000000);
  const [newProjSharePrice, setNewProjSharePrice] = useState(25000);
  const [newProjRoi, setNewProjRoi] = useState(22.0);
  const [newProjDuration, setNewProjDuration] = useState(6);
  const [newProjGuarantee, setNewProjGuarantee] = useState('Nantissement de Matériel & Caution Solidaire');
  const [newProjManagerName, setNewProjManagerName] = useState('');
  const [newProjManagerPhone, setNewProjManagerPhone] = useState('');
  const [newProjDescription, setNewProjDescription] = useState('');
  const [newProjImage, setNewProjImage] = useState('/src/assets/images/sikasso_mango_plant_1793751941497.jpg');
  const [adminSuccessMsg, setAdminSuccessMsg] = useState('');

  // Super Admin Portal States
  const [adminSubTab, setAdminSubTab] = useState<'overview' | 'projects' | 'compliance' | 'new' | 'users'>('overview');
  const [submittedApplications, setSubmittedApplications] = useState<Array<{
    id: string;
    name: string;
    entity: string;
    region: string;
    cost: number;
    guarantee: string;
    status: 'En attente d’audit' | 'Conforme & Validé' | 'Rejeté';
    date: string;
  }>>([
    { id: 'app-1', name: 'Unité de Slicing de Mangues Bio de Bougouni', entity: 'Bougouni Agro GIE', region: 'Région de Sikasso', cost: 14000000, guarantee: 'Nantissement de Machinerie Industrielle', status: 'En attente d’audit', date: '2026-03-01' },
    { id: 'app-2', name: 'Ferme Piscicole Intensive de Sélingué', entity: 'Sélingué Fish SA', region: 'Région de Koulikoro', cost: 11000000, guarantee: 'Hypothèque Bassins & Cheptel Assuré', status: 'En attente d’audit', date: '2026-03-03' }
  ]);

  // Milestone photo upload state
  const [milestonePhotoInput, setMilestonePhotoInput] = useState<{ [milestoneIdx: number]: string }>({});
  const [photoUploadSuccess, setPhotoUploadSuccess] = useState<string>('');

  // Analyse d'IA (Faisabilité)
  const [feasibilityData, setFeasibilityData] = useState<any>(null);
  const [loadingFeasibility, setLoadingFeasibility] = useState(false);

  // Chat État
  const [chatProject, setChatProject] = useState<Project>(INITIAL_PROJECTS[0]);
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'model'; text: string }>>([
    { role: 'model', text: 'Bonjour! Je suis l’assistant du chef de projet. Posez vos questions sur les garanties, les rendements ou le calendrier des visites.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Simulateur de dividendes
  const [simProjectCost, setSimProjectCost] = useState(15000000);
  const [simGrossRevenue, setSimGrossRevenue] = useState(19500000);
  const platformFee = simGrossRevenue * 0.10;
  const netPool = simGrossRevenue - platformFee;
  const netRoiPercent = ((netPool - simProjectCost) / simProjectCost) * 100;

  // Filtrage
  const filteredProjects = projects.filter(p => {
    const matchesCat = selectedCategory === 'Tous' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.region.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleFetchFeasibility = async (proj: Project) => {
    setLoadingFeasibility(true);
    setFeasibilityData(null);
    try {
      const res = await fetch('/api/gemini/feasibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName: proj.name,
          category: proj.category,
          location: proj.location,
          cost: proj.totalCost,
          expectedRoi: proj.expectedRoi
        })
      });
      const data = await res.json();
      setFeasibilityData(data);
    } catch (err) {
      console.error(err);
      setFeasibilityData({
        marketDemand: 'Forte demande locale et corridors d’exportation régionaux en Afrique de l’Ouest.',
        climaticRisk: 'Pluviométrie saisonnière favorable complétée par une irrigation maîtrisée.',
        operationalTimeline: [
          { title: 'Mise en place & Approvisionnement', month: 'Mois 1' },
          { title: 'Production & Suivi agronomique', month: 'Mois 2-4' },
          { title: 'Récolte & Commercialisation', month: 'Mois 5-6' }
        ],
        financialViabilityScore: 95,
        expertRecommendation: 'Excellents fondamentaux économiques avec garanties matérielles et contrats d’achat garantis.'
      });
    } finally {
      setLoadingFeasibility(false);
    }
  };

  const handleCreateNewProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName || !newProjEntity || !newProjManagerName) return;

    const totalShares = Math.round(newProjCost / newProjSharePrice);
    const newProject: Project = {
      id: 'proj-' + Date.now(),
      name: newProjName,
      category: newProjCategory,
      location: newProjLocation || 'Zone Agricole Principale',
      region: newProjRegion,
      totalCost: newProjCost,
      sharePrice: newProjSharePrice,
      totalShares,
      fundedShares: 0,
      expectedRoi: newProjRoi,
      durationMonths: newProjDuration,
      riskLevel: 'Modéré',
      status: 'Financement Ouvert',
      description: newProjDescription || 'Projet agricole certifié et audité, porté par une entité éligible vérifiée au Mali.',
      image: newProjImage || '/src/assets/images/sikasso_mango_plant_1793751941497.jpg',
      gpsCoords: { lat: 12.6392, lng: -8.0029 },
      manager: { 
        name: newProjManagerName, 
        role: 'Directeur de Projet', 
        phone: newProjManagerPhone || '+223 70 00 00 00', 
        email: 'contact@porteur-projet.ml' 
      },
      milestones: [
        { title: 'Validation des garanties et déblocage séquestre', month: 'Mois 1', completed: true, progressPhoto: newProjImage },
        { title: 'Démarrage de la production et intrants', month: 'Mois 2', completed: false },
        { title: 'Suivi agronomique et récolte', month: `Mois ${newProjDuration - 1}`, completed: false },
        { title: 'Vente et versement des dividendes', month: `Mois ${newProjDuration}`, completed: false }
      ],
      investorCount: 0,
      guaranteeType: newProjGuarantee,
      eligibleEntity: newProjEntity
    };

    setProjects([newProject, ...projects]);
    setAdminSuccessMsg(`Le projet "${newProjName}" a été publié avec succès !`);
    
    setNewProjName('');
    setNewProjEntity('');
    setNewProjLocation('');
    setNewProjDescription('');
    setNewProjManagerName('');
    setNewProjManagerPhone('');

    setTimeout(() => {
      setAdminSuccessMsg('');
      setActiveTab('discover');
    }, 2000);
  };

  const handleUploadMilestonePhoto = (projId: string, milestoneIdx: number) => {
    const photoUrl = milestonePhotoInput[milestoneIdx] || '/src/assets/images/sikasso_mango_plant_1793751941497.jpg';
    setProjects(projects.map(p => {
      if (p.id === projId) {
        const updatedMilestones = [...p.milestones];
        updatedMilestones[milestoneIdx] = {
          ...updatedMilestones[milestoneIdx],
          progressPhoto: photoUrl,
          completed: true
        };
        return { ...p, milestones: updatedMilestones };
      }
      return p;
    }));

    if (activeProject && activeProject.id === projId) {
      const updatedMilestones = [...activeProject.milestones];
      updatedMilestones[milestoneIdx] = {
        ...updatedMilestones[milestoneIdx],
        progressPhoto: photoUrl,
        completed: true
      };
      setActiveProject({ ...activeProject, milestones: updatedMilestones });
    }

    setPhotoUploadSuccess(`Photo de progression ajoutée avec succès pour le jalon #${milestoneIdx + 1} !`);
    setTimeout(() => setPhotoUploadSuccess(''), 3000);
  };

  const handleSendChatMessage = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userText = chatInput;
    setChatInput('');
    const newHistory = [...chatMessages, { role: 'user' as const, text: userText }];
    setChatMessages(newHistory);
    setChatLoading(true);

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          projectContext: { name: chatProject.name, location: chatProject.location, category: chatProject.category },
          history: newHistory.slice(-6)
        })
      });
      const data = await res.json();
      setChatMessages([...newHistory, { role: 'model', text: data.reply }]);
    } catch (err) {
      setChatMessages([...newHistory, { role: 'model', text: 'Je suis actuellement sur le terrain pour inspecter les cultures. Je vous réponds dans les plus brefs délais.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleConfirmInvestment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !contractSigned) return;

    const investedAmount = sharesToBuy * activeProject.sharePrice;
    const expectedReturn = investedAmount * (1 + activeProject.expectedRoi / 100);

    setProjects(projects.map(p => {
      if (p.id === activeProject.id) {
        return { ...p, fundedShares: Math.min(p.totalShares, p.fundedShares + sharesToBuy), investorCount: p.investorCount + 1 };
      }
      return p;
    }));

    setMyInvestments([
      {
        id: 'inv-' + Date.now(),
        projectId: activeProject.id,
        projectName: activeProject.name,
        shares: sharesToBuy,
        investedAmount,
        expectedReturn,
        date: new Date().toISOString().split('T')[0],
        status: 'Actif (Financement Sécurisé)'
      },
      ...myInvestments
    ]);

    setInvestmentSuccess(true);
    setTimeout(() => {
      setInvestModalOpen(false);
      setInvestmentSuccess(false);
      setContractSigned(false);
      setSharesToBuy(1);
    }, 2500);
  };

  const formatCurrency = (amountInXof: number) => {
    const converted = amountInXof * currencyRates[currency];
    if (currency === 'XOF') return `${amountInXof.toLocaleString()} XOF`;
    return `${converted.toFixed(2)} ${currencySymbols[currency]}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-emerald-500 selection:text-white overflow-x-hidden w-full max-w-full">
      {/* Google Maps Quota Defense Banner */}
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm flex items-center justify-center gap-2">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Psychological Trust Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 text-emerald-100 px-3 py-2 text-[11px] sm:text-xs font-medium text-center flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-4 border-b border-emerald-800/40 shadow-xs">
        <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Fonds sécurisés sous <strong className="text-white">séquestre notarié (UEMOA)</strong></span>
        <span className="hidden sm:inline text-emerald-600">·</span>
        <span className="flex items-center gap-1.5"><HandCoins className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Takaful & Tontine Agricole <strong className="text-emerald-300">100% Halal</strong></span>
      </div>

      {/* Barre de Navigation Supérieure (2 Rangées pour visibilité optimale sur Téléphone & Desktop) */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        {/* Rangée 1 : Logo & Actions Rapides */}
        <div className="px-2 sm:px-6 py-1.5 sm:py-2.5 flex items-center justify-between gap-1 sm:gap-3 w-full">
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink min-w-0 cursor-pointer" onClick={() => setActiveTab('concept')}>
            <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-xs border border-emerald-100 shrink-0 bg-white flex items-center justify-center p-0.5">
              <img 
                src="/logo.jfif" 
                alt="SenePrime ML Logo" 
                className="w-full h-full object-cover rounded-lg" 
              />
            </div>
            <div className="min-w-0">
              <span className="text-xs sm:text-lg font-black tracking-tight text-slate-900 block leading-tight truncate">
                SenePrime <span className="text-emerald-700">ML</span>
              </span>
              <span className="hidden sm:block text-[9px] sm:text-[10px] text-emerald-700 font-semibold tracking-wide uppercase">Agro-Investissement</span>
            </div>
          </div>

          {/* Actions Droite : Tous les boutons visibles sans défilement sur téléphone */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {activeTab !== 'concept' && (
              <button 
                onClick={() => setActiveTab('concept')}
                className="p-1.5 sm:px-2.5 sm:py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] sm:text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1 shrink-0"
                title="Retour au Concept"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> <span className="hidden md:inline">Retour</span>
              </button>
            )}

            <div className="hidden lg:flex bg-slate-100 p-1 rounded-lg text-xs font-mono font-semibold">
              {(['XOF', 'EUR', 'USD'] as const).map(c => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={`px-2 py-1 rounded-md transition-colors ${currency === c ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  {c}
                </button>
              ))}
            </div>

            <button 
              onClick={() => setActiveTab('profile')}
              className={`p-1.5 sm:px-3 sm:py-2 text-[10px] sm:text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-1 ${activeTab === 'profile' ? 'bg-emerald-700 text-white ring-2 ring-emerald-500' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'}`}
              title="Mon Profil"
            >
              <UserCheck className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
              <span className="hidden md:inline">👤 Mon </span><span className="hidden sm:inline">Profil</span>
            </button>

            <button 
              onClick={() => setActiveTab('admin')}
              className={`p-1.5 sm:px-3 sm:py-2 text-[10px] sm:text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-1 ${activeTab === 'admin' ? 'bg-slate-900 text-white ring-2 ring-emerald-500' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
              title="Administration"
            >
              <Settings className="w-3.5 h-3.5 shrink-0" /> <span className="hidden sm:inline">Admin</span>
            </button>

            <PWAInstallButton compact />

            <button 
              onClick={() => setActiveTab('discover')}
              className="px-2 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors shadow-xs whitespace-nowrap shrink-0 flex items-center gap-1"
              title="Investir dans les Projets"
            >
              <TrendingUp className="w-3.5 h-3.5 shrink-0" /> <span>Investir</span>
            </button>
          </div>
        </div>

        {/* Rangée 2 : Barre d'onglets complète 100% largeur (totalement visible et défilable sur téléphone) */}
        <div className="w-full bg-slate-50/95 border-t border-slate-200/80 px-2 sm:px-6 py-1.5 shadow-xs overflow-hidden">
          <nav 
            ref={navScrollRef}
            className="flex items-center gap-1.5 sm:gap-2 p-1 bg-white rounded-2xl border border-slate-200/90 overflow-x-auto min-w-0 w-full scrollbar-none shadow-inner scroll-smooth"
          >
            <button 
              ref={activeTab === 'concept' ? activeTabRef : undefined}
              onClick={() => setActiveTab('concept')} 
              className={`hidden lg:flex px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 items-center gap-1.5 transition-all duration-150 ${
                activeTab === 'concept' 
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <span>✨</span> <span>Concept</span>
            </button>
            <button 
              ref={activeTab === 'discover' ? activeTabRef : undefined}
              onClick={() => setActiveTab('discover')} 
              className={`hidden lg:flex px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 items-center gap-1.5 transition-all duration-150 ${
                activeTab === 'discover' 
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <span>🌱</span> <span>Projets</span>
            </button>
            <button 
              ref={activeTab === 'diaspora' ? activeTabRef : undefined}
              onClick={() => setActiveTab('diaspora')} 
              className={`px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all duration-150 ${
                activeTab === 'diaspora' 
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <span>🌍</span> <span>Diaspora</span>
            </button>
            <button 
              ref={activeTab === 'secondary' ? activeTabRef : undefined}
              onClick={() => setActiveTab('secondary')} 
              className={`px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all duration-150 ${
                activeTab === 'secondary' 
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <span>🔄</span> <span>Marché Secondaire</span>
            </button>
            <button 
              ref={activeTab === 'takaful' ? activeTabRef : undefined}
              onClick={() => setActiveTab('takaful')} 
              className={`px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all duration-150 ${
                activeTab === 'takaful' 
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <span>☪️</span> <span>Takaful (Islamique)</span>
            </button>
            <button 
              ref={activeTab === 'tontine' ? activeTabRef : undefined}
              onClick={() => setActiveTab('tontine')} 
              className={`hidden lg:flex px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 items-center gap-1.5 transition-all duration-150 ${
                activeTab === 'tontine' 
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <span>🤝</span> <span>Tontine Halal</span>
            </button>
            <button 
              ref={activeTab === 'shop' ? activeTabRef : undefined}
              onClick={() => setActiveTab('shop')} 
              className={`px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all duration-150 ${
                activeTab === 'shop' 
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <span>🛒</span> <span>Pré-commandes Bio</span>
            </button>
            <button 
              ref={activeTab === 'portfolio' ? activeTabRef : undefined}
              onClick={() => setActiveTab('portfolio')} 
              className={`hidden lg:flex px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 items-center gap-1.5 transition-all duration-150 ${
                activeTab === 'portfolio' 
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <span>💼</span> <span>Portefeuille</span>
            </button>
            <button 
              ref={activeTab === 'map' ? activeTabRef : undefined}
              onClick={() => setActiveTab('map')} 
              className={`hidden lg:flex px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 items-center gap-1.5 transition-all duration-150 ${
                activeTab === 'map' 
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <span>📍</span> <span>GPS Terrains</span>
            </button>
            <button 
              ref={activeTab === 'chat' ? activeTabRef : undefined}
              onClick={() => setActiveTab('chat')} 
              className={`px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all duration-150 ${
                activeTab === 'chat' 
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <span>💬</span> <span>Chat</span>
            </button>
            <button 
              ref={activeTab === 'admin' ? activeTabRef : undefined}
              onClick={() => setActiveTab('admin')} 
              className={`px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all duration-150 ${
                activeTab === 'admin' 
                  ? 'bg-slate-900 text-white font-bold ring-2 ring-emerald-500 shadow-xs' 
                  : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Settings className="w-3.5 h-3.5" /> <span>Admin</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Contenu Principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8">
        
        {/* ==================== ONGLET 1: CONCEPT ==================== */}
        {activeTab === 'concept' && (
          <div className="space-y-10 animate-fadeIn">
            {/* Grille principale : Accès aux Projets (gauche) & Mode Diaspora Plus Petit à Côté (droite) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* Colonne Gauche : Accès aux Projets (Large) */}
              <div className="lg:col-span-8 relative rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 text-white p-8 md:p-10 overflow-hidden shadow-xl border border-emerald-800/40 flex flex-col justify-between">
                <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>
                <div className="relative z-10 space-y-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-white p-1 border border-emerald-400/40 shadow-md shrink-0 overflow-hidden">
                      <img src="/logo.jfif" alt="SenePrime ML Logo" className="w-full h-full object-cover rounded-xl" />
                    </div>
                    <div className="inline-flex items-center gap-2 bg-emerald-800/80 border border-emerald-600/40 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-200 shadow-inner">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> SenePrime ML · Écosystème d'Agro-Investissement au Mali
                    </div>
                  </div>
                  <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
                    Investissez dans l'Agriculture & l'Agro-Industrie Malienne
                  </h1>
                  <p className="text-sm md:text-base text-emerald-100/90 font-normal leading-relaxed">
                    Financement participatif sécurisé sous séquestre notarié. Accédez aux campagnes agricoles à fort rendement (Sikasso, Office du Niger, Kati, Mopti) avec traçabilité par étapes et garanties réelles.
                  </p>
                  
                  {/* Tuiles d'Actions Principales (Style Tile Cards) */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 w-full">
                    
                    {/* Tuile 1 : Accéder aux Projets & Investir (Tuile Principale Or & Émeraude) */}
                    <button 
                      onClick={() => setActiveTab('discover')}
                      className="group relative p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 text-white font-bold shadow-lg shadow-emerald-950/40 hover:shadow-emerald-500/30 hover:-translate-y-1 active:translate-y-0 transition-all text-left flex flex-col justify-between border border-emerald-300/40 overflow-hidden cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-2.5 w-full">
                        <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
                          <TrendingUp className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full text-emerald-100">
                          Prioritaire
                        </span>
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm font-extrabold block text-white group-hover:text-amber-200 transition-colors">
                          Accéder aux Projets
                        </span>
                        <span className="text-[10px] sm:text-[11px] text-emerald-100/90 font-medium mt-0.5 block leading-tight">
                          +18% à +27% ROI · Notarié
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-1 text-[10px] sm:text-[11px] text-amber-300 font-bold group-hover:translate-x-1 transition-transform">
                        <span>Investir</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </button>

                    {/* Tuile 2 : Assurance Takaful (Islamique) */}
                    <button 
                      onClick={() => setActiveTab('takaful')}
                      className="group relative p-3.5 sm:p-4 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/20 hover:border-emerald-400/60 shadow-md hover:-translate-y-1 active:translate-y-0 transition-all text-left flex flex-col justify-between cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-2.5 w-full">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-bold text-emerald-300 bg-emerald-900/60 border border-emerald-700/60 px-2 py-0.5 rounded-full">
                          100% Halal
                        </span>
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm font-bold block text-white group-hover:text-emerald-300 transition-colors">
                          Assurance Takaful
                        </span>
                        <span className="text-[10px] sm:text-[11px] text-emerald-200/80 font-normal mt-0.5 block leading-tight">
                          Solidarité mutuelle
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-1 text-[10px] sm:text-[11px] text-emerald-300 font-semibold group-hover:translate-x-1 transition-transform">
                        <span>Fonds Tabarru'</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </button>

                    {/* Tuile 3 : Marché Secondaire (Revente) */}
                    <button 
                      onClick={() => setActiveTab('secondary')}
                      className="group relative p-3.5 sm:p-4 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/20 hover:border-amber-400/60 shadow-md hover:-translate-y-1 active:translate-y-0 transition-all text-left flex flex-col justify-between cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-2.5 w-full">
                        <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
                          <Repeat className="w-4 h-4 text-amber-400" />
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-bold text-amber-300 bg-amber-950/60 border border-amber-700/60 px-2 py-0.5 rounded-full">
                          Liquidité
                        </span>
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm font-bold block text-white group-hover:text-amber-300 transition-colors">
                          Marché Secondaire
                        </span>
                        <span className="text-[10px] sm:text-[11px] text-emerald-200/80 font-normal mt-0.5 block leading-tight">
                          Revente de parts
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-1 text-[10px] sm:text-[11px] text-amber-300 font-semibold group-hover:translate-x-1 transition-transform">
                        <span>Céder des parts</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </button>

                    {/* Tuile 4 : Tontine Halal (Épargne & Intrants) */}
                    <button 
                      onClick={() => setActiveTab('tontine')}
                      className="group relative p-3.5 sm:p-4 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/20 hover:border-emerald-400/60 shadow-md hover:-translate-y-1 active:translate-y-0 transition-all text-left flex flex-col justify-between cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-2.5 w-full">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                          <Users className="w-4 h-4 text-emerald-400" />
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-bold text-emerald-300 bg-emerald-900/60 border border-emerald-700/60 px-2 py-0.5 rounded-full">
                          Caution 1er Mois
                        </span>
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm font-bold block text-white group-hover:text-emerald-300 transition-colors">
                          Tontine Halal
                        </span>
                        <span className="text-[10px] sm:text-[11px] text-emerald-200/80 font-normal mt-0.5 block leading-tight">
                          Achat groupé d'intrants
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-1 text-[10px] sm:text-[11px] text-emerald-300 font-semibold group-hover:translate-x-1 transition-transform">
                        <span>Voir les cercles</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </button>

                  </div>
                </div>
              </div>

              {/* Colonne Droite : Mode Diaspora (Plus Petit & À Côté) */}
              <div className="lg:col-span-4 bg-white rounded-3xl border border-emerald-200 p-6 shadow-md flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-3 py-1 text-xs font-bold">
                      <Globe className="w-3.5 h-3.5 text-emerald-600" /> Mode Diaspora
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-slate-500">EUR / USD / XOF</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Investissez depuis l'Étranger</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Convertissez vos devises en temps réel, gérez vos parts à distance et suivez chaque jalon agricole au Mali via des alertes dédiées.
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-700">Sélectionnez votre devise :</div>
                  <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-mono font-semibold">
                    {(['XOF', 'EUR', 'USD'] as const).map(c => (
                      <button
                        key={c}
                        onClick={() => setCurrency(c)}
                        className={`py-1.5 rounded-lg transition-colors ${currency === c ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>

                  <button 
                    onClick={() => setActiveTab('diaspora')}
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <span>Explorer l'Espace Diaspora</span> <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1">
                <span className="text-3xl font-extrabold font-mono text-emerald-700">{projects.length}</span>
                <span className="block text-xs text-slate-500 font-medium">Projets Actifs</span>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1">
                <span className="text-3xl font-extrabold font-mono text-emerald-700">100%</span>
                <span className="block text-xs text-slate-500 font-medium">Conforme Charia (Takaful)</span>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1">
                <span className="text-3xl font-extrabold font-mono text-emerald-700">EUR/USD</span>
                <span className="block text-xs text-slate-500 font-medium">Support Diaspora</span>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center space-y-1">
                <span className="text-3xl font-extrabold font-mono text-emerald-700">0 Frais Cachés</span>
                <span className="block text-xs text-slate-500 font-medium">Séquestre Notarié</span>
              </div>
            </div>
          </div>
        )}

        {/* ==================== ONGLET 2: DÉCOUVRIR LES PROJETS ==================== */}
        {activeTab === 'discover' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Campagnes d’Investissement Actives au Mali</h2>
                <p className="text-sm text-slate-600">Montants affichés en <strong className="text-emerald-700">{currency}</strong> avec conversion automatique.</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                <input 
                  type="text" 
                  placeholder="Rechercher..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-3.5 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full md:w-60"
                />
                
                <div className="flex items-center gap-1 bg-slate-200/80 p-1 rounded-lg">
                  {['Tous', 'Agriculture', 'Aviculture', 'Pisciculture', 'Transformation'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${selectedCategory === cat ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map(project => {
                const fundingPercent = Math.round((project.fundedShares / project.totalShares) * 100);
                return (
                  <div key={project.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative">
                    <div>
                      <div className="relative h-48 overflow-hidden bg-slate-100">
                        <img 
                          src={project.image} 
                          alt={project.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md text-white px-2.5 py-1 rounded-md text-xs font-semibold">
                          {project.category}
                        </div>
                        <div className="absolute top-3 right-3 bg-emerald-600 text-white px-2.5 py-1 rounded-md text-xs font-bold font-mono shadow-sm">
                          +{project.expectedRoi}% ROI
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        <div>
                          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-emerald-600" /> {project.region}</span>
                            <span className="flex items-center gap-1 font-medium text-slate-700"><Users className="w-3.5 h-3.5 text-slate-400" /> {project.investorCount} investisseurs</span>
                          </div>
                          <h3 className="text-base font-bold text-slate-900 line-clamp-1">{project.name}</h3>
                          <p className="text-xs text-slate-500 font-medium">Porteur : {project.eligibleEntity}</p>
                        </div>

                        <div className="bg-emerald-50/80 border border-emerald-200/80 p-3 rounded-xl space-y-1">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-900">
                            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                            <span>Garantie Offerte :</span>
                          </div>
                          <p className="text-xs font-medium text-emerald-950 line-clamp-2 pl-5">
                            {project.guaranteeType}
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs font-medium">
                            <span className="text-slate-600">Financement ({fundingPercent}%)</span>
                            <span className="font-mono font-semibold text-slate-900">{formatCurrency(project.fundedShares * project.sharePrice)}</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-600 rounded-full transition-all duration-500" style={{ width: `${fundingPercent}%` }}></div>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center font-mono">
                          <div>
                            <span className="block text-[10px] font-sans text-slate-400 uppercase font-semibold">Part</span>
                            <span className="text-xs font-bold text-slate-900">{formatCurrency(project.sharePrice)}</span>
                          </div>
                          <div>
                            <span className="block text-[10px] font-sans text-slate-400 uppercase font-semibold">Durée</span>
                            <span className="text-xs font-sans font-semibold text-slate-900">{project.durationMonths} Mois</span>
                          </div>
                          <div>
                            <span className="block text-[10px] font-sans text-slate-400 uppercase font-semibold">Risque</span>
                            <span className={`text-xs font-sans font-semibold ${project.riskLevel === 'Faible' ? 'text-emerald-600' : 'text-amber-600'}`}>{project.riskLevel}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 pt-0 flex gap-2">
                      <button 
                        onClick={() => {
                          setActiveProject(project);
                          setDetailModalOpen(true);
                          handleFetchFeasibility(project);
                        }}
                        className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-colors text-center"
                      >
                        Détails & Photos
                      </button>
                      <button 
                        onClick={() => {
                          setActiveProject(project);
                          setInvestModalOpen(true);
                        }}
                        className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors text-center shadow-sm"
                      >
                        Investir
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== ONGLET: MODE DIASPORA ==================== */}
        {activeTab === 'diaspora' && (
          <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-3 py-1 text-xs font-semibold">
                  <Globe className="w-4 h-4 text-emerald-600" /> Espace Spécial Diaspora Malienne
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Investissez depuis l'Étranger en Toute Simplicité</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Que vous soyez à Paris, Washington ou Bruxelles, SenePrime ML facilite vos investissements au pays avec un convertisseur multidevises en temps réel, des alertes WhatsApp et la possibilité de nommer un mandataire familial au Mali.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center">€/$</div>
                  <h3 className="text-sm font-bold text-slate-900">Conversion Multidevises</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Affichez et calculez vos investissements en Euros (€) ou Dollars ($) avec conversion automatique en Franc CFA (XOF).
                  </p>
                </div>

                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center">📱</div>
                  <h3 className="text-sm font-bold text-slate-900">Alertes WhatsApp & SMS</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Recevez des notifications en direct sur votre numéro international pour chaque jalon validé ou dividende versé.
                  </p>
                </div>

                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center">🤝</div>
                  <h3 className="text-sm font-bold text-slate-900">Mandataire Familial</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Désignez un proche de confiance au Mali pour effectuer des visites de terrain en votre nom sur les parcelles GPS.
                  </p>
                </div>
              </div>

              {/* Guide Détaillé : Procédure de Vérification des Numéros de Téléphone Diaspora */}
              <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 text-white rounded-3xl p-6 md:p-8 space-y-6 shadow-lg border border-emerald-800/40">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800 text-emerald-300 text-xs font-bold">
                      <Smartphone className="w-3.5 h-3.5" /> Sécurité & Conformité Diaspora
                    </span>
                    <h3 className="text-xl md:text-2xl font-bold text-white">Comment Vérifier les Numéros de Téléphone de la Diaspora ?</h3>
                    <p className="text-xs text-emerald-200 max-w-2xl leading-relaxed">
                      Pour garantir la conformité juridique (actes OHADA & BCEAO) et prévenir toute fraude dans les tontines et les dividendes, les numéros internationaux font l'objet d'un protocole en 4 étapes :
                    </p>
                  </div>
                  <button 
                    onClick={() => {
                      setPhoneVerifyStep('input');
                      setPhoneOtpError('');
                      setPhoneOtpSuccess('');
                      setPhoneOtpModalOpen(true);
                    }}
                    className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5 shrink-0 self-start md:self-center"
                  >
                    <Smartphone className="w-4 h-4" />
                    Tester la Vérification OTP
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                  <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10 space-y-2">
                    <div className="w-7 h-7 bg-amber-400 text-slate-950 rounded-lg flex items-center justify-center font-bold text-xs">1</div>
                    <h4 className="text-xs font-bold text-white">Format E.164 & Indicatif</h4>
                    <p className="text-[11px] text-emerald-100/90 leading-relaxed">
                      Saisie avec indicatif pays (+33 France, +1 USA/Canada, +34 Espagne, +225 RCI, etc.) pour normaliser le routage télécom.
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10 space-y-2">
                    <div className="w-7 h-7 bg-amber-400 text-slate-950 rounded-lg flex items-center justify-center font-bold text-xs">2</div>
                    <h4 className="text-xs font-bold text-white">WhatsApp Business OTP</h4>
                    <p className="text-[11px] text-emerald-100/90 leading-relaxed">
                      Envoi d'un code chiffré à 6 chiffres par l'API officielle WhatsApp. 100% de délivrabilité, sans frais de roaming transfrontalier.
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10 space-y-2">
                    <div className="w-7 h-7 bg-amber-400 text-slate-950 rounded-lg flex items-center justify-center font-bold text-xs">3</div>
                    <h4 className="text-xs font-bold text-white">Rapprochement KYC</h4>
                    <p className="text-[11px] text-emerald-100/90 leading-relaxed">
                      Concordance entre le titulaire de la ligne et le passeport malien, la carte consulaire ou le titre de séjour étranger.
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10 space-y-2">
                    <div className="w-7 h-7 bg-amber-400 text-slate-950 rounded-lg flex items-center justify-center font-bold text-xs">4</div>
                    <h4 className="text-xs font-bold text-white">Contact Référent au Mali</h4>
                    <p className="text-[11px] text-emerald-100/90 leading-relaxed">
                      Contre-validation téléphonique auprès du conjoint ou parent résidant au Mali (+223) pour parer à tout risque d'usurpation.
                    </p>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-white font-bold block">Votre Numéro Diaspora Actuel : {userPhone}</span>
                      <span className="text-emerald-300 text-[11px]">
                        Statut : {userPhoneVerified ? `Vérifié ✓ (${userPhoneVerifiedMethod} - ${userPhoneCountry})` : 'En attente de vérification OTP'}
                      </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setPhoneVerifyStep('input');
                      setPhoneOtpModalOpen(true);
                    }}
                    className="text-amber-300 hover:text-amber-200 text-xs font-semibold underline"
                  >
                    {userPhoneVerified ? 'Re-vérifier ou changer de numéro' : 'Certifier ce numéro'}
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center bg-emerald-50 border border-emerald-200 p-6 rounded-2xl">
                <button onClick={() => setActiveTab('concept')} className="px-4 py-2 bg-white text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5 shadow-sm">
                  <ArrowLeft className="w-4 h-4" /> Retour au Concept
                </button>
                <button onClick={() => setActiveTab('discover')} className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm">
                  Explorer les Projets
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== ONGLET: MARCHÉ SECONDAIRE ==================== */}
        {activeTab === 'secondary' && (
          <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-3 py-1 text-xs font-semibold">
                  <Repeat className="w-4 h-4 text-emerald-600" /> Bourse Intercommunautaire de Liquidité
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Marché Secondaire de Revente de Parts</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Besoin de liquidités avant la fin d'un cycle de récolte ? Mettez vos parts en vente ou rachetez les parts d'autres investisseurs de la communauté.
                </p>
              </div>

              <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-white font-bold text-xs text-slate-700">
                  Offres de Revente Disponibles
                </div>
                <div className="divide-y divide-slate-200">
                  {secondaryListings.map(item => (
                    <div key={item.id} className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white">
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{item.projectName}</h4>
                        <span className="text-[11px] text-slate-500 font-mono">Vendeur : {item.sellerName} · {item.region}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-xs font-bold font-mono text-emerald-700 block">{item.shares} Part(s) à {formatCurrency(item.pricePerShare)}</span>
                          <span className="text-[10px] text-slate-400">Total : {formatCurrency(item.shares * item.pricePerShare)}</span>
                        </div>
                        <button 
                          onClick={() => alert(`Demande d'achat de ${item.shares} part(s) initiée avec succès. Le séquestre notarié effectuera le transfert de propriété.`)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm"
                        >
                          Racheter
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-start">
                <button onClick={() => setActiveTab('concept')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5">
                  <ArrowLeft className="w-4 h-4" /> Retour
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== ONGLET: FONDS TAKAFUL (ISLAMIQUE) ==================== */}
        {activeTab === 'takaful' && (
          <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
            {/* Header & Principes */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full px-3 py-1 text-xs font-semibold">
                  <HandCoins className="w-4 h-4 text-emerald-600" /> Mutuelle de Solidarité Agricole (Takaful)
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
                  Comment fonctionne l'Assurance Takaful pour les Utilisateurs ?
                </h2>
                <p className="text-sm md:text-base text-slate-600 leading-relaxed max-w-4xl">
                  Le <strong>Takaful</strong> (التكافل) est un système d'assurance coopératif fondé sur la solidarité mutuelle (<em>Tabarru'</em>). 
                  Contrairement à l'assurance commerciale conventionnelle qui génère du profit sur le risque et pratique des intérêts usuraires (<em>Riba</em>), le Takaful est un <strong>fonds commun d'entraide</strong> : les utilisateurs mettent en commun leurs ressources pour s'épauler en cas de coup dur climatique, en conformité totale avec la finance islamique.
                </p>
              </div>

              {/* Bannière de Réserve Solidaire */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-gradient-to-br from-emerald-900 via-emerald-950 to-slate-900 text-white p-6 md:p-8 rounded-3xl shadow-xl">
                <div className="md:col-span-7 space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-800/80 text-emerald-300 text-xs font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" /> Compte Cantonné & Garanti
                  </div>
                  <div className="text-xs text-emerald-200 font-semibold uppercase tracking-wider">Réserve Mutuelle Takaful Disponible</div>
                  <div className="text-3xl md:text-4xl font-mono font-black text-amber-300">{formatCurrency(takafulFundTotal)}</div>
                  <p className="text-xs text-emerald-100/90 leading-relaxed">
                    Ce fonds de réserve appartient <strong>exclusivement à la communauté</strong> des souscripteurs. Il est placé sans intérêts et supervisé par le Comité d'Éthique & Charia de SenePrime ML à Bamako.
                  </p>
                </div>

                <div className="md:col-span-5 bg-white/10 backdrop-blur-sm p-4 md:p-5 rounded-2xl border border-white/10 flex flex-col justify-between space-y-3">
                  <span className="text-xs text-emerald-100 font-medium flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-amber-300" /> Alimenter la solidarité mutuelle (Tabarru') :
                  </span>
                  <div className="flex gap-2">
                    <input 
                      type="number" 
                      value={takafulDonationAmount}
                      onChange={(e) => setTakafulDonationAmount(Math.max(1000, Number(e.target.value)))}
                      className="px-3 py-2 text-xs font-mono text-slate-900 bg-white rounded-xl w-full border-0 focus:ring-2 focus:ring-amber-400 font-bold"
                    />
                    <button 
                      onClick={() => {
                        setTakafulFundTotal(takafulFundTotal + takafulDonationAmount);
                        setTakafulSuccessMsg(`Baraka Allahou fik ! Votre contribution solidaire de ${formatCurrency(takafulDonationAmount)} renforce la protection des agriculteurs.`);
                        setTimeout(() => setTakafulSuccessMsg(''), 4500);
                      }}
                      className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow transition-colors shrink-0 flex items-center gap-1"
                    >
                      Contribuer
                    </button>
                  </div>
                  {takafulSuccessMsg ? (
                    <span className="text-[11px] text-amber-200 font-medium leading-tight">{takafulSuccessMsg}</span>
                  ) : (
                    <span className="text-[10px] text-emerald-200">Quote-part déductible sous forme de don d'entraide fraternel.</span>
                  )}
                </div>
              </div>

              {/* Navigation par Rôle Utilisateur */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Users className="w-5 h-5 text-emerald-600" /> Comment ça marche selon votre profil :
                  </h3>
                  <span className="text-xs text-slate-500 hidden sm:inline">Sélectionnez votre cas d'usage</span>
                </div>

                <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-2xl">
                  <button 
                    onClick={() => setTakafulRoleTab('investor')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      takafulRoleTab === 'investor' 
                        ? 'bg-white text-emerald-900 shadow-sm border border-emerald-200' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                    <span>Pour l'Investisseur</span>
                  </button>
                  <button 
                    onClick={() => setTakafulRoleTab('farmer')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      takafulRoleTab === 'farmer' 
                        ? 'bg-white text-emerald-900 shadow-sm border border-emerald-200' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Sprout className="w-4 h-4 text-emerald-600" />
                    <span>Pour l'Agriculteur</span>
                  </button>
                  <button 
                    onClick={() => setTakafulRoleTab('tontine')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      takafulRoleTab === 'tontine' 
                        ? 'bg-white text-emerald-900 shadow-sm border border-emerald-200' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Repeat className="w-4 h-4 text-emerald-600" />
                    <span>Membres de Tontine</span>
                  </button>
                </div>

                {/* Contenu Profil : Investisseur */}
                {takafulRoleTab === 'investor' && (
                  <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-6 space-y-5 animate-fadeIn">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 bg-emerald-100 rounded-xl text-emerald-800 shrink-0">
                        <TrendingUp className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-emerald-950">Protection Intégrée du Capital Investi</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          En tant qu'investisseur (particulier au Mali ou diaspora), vous participez à des projets agricoles réels tout en dormant sur vos deux oreilles face aux aléas climatiques.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                        <div className="w-7 h-7 bg-emerald-100 text-emerald-800 rounded-lg flex items-center justify-center text-xs font-bold">1</div>
                        <h5 className="text-xs font-bold text-slate-900">Inclusion Automatique</h5>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          1,5% à 2% du montant de votre souscription est affecté au fonds mutuel sous forme de <em>Tabarru'</em> (cotisation solidaire).
                        </p>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                        <div className="w-7 h-7 bg-emerald-100 text-emerald-800 rounded-lg flex items-center justify-center text-xs font-bold">2</div>
                        <h5 className="text-xs font-bold text-slate-900">Amortisseur en cas d'aléa</h5>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Si une sécheresse, inondation ou invasion parasitaire détruit la récolte, le fonds indemnise les pertes directes pour sauvegarder votre capital.
                        </p>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                        <div className="w-7 h-7 bg-emerald-100 text-emerald-800 rounded-lg flex items-center justify-center text-xs font-bold">3</div>
                        <h5 className="text-xs font-bold text-slate-900">Partage des Surplus</h5>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Si aucun sinistre n'a lieu durant la campagne, l'excédent de gestion n'est pas confisqué : il renforce la réserve ou fait l'objet d'un retour aux sociétaires.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Contenu Profil : Agriculteur / Promoteur */}
                {takafulRoleTab === 'farmer' && (
                  <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-6 space-y-5 animate-fadeIn">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 bg-amber-100 rounded-xl text-amber-800 shrink-0">
                        <Sprout className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-amber-950">Filet de Sauvegarde Fraternel pour l'Agriculteur</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          Aucun agriculteur partenaire de SenePrime ML ne se retrouve ruiné ou poursuivi en justice lors d'un choc climatique imprévisible.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white p-4 rounded-xl border border-amber-100 space-y-2">
                        <div className="w-7 h-7 bg-amber-100 text-amber-800 rounded-lg flex items-center justify-center text-xs font-bold">1</div>
                        <h5 className="text-xs font-bold text-slate-900">Déclaration Rapide</h5>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          L'exploitant signale le sinistre via WhatsApp ou l'application avec coordonnées GPS et photos certifiées par les superviseurs de zone.
                        </p>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-amber-100 space-y-2">
                        <div className="w-7 h-7 bg-amber-100 text-amber-800 rounded-lg flex items-center justify-center text-xs font-bold">2</div>
                        <h5 className="text-xs font-bold text-slate-900">Expertise Indépendante</h5>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Vérification croisée avec les relevés pluviométriques satellitaires et constat sur site par les agronomes partenaires de Bamako/Sikasso.
                        </p>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-amber-100 space-y-2">
                        <div className="w-7 h-7 bg-amber-100 text-amber-800 rounded-lg flex items-center justify-center text-xs font-bold">3</div>
                        <h5 className="text-xs font-bold text-slate-900">Versement Mobile Money</h5>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Déblocage sous 72h via Orange Money ou Wave pour financer le réensemencement ou couvrir les frais d'intrants perdus.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Contenu Profil : Tontine */}
                {takafulRoleTab === 'tontine' && (
                  <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-6 space-y-5 animate-fadeIn">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 bg-emerald-100 rounded-xl text-emerald-800 shrink-0">
                        <Repeat className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-emerald-950">Garantie de Continuité des Cercles de Tontine</h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          Le Takaful protège les membres d'une tontine contre la défaillance imprévue d'un participant (urgence médicale, deuil, perte de récolte).
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                        <div className="w-7 h-7 bg-emerald-100 text-emerald-800 rounded-lg flex items-center justify-center text-xs font-bold">1</div>
                        <h5 className="text-xs font-bold text-slate-900">Micro-Cotisation Commune</h5>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Chaque tour de tontine intègre une infime réserve solidaire collective qui ne quitte pas le cercle.
                        </p>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                        <div className="w-7 h-7 bg-emerald-100 text-emerald-800 rounded-lg flex items-center justify-center text-xs font-bold">2</div>
                        <h5 className="text-xs font-bold text-slate-900">Pas de Rupture de Tour</h5>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Si un membre certifié rencontre une force majeure, le fonds Takaful compense temporairement sa mise pour ne pas bloquer les autres membres.
                        </p>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                        <div className="w-7 h-7 bg-emerald-100 text-emerald-800 rounded-lg flex items-center justify-center text-xs font-bold">3</div>
                        <h5 className="text-xs font-bold text-slate-900">Zéro Intérêt de Retard</h5>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Aucun intérêt punitif ni agio n'est appliqué (conforme Charia), favorisant la réconciliation fraternelle et l'étalement digne.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Simulateur Interactif */}
              <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold">
                      <BarChart3 className="w-3.5 h-3.5" /> Simulateur Transparent
                    </span>
                    <h3 className="text-xl font-bold mt-2 text-white">Simulez la Protection Takaful sur votre Investissement</h3>
                  </div>
                  <div className="text-xs text-slate-400 max-w-xs">
                    Visualisez instantanément la part de solidarité (Tabarru') et le capital protégé.
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm font-semibold">
                    <span className="text-slate-300">Montant d'Investissement Envisagé :</span>
                    <span className="font-mono text-amber-300 text-lg">{formatCurrency(takafulSimCapital)}</span>
                  </div>

                  <input 
                    type="range"
                    min={25000}
                    max={2000000}
                    step={25000}
                    value={takafulSimCapital}
                    onChange={(e) => setTakafulSimCapital(Number(e.target.value))}
                    className="w-full accent-amber-400 h-2 bg-slate-800 rounded-lg cursor-pointer"
                  />

                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>25 000 FCFA</span>
                    <span>1 000 000 FCFA</span>
                    <span>2 000 000 FCFA</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                    <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Don Solidaire (Tabarru' 2%)</span>
                    <div className="text-xl font-mono font-bold text-white mt-1">
                      {formatCurrency(Math.round(takafulSimCapital * 0.02))}
                    </div>
                    <span className="text-[10px] text-emerald-300 mt-1 block">Alimente la réserve collective</span>
                  </div>

                  <div className="bg-emerald-950/60 border border-emerald-500/30 p-4 rounded-2xl">
                    <span className="text-[11px] text-emerald-300 uppercase font-bold tracking-wider">Capital Couvert en Cas de Choc</span>
                    <div className="text-xl font-mono font-bold text-emerald-400 mt-1">
                      {formatCurrency(Math.round(takafulSimCapital * 0.90))}
                    </div>
                    <span className="text-[10px] text-slate-300 mt-1 block">Garantie mutuelle jusqu'à 90%</span>
                  </div>

                  <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                    <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Participation aux Surplus</span>
                    <div className="text-xl font-mono font-bold text-amber-300 mt-1">
                      Éligible
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block">Redistribution si 0 sinistre</span>
                  </div>
                </div>
              </div>

              {/* Tableau Comparatif : Conventionnel vs Takaful */}
              <div className="space-y-4 pt-4">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Scale className="w-5 h-5 text-emerald-700" /> Assurance Classique vs. Mutuelle Takaful SenePrime ML
                </h3>

                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                      <tr>
                        <th className="p-3.5">Critère Clé</th>
                        <th className="p-3.5 text-rose-800 bg-rose-50/50">Assurance Conventionnelle</th>
                        <th className="p-3.5 text-emerald-900 bg-emerald-50/50">Takaful SenePrime ML (Halal)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-600">
                      <tr>
                        <td className="p-3.5 font-bold text-slate-800">Propriété des Cotisations</td>
                        <td className="p-3.5">Appartient aux actionnaires de la compagnie d'assurance</td>
                        <td className="p-3.5 font-semibold text-emerald-900 bg-emerald-50/30">Reste la propriété collective des participants (compte cantonné)</td>
                      </tr>
                      <tr>
                        <td className="p-3.5 font-bold text-slate-800">Intérêts Usuraires (Riba)</td>
                        <td className="p-3.5 text-rose-700">Placements financiers avec intérêts spéculatifs</td>
                        <td className="p-3.5 font-semibold text-emerald-900 bg-emerald-50/30">Strictement zéro intérêt (comptes sans usure certifiés)</td>
                      </tr>
                      <tr>
                        <td className="p-3.5 font-bold text-slate-800">Bénéfices si 0 Sinistre</td>
                        <td className="p-3.5">Conservés comme profit par l'assureur privé</td>
                        <td className="p-3.5 font-semibold text-emerald-900 bg-emerald-50/30">Partage des surplus (<em>Surplus Sharing</em>) ou mise en réserve</td>
                      </tr>
                      <tr>
                        <td className="p-3.5 font-bold text-slate-800">Relation entre Assurés</td>
                        <td className="p-3.5">Client individuel face à une corporation commerciale</td>
                        <td className="p-3.5 font-semibold text-emerald-900 bg-emerald-50/30">Pacte de solidarité mutuelle et fraternelle (<em>Tabarru'</em>)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* FAQ Accordéon */}
              <div className="space-y-3 pt-4">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-emerald-700" /> Questions Fréquentes sur le Takaful
                </h3>

                <div className="space-y-2">
                  {[
                    {
                      q: "Comment est garantie la conformité islamique (Charia) ?",
                      a: "SenePrime ML collabore avec des érudits et juristes en finance islamique au Mali. Les fonds de la mutuelle ne transitent par aucun placement rémunéré par intérêt (Riba). Le contrat est rédigé sous la forme légale de donation mutuelle conditionnelle (Tabarru')."
                    },
                    {
                      q: "Quels sinistres agricoles sont exactement pris en charge ?",
                      a: "Sont couverts les événements de force majeure d'origine climatique et environnementale : sécheresse prolongée constatée par satellite, inondations fluviales (crues du Niger), attaques massives de criquets ou chenilles légionnaires, et épizooties avicoles majeures certifiées par les services vétérinaires de l'État."
                    },
                    {
                      q: "Comment un agriculteur déclare-t-il un sinistre ?",
                      a: "La déclaration se fait directement depuis l'application ou auprès du superviseur agronomique régional de SenePrime ML. Une équipe d'experts indépendants valide l'impact sous 48h, et l'indemnisation est versée directement sur le portefeuille mobile (Wave ou Orange Money)."
                    },
                    {
                      q: "Dois-je payer un supplément pour bénéficier du Takaful ?",
                      a: "Non, pour les projets ouverts à l'investissement, la contribution solidaire (1.5% à 2%) est déjà intégrée de manière transparente dans la structure du projet. Vous pouvez également effectuer une contribution volontaire au fonds commun pour augmenter la réserve globale."
                    }
                  ].map((faq, idx) => (
                    <div key={idx} className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50">
                      <button 
                        onClick={() => setTakafulFaqOpen(takafulFaqOpen === idx ? null : idx)}
                        className="w-full text-left p-4 flex justify-between items-center gap-4 text-xs font-bold text-slate-900 hover:bg-slate-100 transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <span className="w-5 h-5 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center text-[11px] shrink-0">?</span>
                          {faq.q}
                        </span>
                        <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${takafulFaqOpen === idx ? 'rotate-90 text-emerald-600' : ''}`} />
                      </button>
                      {takafulFaqOpen === idx && (
                        <div className="p-4 pt-1 text-xs text-slate-600 border-t border-slate-200 bg-white leading-relaxed">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Bouton de retour */}
              <div className="flex justify-start pt-4 border-t border-slate-100">
                <button 
                  onClick={() => setActiveTab('concept')} 
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" /> Retour au Tableau de Bord
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== ONGLET: SHOP PRÉ-COMMANDES BIO ==================== */}
        {activeTab === 'shop' && (
          <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-3 py-1 text-xs font-semibold">
                  <ShoppingBag className="w-4 h-4 text-emerald-600" /> Circuit Court Agricole
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Pré-commandes Directes « Du Producteur à l'Assiette »</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Réservez en avant-première et à tarif préférentiel les récoltes fraîches issues directement des fermes et ateliers financés sur SenePrime ML.
                </p>
              </div>

              {shopSuccessMsg && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 rounded-xl text-xs font-semibold">
                  {shopSuccessMsg}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {shopItems.map(item => (
                  <div key={item.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between">
                    <div className="relative h-44 bg-slate-100">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 right-3 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {item.unit}
                      </span>
                    </div>
                    <div className="p-5 space-y-3">
                      <span className="text-[10px] text-slate-500 font-medium block line-clamp-1">Issu de : {item.projectName}</span>
                      <h4 className="text-sm font-bold text-slate-900">{item.name}</h4>
                      <div className="text-base font-mono font-bold text-emerald-700">{formatCurrency(item.price)}</div>
                    </div>
                    <div className="p-5 pt-0">
                      <button 
                        onClick={() => {
                          setShopSuccessMsg(`Votre pré-commande pour "${item.name}" a été enregistrée avec succès !`);
                          setTimeout(() => setShopSuccessMsg(''), 4000);
                        }}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm"
                      >
                        Pré-commander
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-start">
                <button onClick={() => setActiveTab('concept')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5">
                  <ArrowLeft className="w-4 h-4" /> Retour
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== AUTRES ONGLETS (PORTFOLIO, MAP, CHAT, COMPLIANCE, ADMIN) ==================== */}
        {activeTab === 'portfolio' && (
          <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Mon Portefeuille & Reporting Financier</h2>
              <p className="text-sm text-slate-600">Visualisez clairement vos gains en <strong className="text-emerald-700">{currency}</strong>.</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-bold text-slate-900">Placements Actifs & Garanties</h3>
                <button onClick={() => setActiveTab('concept')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5">
                  <ArrowLeft className="w-4 h-4" /> Retour
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
                      <th className="p-4">Projet</th>
                      <th className="p-4">Date</th>
                      <th className="p-4">Parts</th>
                      <th className="p-4">Investissement</th>
                      <th className="p-4">Retour Prévu</th>
                      <th className="p-4">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {myInvestments.map(inv => (
                      <tr key={inv.id} className="hover:bg-slate-50/50">
                        <td className="p-4 font-sans font-semibold text-slate-900">{inv.projectName}</td>
                        <td className="p-4 text-slate-600">{inv.date}</td>
                        <td className="p-4 text-slate-900 font-bold">{inv.shares}</td>
                        <td className="p-4 text-slate-900">{formatCurrency(inv.investedAmount)}</td>
                        <td className="p-4 text-emerald-600 font-bold">{formatCurrency(inv.expectedReturn)}</td>
                        <td className="p-4 font-sans">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" /> {inv.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'map' && (
          <div className="space-y-6 animate-fadeIn max-w-6xl mx-auto">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
                  Planificateur de Visites GPS & Cadastre des Parcelles
                </h2>
                <p className="text-sm text-slate-600">
                  Visualisez en tuiles satellites et relief Google Maps l'emplacement exact de vos investissements épinglés au Mali.
                </p>
              </div>
              <button 
                onClick={() => setActiveTab('concept')} 
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Retour au Tableau de Bord
              </button>
            </div>

            <GpsTerrainMap
              projects={projects}
              investments={myInvestments}
              formatCurrency={formatCurrency}
              onOpenProjectDetail={(p) => {
                setActiveProject(p as Project);
                setDetailModalOpen(true);
              }}
              onOpenInvestModal={(p) => {
                setActiveProject(p as Project);
                setInvestModalOpen(true);
              }}
            />
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Chat en Direct avec les Chefs de Projet</h2>
                <p className="text-sm text-slate-600">Posez vos questions sur les garanties ou l'avancement des travaux.</p>
              </div>
              <button onClick={() => setActiveTab('concept')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5">
                <ArrowLeft className="w-4 h-4" /> Retour
              </button>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[500px]">
              <div className="p-4 border-b border-slate-200 bg-slate-50 font-bold text-xs">Discussion en direct avec Ousmane Diallo (Sikasso)</div>
              <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/50">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-lg p-4 rounded-2xl text-xs md:text-sm ${msg.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-800 border'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-slate-200 bg-white flex gap-2">
                <input 
                  type="text" 
                  placeholder="Écrire un message..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 px-4 py-2.5 text-xs border border-slate-300 rounded-xl"
                />
                <button onClick={handleSendChatMessage} className="px-5 py-2.5 bg-emerald-600 text-white text-xs font-semibold rounded-xl">Envoyer</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'compliance' && (
          <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-900">Guide Juridique & Gouvernance</h2>
                <button onClick={() => setActiveTab('concept')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5">
                  <ArrowLeft className="w-4 h-4" /> Retour
                </button>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Toutes les opérations de SenePrime ML sont régies par les actes uniformes de l'OHADA, le droit malien et les principes du Takaful pour la mutuelle de solidarité.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'admin' && (
          <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 bg-slate-900 text-white px-3 py-1 rounded-full text-xs font-bold">
                    <Settings className="w-3.5 h-3.5" /> Portail Super Admin SenePrime ML
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">Administration & Gouvernance Centrale</h2>
                  <p className="text-sm text-slate-600">Pilotez l'activité, auditez la conformité des projets soumis et publiez de nouvelles campagnes.</p>
                </div>
                <button onClick={() => setActiveTab('concept')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5">
                  <ArrowLeft className="w-4 h-4" /> Retour
                </button>
              </div>

              {/* Admin Sub-Tabs Navigation */}
              <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
                <button 
                  onClick={() => setAdminSubTab('overview')}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${adminSubTab === 'overview' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  📊 Vue d'ensemble & Chiffres
                </button>
                <button 
                  onClick={() => setAdminSubTab('projects')}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${adminSubTab === 'projects' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  🌾 Gestion des Projets ({projects.length})
                </button>
                <button 
                  onClick={() => setAdminSubTab('compliance')}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${adminSubTab === 'compliance' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  🛡️ Conformité & Soumissions ({submittedApplications.filter(a => a.status === 'En attente d’audit').length})
                </button>
                <button 
                  onClick={() => setAdminSubTab('new')}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${adminSubTab === 'new' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  ➕ Publier un Projet
                </button>
                <button 
                  onClick={() => setAdminSubTab('users')}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${adminSubTab === 'users' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  👥 Utilisateurs & Vérification ({platformUsers.filter(u => u.status === 'En attente de vérification').length})
                </button>
              </div>

              {adminSuccessMsg && <div className="bg-emerald-50 text-emerald-900 p-3 rounded-xl text-xs font-semibold">{adminSuccessMsg}</div>}

              {/* 1. VUE D'ENSEMBLE & CHIFFRES */}
              {adminSubTab === 'overview' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-1">
                      <span className="text-xs text-slate-500 font-medium">Volume Total Financé</span>
                      <span className="text-2xl font-bold font-mono text-slate-900">
                        {formatCurrency(projects.reduce((acc, p) => acc + (p.fundedShares * p.sharePrice), 0))}
                      </span>
                      <span className="block text-[10px] text-emerald-600 font-semibold">+18.4% ce mois</span>
                    </div>
                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-1">
                      <span className="text-xs text-slate-500 font-medium">Investisseurs Actifs</span>
                      <span className="text-2xl font-bold font-mono text-emerald-700">
                        {projects.reduce((acc, p) => acc + p.investorCount, 412)}
                      </span>
                      <span className="block text-[10px] text-slate-500 font-semibold">Diaspora & Local</span>
                    </div>
                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-1">
                      <span className="text-xs text-slate-500 font-medium">Fonds Takaful (Halal)</span>
                      <span className="text-2xl font-bold font-mono text-emerald-700">
                        {formatCurrency(takafulFundTotal)}
                      </span>
                      <span className="block text-[10px] text-emerald-600 font-semibold">100% Solidaire</span>
                    </div>
                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-1">
                      <span className="text-xs text-slate-500 font-medium">Commissions (10% Plateforme)</span>
                      <span className="text-2xl font-bold font-mono text-slate-900">
                        {formatCurrency(projects.reduce((acc, p) => acc + (p.fundedShares * p.sharePrice * 0.10), 0))}
                      </span>
                      <span className="block text-[10px] text-emerald-600 font-semibold">Trésorerie Opérationnelle</span>
                    </div>
                  </div>

                  <div className="bg-emerald-900 text-white p-6 rounded-2xl space-y-3">
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-400" /> Sécurité & Séquestre Notarié (UEMOA)
                    </h3>
                    <p className="text-xs text-emerald-100 leading-relaxed">
                      Tous les flux financiers transitent par le compte séquestre de l'Étude Notariale Maître Kouyaté à Bamako. Aucun fonds n'est décaissé sans la validation des jalons agronomiques certifiés par le super admin.
                    </p>
                  </div>
                </div>
              )}

              {/* 2. GESTION DES PROJETS */}
              {adminSubTab === 'projects' && (
                <div className="space-y-4 animate-fadeIn">
                  <h3 className="text-sm font-bold text-slate-900">Liste de tous les projets enregistrés</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 uppercase font-semibold border-b">
                          <th className="p-3">Projet</th>
                          <th className="p-3">Catégorie</th>
                          <th className="p-3">Région</th>
                          <th className="p-3">Coût Total</th>
                          <th className="p-3">Financement</th>
                          <th className="p-3">Statut</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {projects.map(p => (
                          <tr key={p.id} className="hover:bg-slate-50">
                            <td className="p-3 font-sans font-bold text-slate-900">{p.name}</td>
                            <td className="p-3 font-sans text-slate-600">{p.category}</td>
                            <td className="p-3 font-sans text-slate-600">{p.region}</td>
                            <td className="p-3">{formatCurrency(p.totalCost)}</td>
                            <td className="p-3 text-emerald-600 font-bold">{Math.round((p.fundedShares / p.totalShares) * 100)}%</td>
                            <td className="p-3 font-sans">
                              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[10px] font-semibold">{p.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 3. CONFORMITÉ & SOUMISSIONS */}
              {adminSubTab === 'compliance' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Dossiers de Projets Soumis en Attente d'Audit</h3>
                      <p className="text-xs text-slate-500">Vérification RCCM, titres fonciers et garanties matérielles avant publication.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {submittedApplications.map(app => (
                      <div key={app.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono text-slate-500">Soumis le {app.date}</span>
                          <h4 className="text-sm font-bold text-slate-900">{app.name}</h4>
                          <p className="text-xs text-slate-600 font-medium">Porteur : {app.entity} ({app.region})</p>
                          <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1 pt-1">
                            <ShieldCheck className="w-3.5 h-3.5" /> Garantie proposée : {app.guarantee}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${app.status === 'Conforme & Validé' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            {app.status}
                          </span>
                          {app.status === 'En attente d’audit' && (
                            <button 
                              onClick={() => {
                                setSubmittedApplications(submittedApplications.map(a => a.id === app.id ? { ...a, status: 'Conforme & Validé' } : a));
                                setAdminSuccessMsg(`Le dossier "${app.name}" a été certifié conforme par le Notaire !`);
                                setTimeout(() => setAdminSuccessMsg(''), 3000);
                              }}
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm"
                            >
                              Valider l'Audit
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. PUBLIER UN NOUVEAU PROJET */}
              {adminSubTab === 'new' && (
                <form onSubmit={handleCreateNewProject} className="space-y-4 animate-fadeIn">
                  <h3 className="text-sm font-bold text-slate-900">Formulaire de Publication d'une Nouvelle Campagne</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Nom du Projet *</label>
                      <input type="text" value={newProjName} onChange={(e) => setNewProjName(e.target.value)} placeholder="Ex: Culture de Sésame Bio de San" required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Entité Éligible (RCCM) *</label>
                      <input type="text" value={newProjEntity} onChange={(e) => setNewProjEntity(e.target.value)} placeholder="Ex: GIE Sésame San" required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Coût Total (XOF) *</label>
                      <input type="number" value={newProjCost} onChange={(e) => setNewProjCost(Number(e.target.value))} required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Prix de la Part (XOF) *</label>
                      <input type="number" value={newProjSharePrice} onChange={(e) => setNewProjSharePrice(Number(e.target.value))} required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Porteur / Gestionnaire *</label>
                      <input type="text" value={newProjManagerName} onChange={(e) => setNewProjManagerName(e.target.value)} placeholder="Nom du responsable" required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Téléphone de Contact *</label>
                      <input type="text" value={newProjManagerPhone} onChange={(e) => setNewProjManagerPhone(e.target.value)} placeholder="+223 70..." required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Garantie Offerte (Notariée) *</label>
                    <input type="text" value={newProjGuarantee} onChange={(e) => setNewProjGuarantee(e.target.value)} required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Description Détaillée *</label>
                    <textarea rows={3} value={newProjDescription} onChange={(e) => setNewProjDescription(e.target.value)} required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                  </div>
                  <button type="submit" className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm">Publier la Campagne</button>
                </form>
              )}

              {/* 5. GESTION DES UTILISATEURS & PROMOTEURS */}
              {adminSubTab === 'users' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Vérification des Comptes Investisseurs & Promoteurs</h3>
                      <p className="text-xs text-slate-500">Approuvez l'identité et les documents légaux des utilisateurs de la plateforme.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {platformUsers.map(usr => (
                      <div key={usr.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">{usr.name}</span>
                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[10px] font-bold">{usr.role}</span>
                            <span className="px-2 py-0.5 bg-slate-200 text-slate-800 rounded text-[10px] font-medium">{usr.phoneCountry}</span>
                          </div>
                          <p className="text-xs text-slate-600">{usr.email} · {usr.entity}</p>
                          <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-500 pt-0.5">
                            <span>Pièce: {usr.docNumber}</span>
                            <span className="flex items-center gap-1">
                              📞 <strong className="text-slate-800">{usr.phone}</strong>
                              {usr.phoneVerified ? (
                                <span className="text-emerald-700 bg-emerald-100/70 border border-emerald-200 px-1.5 py-0.2 rounded text-[10px] font-bold flex items-center gap-0.5">
                                  <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" /> {usr.phoneMethod}
                                </span>
                              ) : (
                                <span className="text-amber-700 bg-amber-100/70 border border-amber-200 px-1.5 py-0.2 rounded text-[10px] font-bold">
                                  ⚠️ Non Vérifié
                                </span>
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap">
                          {!usr.phoneVerified && (
                            <button 
                              onClick={() => {
                                setPlatformUsers(platformUsers.map(u => u.id === usr.id ? { ...u, phoneVerified: true, phoneMethod: 'WhatsApp OTP' } : u));
                                setAdminSuccessMsg(`Numéro de ${usr.name} certifié par WhatsApp OTP !`);
                                setTimeout(() => setAdminSuccessMsg(''), 3000);
                              }}
                              className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-bold rounded-lg border border-amber-300"
                            >
                              Valider Téléphone OTP
                            </button>
                          )}
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${usr.status === 'Vérifié & Approuvé' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            {usr.status}
                          </span>
                          {usr.status === 'En attente de vérification' && (
                            <button 
                              onClick={() => {
                                setPlatformUsers(platformUsers.map(u => u.id === usr.id ? { ...u, status: 'Vérifié & Approuvé', phoneVerified: true, phoneMethod: 'WhatsApp OTP' } : u));
                                setAdminSuccessMsg(`Le compte de ${usr.name} a été vérifié et approuvé avec succès !`);
                                setTimeout(() => setAdminSuccessMsg(''), 3000);
                              }}
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm"
                            >
                              Approuver l'Agrément
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* ==================== ONGLET: MON PROFIL & AUTHENTIFICATION ==================== */}
        {activeTab === 'profile' && (
          <div className="space-y-8 animate-fadeIn max-w-3xl mx-auto">
            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-3 py-1 text-xs font-bold">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600" /> Mon Compte & Vérification d'Identité
                  </span>
                  <h2 className="text-2xl font-bold text-slate-900">Profil & Pièces Justificatives</h2>
                  <p className="text-sm text-slate-600">Renseignez votre profil (Investisseur ou Promoteur) et fournissez vos documents pour l'agrément sur la plateforme.</p>
                </div>
                <button onClick={() => setActiveTab('concept')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5">
                  <ArrowLeft className="w-4 h-4" /> Retour
                </button>
              </div>

              {profileSuccessMsg && <div className="bg-emerald-50 text-emerald-900 p-3 rounded-xl text-xs font-semibold">{profileSuccessMsg}</div>}

              <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-900 block">Statut Actuel de votre Compte :</span>
                  <span className="text-sm font-extrabold text-emerald-700">{userApprovalStatus}</span>
                </div>
                <span className="px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg shadow-sm">
                  {userRole}
                </span>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                setUserApprovalStatus('En attente de vérification');
                setProfileSuccessMsg('Profil et documents soumis avec succès ! En attente de validation par l’administration.');
                setTimeout(() => setProfileSuccessMsg(''), 4000);
              }} className="space-y-4">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Type de Profil *</label>
                    <select 
                      value={userRole} 
                      onChange={(e) => setUserRole(e.target.value as any)}
                      className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl bg-white"
                    >
                      <option value="Investisseur">Investisseur (Particulier ou Diaspora)</option>
                      <option value="Promoteur">Promoteur de Projet Agricole</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nom Complet / Représentant *</label>
                    <input type="text" value={userName} onChange={(e) => setUserName(e.target.value)} required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Adresse Email *</label>
                    <input type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-xs font-semibold text-slate-700">Téléphone (WhatsApp International) *</label>
                      <button 
                        type="button" 
                        onClick={() => {
                          setPhoneVerifyStep('input');
                          setPhoneOtpError('');
                          setPhoneOtpSuccess('');
                          setPhoneOtpModalOpen(true);
                        }}
                        className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 underline flex items-center gap-1"
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                        {userPhoneVerified ? 'Re-vérifier / Changer' : 'Vérifier par OTP'}
                      </button>
                    </div>
                    <div className="relative">
                      <input 
                        type="text" 
                        value={userPhone} 
                        onChange={(e) => {
                          setUserPhone(e.target.value);
                          setUserPhoneVerified(false);
                        }} 
                        placeholder="Ex: +33 6 12 34 56 78" 
                        required 
                        className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl font-mono" 
                      />
                      {userPhoneVerified && (
                        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Vérifié
                        </div>
                      )}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px]">
                      {userPhoneVerified ? (
                        <span className="text-emerald-700 font-medium flex items-center gap-1">
                          ✓ Certifié via {userPhoneVerifiedMethod} ({userPhoneCountry})
                        </span>
                      ) : (
                        <span className="text-amber-700 font-medium flex items-center gap-1">
                          ⚠️ Numéro en attente d'OTP WhatsApp / SMS
                        </span>
                      )}
                      <button 
                        type="button"
                        onClick={() => {
                          setPhoneVerifyStep('input');
                          setPhoneOtpModalOpen(true);
                        }}
                        className="text-emerald-700 font-semibold hover:underline"
                      >
                        Tester la vérification →
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {userRole === 'Investisseur' ? 'Pays de Résidence / Diaspora' : 'Nom de l’Entité / Société (RCCM) *'}
                  </label>
                  <input type="text" value={userEntity} onChange={(e) => setUserEntity(e.target.value)} required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                </div>

                <div className="border-t pt-4 space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" /> Fourniture des Documents Obligatoires pour Agrément
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Numéro Pièce d'Identité / CNI / Passeport *</label>
                      <input type="text" value={userDocId} onChange={(e) => setUserDocId(e.target.value)} placeholder="Ex: CNI-ML-XXXX" required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                    </div>
                    {userRole === 'Promoteur' && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Numéro RCCM / Registre de Commerce *</label>
                        <input type="text" value={userDocRccm} onChange={(e) => setUserDocRccm(e.target.value)} placeholder="Ex: MA-BKO-2024-B-..." required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                      </div>
                    )}
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border text-xs text-slate-600 space-y-2">
                    <span className="font-semibold text-slate-900 block">Pièces Jointes Simulées (PDF / Scans) :</span>
                    <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border">
                      <span className="font-medium">📄 Copie_CNI_Legalisee.pdf (Vérifié)</span>
                      <span className="text-emerald-600 font-semibold">Téléchargé ✓</span>
                    </div>
                    {userRole === 'Promoteur' && (
                      <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border">
                        <span className="font-medium">📄 RCCM_Bail_Foncier.pdf (En attente d'audit)</span>
                        <span className="text-amber-600 font-semibold">Requis</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t pt-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Users className="w-4 h-4 text-emerald-600" /> Contact Obligatoire d'un Proche (Conjoint, Parents ou Garant)
                    </h3>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Requis pour la Tontine & Sécurité
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Pour prévenir tout défaut de paiement et sécuriser les cercles de tontine ainsi que les contrats d'investissement, vous devez obligatoirement désigner un conjoint, un parent (père/mère) ou un membre proche de votre famille.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Nom Complet du Proche / Conjoint *</label>
                      <input type="text" value={emergencyName} onChange={(e) => setEmergencyName(e.target.value)} placeholder="Ex: Fatoumata Coulibaly" required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Lien de Parenté *</label>
                      <select 
                        value={emergencyRelation} 
                        onChange={(e) => setEmergencyRelation(e.target.value)}
                        className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl bg-white"
                      >
                        <option value="Épouse / Conjoint(e)">Épouse / Conjoint(e)</option>
                        <option value="Père">Père</option>
                        <option value="Mère">Mère</option>
                        <option value="Frère / Sœur">Frère / Sœur</option>
                        <option value="Parent / Garant légal">Parent / Garant légal</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Téléphone Vérifié du Proche *</label>
                      <input type="text" value={emergencyPhone} onChange={(e) => setEmergencyPhone(e.target.value)} placeholder="+223 XX XX XX XX" required className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl" />
                    </div>
                  </div>

                  {/* Checklist Éligibilité Tontine */}
                  <div className={`p-4 rounded-2xl border text-xs space-y-2 ${isUserEligibleForTontine ? 'bg-emerald-50/80 border-emerald-200' : 'bg-amber-50/80 border-amber-200'}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-bold flex items-center gap-1.5 text-slate-900">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" /> Statut d'Éligibilité : Création & Participation aux Tontines
                      </span>
                      <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${isUserEligibleForTontine ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'}`}>
                        {isUserEligibleForTontine ? 'Profil Conforme & Éligible ✓' : 'Profil Incomplet'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 text-[11px] pt-1">
                      <span className={`flex items-center gap-1 ${userDocId ? 'text-emerald-700' : 'text-slate-400'}`}>
                        {userDocId ? '✓' : '✕'} CNI / NINA : {userDocId ? 'Fournie' : 'Manquante'}
                      </span>
                      <span className={`flex items-center gap-1 ${userPhone && userPhoneVerified ? 'text-emerald-700' : 'text-amber-700 font-semibold'}`}>
                        {userPhone && userPhoneVerified ? '✓' : '⚠️'} Téléphone : {userPhoneVerified ? 'OTP Vérifié ✓' : 'Non Vérifié'}
                      </span>
                      <span className={`flex items-center gap-1 ${(emergencyName && emergencyPhone) ? 'text-emerald-700' : 'text-slate-400'}`}>
                        {(emergencyName && emergencyPhone) ? '✓' : '✕'} Proche / Conjoint : {(emergencyName && emergencyPhone) ? emergencyRelation : 'Manquant'}
                      </span>
                      <span className={`flex items-center gap-1 ${userApprovalStatus === 'Vérifié & Approuvé' ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {userApprovalStatus === 'Vérifié & Approuvé' ? '✓' : '⏳'} Agrément : {userApprovalStatus === 'Vérifié & Approuvé' ? 'Validé' : 'En Attente'}
                      </span>
                    </div>
                  </div>
                </div>

                <button type="submit" className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all">
                  Mettre à jour le Profil & Soumettre pour Agrément
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ==================== ONGLET: TONTINE HALAL (ÉPARGNE & ACHAT GROUPÉ) ==================== */}
        {activeTab === 'tontine' && (
          <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-3 py-1 text-xs font-bold">
                    🤝 Tontine Agricole Solidaire (100% Halal & Sans Intérêt)
                  </span>
                  <h2 className="text-2xl font-bold text-slate-900">Épargne Rotative & Achat Groupé d'Intrants</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Constituez des cercles solidaires entre agriculteurs ou membres de la diaspora pour financer l'achat en gros d'intrants certifiés (engrais bio, semences, kits solaires) sans aucun prêt à intérêt (*Riba*).
                  </p>
                </div>
                <button onClick={() => setActiveTab('concept')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5">
                  <ArrowLeft className="w-4 h-4" /> Retour
                </button>
              </div>

              {tontineSuccessMsg && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 rounded-2xl text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>{tontineSuccessMsg}</span>
                </div>
              )}

              {tontineFormError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-900 p-4 rounded-2xl text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>{tontineFormError}</span>
                </div>
              )}

              {/* Règle de Sécurité : Vérification Préalable Obligatoire & Caution 1er Mois */}
              <div className="bg-gradient-to-r from-emerald-950 to-slate-900 text-emerald-100 p-6 rounded-3xl space-y-4 shadow-sm border border-emerald-800/40">
                <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" /> Règle Obligatoire SenePrime ML : Vérification d'Identité & Contact Proche / Conjoint
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed text-emerald-100/90">
                  <div className="bg-emerald-900/60 p-4 rounded-2xl border border-emerald-700/50 space-y-1">
                    <span className="font-bold text-white block">1. Pièce d'Identité & Téléphone Vérifiés</span>
                    <p>Pour créer ou intégrer un cercle, l'identité (CNI / NINA / Passeport) et le numéro de téléphone de chaque participant doivent être impérativement fournis et validés dans son profil.</p>
                  </div>
                  <div className="bg-emerald-900/60 p-4 rounded-2xl border border-emerald-700/50 space-y-1">
                    <span className="font-bold text-white block">2. Contact d'un Proche (Conjoint ou Parents) & Caution</span>
                    <p>Chaque membre doit fournir le contact direct d'un garant proche (conjoint, père, mère ou frère). De plus, la cotisation du 1er mois est conservée en réserve pour payer le dernier mois.</p>
                  </div>
                </div>
              </div>

              {/* Principes Halal & Modèle Économique */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-50 p-5 rounded-2xl border space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">0%</div>
                  <h3 className="text-sm font-bold text-slate-900">Zéro Intérêt (Riba)</h3>
                  <p className="text-xs text-slate-600">Les cotisations mensuelles sont redistribuées en cagnottes d'intrants sans majoration ni profit sur le prêt.</p>
                </div>
                <div className="bg-slate-50 p-5 rounded-2xl border space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">Ujrah</div>
                  <h3 className="text-sm font-bold text-slate-900">Frais de Gestion (2.5%)</h3>
                  <p className="text-xs text-slate-600">Frais de service logistique et notarié transparents pour sécuriser l'achat groupé d'intrants certifiés.</p>
                </div>
                <div className="bg-slate-50 p-5 rounded-2xl border space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">🛡️</div>
                  <h3 className="text-sm font-bold text-slate-900">Garantie Mutuelle & Proches</h3>
                  <p className="text-xs text-slate-600">Caution du 1er mois séquestrée et caution morale du conjoint ou parent pour éliminer tout risque d'impayé.</p>
                </div>
              </div>

              {/* Cercles de Tontine Actifs */}
              <div className="space-y-4 pt-4 border-t">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-bold text-slate-900">Cercles de Tontine Agricole Actifs</h3>
                  <span className="text-xs text-slate-500 font-medium">Participants audités et validés par l'administration</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {tontineCircles.map(circle => {
                    const reserveFund = circle.monthlyContribution * circle.totalMembers;
                    const isAlreadyMember = circle.participants.some(p => p.name === userName || p.phone === userPhone);
                    const spotsRemaining = Math.max(0, circle.totalMembers - circle.participants.length);

                    return (
                      <div key={circle.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-all">
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">{circle.region}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${circle.status === 'Actif (En Cours)' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}`}>{circle.status}</span>
                          </div>
                          <h4 className="text-base font-bold text-slate-900">{circle.name}</h4>
                          <div className="text-xs text-slate-600 font-medium">🎯 Intrants : <strong className="text-slate-900">{circle.targetIntrants}</strong></div>
                          <div className="text-[11px] text-slate-500">Initiateur : <strong className="text-slate-700">{circle.creatorName}</strong></div>
                        </div>

                        <div className="space-y-2 bg-slate-50 p-3.5 rounded-xl border text-xs font-mono">
                          <div className="flex justify-between">
                            <span className="text-slate-500">Cotisation :</span>
                            <span className="font-bold text-slate-900">{circle.monthlyContribution.toLocaleString()} XOF / mois</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Membres vérifiés :</span>
                            <span className="font-bold text-emerald-800">{circle.participants.length} / {circle.totalMembers} ({spotsRemaining} place{spotsRemaining > 1 ? 's' : ''} libre{spotsRemaining > 1 ? 's' : ''})</span>
                          </div>
                          <div className="flex justify-between border-t pt-1">
                            <span className="text-emerald-700 font-sans font-semibold">Réserve Caution (1er mois) :</span>
                            <span className="font-bold text-emerald-800">{reserveFund.toLocaleString()} XOF</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Prochain Bénéficiaire :</span>
                            <span className="font-bold text-emerald-700">{circle.nextBeneficiary}</span>
                          </div>
                        </div>

                        <div className="space-y-2 pt-1">
                          <button
                            onClick={() => setSelectedTontineForParticipants(circle)}
                            className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Users className="w-3.5 h-3.5 text-slate-600" />
                            Voir les {circle.participants.length} participants & garanties vérifiées
                          </button>

                          {isAlreadyMember ? (
                            <div className="w-full py-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-center font-bold text-xs rounded-xl flex items-center justify-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Vous êtes membre vérifié de ce cercle
                            </div>
                          ) : (
                            <button 
                              onClick={() => {
                                if (!isUserEligibleForTontine) {
                                  setTontineFormError("Action refusée : Pour rejoindre une tontine, votre pièce d'identité (CNI/NINA), votre numéro de téléphone et le contact d'un proche (conjoint ou parents) doivent être renseignés et vérifiés dans votre profil.");
                                  setTimeout(() => setTontineFormError(''), 6000);
                                  setActiveTab('profile');
                                  return;
                                }

                                if (circle.participants.length >= circle.totalMembers) {
                                  setTontineFormError("Ce cercle de tontine a déjà atteint son quota maximum de participants.");
                                  setTimeout(() => setTontineFormError(''), 4000);
                                  return;
                                }

                                const newMember: TontineParticipant = {
                                  id: 'p-' + Date.now(),
                                  name: userName,
                                  phone: userPhone,
                                  docId: userDocId,
                                  emergencyContact: {
                                    name: emergencyName,
                                    relation: emergencyRelation,
                                    phone: emergencyPhone
                                  },
                                  isVerified: true,
                                  cautionPaid: true,
                                  roleTurn: circle.participants.length + 1
                                };

                                const updatedCircles = tontineCircles.map(c => {
                                  if (c.id === circle.id) {
                                    return {
                                      ...c,
                                      participants: [...c.participants, newMember],
                                      status: c.participants.length + 1 >= c.totalMembers ? ('Actif (En Cours)' as const) : c.status
                                    };
                                  }
                                  return c;
                                });

                                setTontineCircles(updatedCircles);
                                setTontineSuccessMsg(`Félicitations ${userName} ! Vous avez rejoint "${circle.name}" avec votre profil vérifié (CNI: ${userDocId}, Téléphone: ${userPhone}, Proche: ${emergencyName} - ${emergencyRelation}). Votre caution du 1er mois (${circle.monthlyContribution.toLocaleString()} XOF) a été réservée.`);
                                setTimeout(() => setTontineSuccessMsg(''), 6000);
                              }}
                              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5"
                            >
                              <ShieldCheck className="w-4 h-4" /> Rejoindre ce Cercle (Profil Vérifié)
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ==================== SECTION CRÉATION D'UNE NOUVELLE TONTINE ==================== */}
              <div className="bg-slate-50 p-6 sm:p-8 rounded-3xl border border-slate-200 space-y-6 pt-6 border-t">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    Lancement de Cercle Solidaire
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 mt-1">Créer un Nouveau Cercle de Tontine Agricole</h3>
                  <p className="text-xs text-slate-600 mt-1">
                    L'initiateur ainsi que chaque participant doivent impérativement avoir fourni et vérifié leur pièce d'identité (CNI / NINA), leur numéro de téléphone et le contact d'un proche (conjoint ou parent) dans leur profil.
                  </p>
                </div>

                {/* Statut de Vérification du Créateur */}
                {isUserEligibleForTontine ? (
                  <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-start sm:items-center gap-3">
                      <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
                      <div>
                        <span className="font-bold text-emerald-950 block">✓ Votre Profil Initiateur est 100% Vérifié & Conforme</span>
                        <span className="text-emerald-800 text-[11px]">
                          <strong>{userName}</strong> · Pièce d'Identité : <strong>{userDocId}</strong> · Téléphone : <strong>{userPhone}</strong> · Proche Garant : <strong>{emergencyName} ({emergencyRelation} - {emergencyPhone})</strong>
                        </span>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-emerald-600 text-white font-bold text-[11px] rounded-lg shrink-0 text-center">
                      Agrément Validé ✓
                    </span>
                  </div>
                ) : (
                  <div className="bg-rose-50 border border-rose-200 p-5 rounded-2xl space-y-3">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-rose-900">⛔ Création Bloquée : Votre profil doit être préalablement vérifié</h4>
                        <p className="text-xs text-rose-800 mt-0.5 leading-relaxed">
                          Pour créer une tontine agricole, vous devez avoir fourni votre pièce d'identité (CNI/NINA), votre numéro de téléphone et le contact d'un proche (conjoint ou parents) vérifié par SenePrime ML.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 text-[11px] bg-white p-3 rounded-xl border border-rose-100">
                      <span className={`flex items-center gap-1 ${userDocId ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-medium'}`}>
                        {userDocId ? '✓' : '✕'} Identité : {userDocId || 'Non fournie'}
                      </span>
                      <span className={`flex items-center gap-1 ${userPhone ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-medium'}`}>
                        {userPhone ? '✓' : '✕'} Téléphone : {userPhone || 'Non fourni'}
                      </span>
                      <span className={`flex items-center gap-1 ${(emergencyName && emergencyPhone) ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-medium'}`}>
                        {(emergencyName && emergencyPhone) ? '✓' : '✕'} Contact Proche : {emergencyName ? `${emergencyName} (${emergencyRelation})` : 'Non renseigné'}
                      </span>
                      <span className={`flex items-center gap-1 ${userApprovalStatus === 'Vérifié & Approuvé' ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-medium'}`}>
                        {userApprovalStatus === 'Vérifié & Approuvé' ? '✓' : '⏳'} Statut : {userApprovalStatus}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('profile')}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                    >
                      <UserCheck className="w-4 h-4" /> Compléter et Valider mon Profil Maintenant
                    </button>
                  </div>
                )}

                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (!isUserEligibleForTontine) {
                    setTontineFormError("Impossible de créer la tontine : Votre profil (CNI, Téléphone, Contact Proche/Conjoint) doit d'abord être complet et vérifié.");
                    setTimeout(() => setTontineFormError(''), 6000);
                    return;
                  }

                  if (!newTontineName.trim()) {
                    setTontineFormError("Veuillez donner un nom au cercle de tontine.");
                    return;
                  }

                  // Vérifier que tous les participants ont CNI, Téléphone et Proche/Conjoint/Parents
                  const creatorAsParticipant: TontineParticipant = {
                    id: 'creator-' + Date.now(),
                    name: userName,
                    phone: userPhone,
                    docId: userDocId,
                    emergencyContact: {
                      name: emergencyName,
                      relation: emergencyRelation,
                      phone: emergencyPhone
                    },
                    isVerified: true,
                    cautionPaid: true,
                    roleTurn: 1
                  };

                  const allParticipants = [creatorAsParticipant, ...creatorTontineParticipants];

                  // Validation stricte de chaque participant
                  const invalidParticipant = allParticipants.find(p => 
                    !p.name?.trim() || 
                    !p.phone?.trim() || 
                    !p.docId?.trim() || 
                    !p.emergencyContact?.name?.trim() || 
                    !p.emergencyContact?.phone?.trim()
                  );

                  if (invalidParticipant) {
                    setTontineFormError(`Le participant "${invalidParticipant.name || 'Inconnu'}" n'a pas toutes ses pièces requises (Identité CNI, Téléphone ou Contact d'un proche/conjoint/parent).`);
                    setTimeout(() => setTontineFormError(''), 6000);
                    return;
                  }

                  const newCircle: TontineCircle = {
                    id: 'ton-' + Date.now(),
                    name: newTontineName,
                    region: newTontineRegion,
                    monthlyContribution: newTontineContribution,
                    totalMembers: Math.max(newTontineMembers, allParticipants.length),
                    currentTurn: 1,
                    targetIntrants: newTontineIntrants,
                    status: allParticipants.length >= newTontineMembers ? 'Actif (En Cours)' : 'Recrutement Ouvert',
                    nextBeneficiary: userName,
                    creatorName: userName,
                    participants: allParticipants
                  };

                  setTontineCircles([newCircle, ...tontineCircles]);
                  setTontineSuccessMsg(`Le cercle de tontine "${newTontineName}" a été créé avec succès avec ${allParticipants.length} participants vérifiés (CNI, Téléphone & Contacts Proches) et caution du 1er mois séquestrée !`);
                  setNewTontineName('');
                  setTontineFormError('');
                  setTimeout(() => setTontineSuccessMsg(''), 6000);
                }} className="space-y-6">
                  
                  {/* Paramètres Principaux de la Tontine */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Nom du Cercle de Tontine *</label>
                      <input 
                        type="text" 
                        value={newTontineName} 
                        onChange={(e) => setNewTontineName(e.target.value)} 
                        placeholder="Ex: Cercle Maraîchers Biologiques de Kati" 
                        required 
                        disabled={!isUserEligibleForTontine}
                        className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl bg-white disabled:bg-slate-100 disabled:cursor-not-allowed" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Région / Zone Agricole *</label>
                      <input 
                        type="text" 
                        value={newTontineRegion} 
                        onChange={(e) => setNewTontineRegion(e.target.value)} 
                        required 
                        disabled={!isUserEligibleForTontine}
                        className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl bg-white disabled:bg-slate-100 disabled:cursor-not-allowed" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Cotisation Mensuelle par Membre (XOF) *</label>
                      <input 
                        type="number" 
                        min={5000}
                        step={5000}
                        value={newTontineContribution} 
                        onChange={(e) => setNewTontineContribution(Number(e.target.value))} 
                        required 
                        disabled={!isUserEligibleForTontine}
                        className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl bg-white disabled:bg-slate-100 disabled:cursor-not-allowed" 
                      />
                      <p className="text-[10px] text-slate-500 mt-1">Caution 1er mois mise en réserve : {(newTontineContribution * newTontineMembers).toLocaleString()} XOF</p>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre Total de Participants Ciblés *</label>
                      <input 
                        type="number" 
                        min={3}
                        max={30}
                        value={newTontineMembers} 
                        onChange={(e) => setNewTontineMembers(Number(e.target.value))} 
                        required 
                        disabled={!isUserEligibleForTontine}
                        className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl bg-white disabled:bg-slate-100 disabled:cursor-not-allowed" 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Objectif d'Intrants Communs (Semences, Engrais Bio, Matériel) *</label>
                    <input 
                      type="text" 
                      value={newTontineIntrants} 
                      onChange={(e) => setNewTontineIntrants(e.target.value)} 
                      placeholder="Ex: Semences Certifiées Maraîchage, Engrais Bio & Système Goutte-à-Goutte" 
                      required 
                      disabled={!isUserEligibleForTontine}
                      className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl bg-white disabled:bg-slate-100 disabled:cursor-not-allowed" 
                    />
                  </div>

                  {/* ==================== VÉRIFICATION DES PARTICIPANTS ==================== */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                          <Users className="w-4 h-4 text-emerald-600" />
                          Participants Inscrits & Vérification des Pièces Obligatoires
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Total : {creatorTontineParticipants.length + 1} participant(s) avec Identité (CNI), Téléphone vérifié et Contact Proche/Conjoint.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            // Ajouter un profil pré-vérifié de SenePrime ML
                            const sampleVerifiedUsers = [
                              { name: 'Ousmane Diallo', phone: '+223 71 33 55 77', docId: 'CNI-ML-992144', emergency: { name: 'Boubacar Diallo', relation: 'Père', phone: '+223 66 11 44 88' } },
                              { name: 'Fatoumata Diarra', phone: '+223 78 90 12 34', docId: 'CNI-ML-338192', emergency: { name: 'Bakary Diarra', relation: 'Frère / Sœur', phone: '+223 65 43 21 09' } },
                              { name: 'Seydou Keita', phone: '+223 79 55 44 33', docId: 'CNI-ML-441829', emergency: { name: 'Awa Keita', relation: 'Épouse / Conjoint(e)', phone: '+223 66 77 88 99' } }
                            ];
                            const available = sampleVerifiedUsers.find(s => !creatorTontineParticipants.some(p => p.name === s.name));
                            if (available) {
                              setCreatorTontineParticipants([...creatorTontineParticipants, {
                                id: 'usr-p-' + Date.now(),
                                name: available.name,
                                phone: available.phone,
                                docId: available.docId,
                                emergencyContact: available.emergency,
                                isVerified: true,
                                cautionPaid: true,
                                roleTurn: creatorTontineParticipants.length + 2
                              }]);
                            }
                          }}
                          className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold rounded-lg transition-colors flex items-center gap-1"
                        >
                          + Membre Vérifié SenePrime ML
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowAddParticipantForm(!showAddParticipantForm)}
                          className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold rounded-lg transition-colors flex items-center gap-1"
                        >
                          + Nouveau Participant
                        </button>
                      </div>
                    </div>

                    {/* Liste des participants */}
                    <div className="space-y-2.5">
                      {/* Participant #1 : Initiateur / Fondateur */}
                      <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-emerald-700 text-white font-bold text-[10px] flex items-center justify-center">1</span>
                            <span className="font-bold text-slate-900">{userName} (Vous - Initiateur)</span>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.2 rounded">Fondateur</span>
                          </div>
                          <div className="text-[11px] text-slate-600 pl-7 flex flex-wrap gap-x-3">
                            <span>📞 Téléphone : <strong>{userPhone}</strong></span>
                            <span>🪪 CNI/NINA : <strong>{userDocId}</strong></span>
                            <span>🛡️ Contact Proche : <strong>{emergencyName} ({emergencyRelation} - {emergencyPhone})</strong></span>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1 self-start md:self-center">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Pièces & Proche Vérifiés
                        </span>
                      </div>

                      {/* Autres participants */}
                      {creatorTontineParticipants.map((p, idx) => (
                        <div key={p.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-slate-800 text-white font-bold text-[10px] flex items-center justify-center">{idx + 2}</span>
                              <span className="font-bold text-slate-900">{p.name}</span>
                              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.2 rounded border border-blue-200">Tour #{idx + 2}</span>
                            </div>
                            <div className="text-[11px] text-slate-600 pl-7 flex flex-wrap gap-x-3">
                              <span>📞 Téléphone : <strong>{p.phone}</strong></span>
                              <span>🪪 CNI/NINA : <strong>{p.docId}</strong></span>
                              <span>🛡️ Proche : <strong>{p.emergencyContact.name} ({p.emergencyContact.relation} - {p.emergencyContact.phone})</strong></span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 self-end md:self-center">
                            <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Vérifié ✓
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setCreatorTontineParticipants(creatorTontineParticipants.filter(item => item.id !== p.id));
                              }}
                              className="text-slate-400 hover:text-rose-600 font-bold px-2 py-1"
                              title="Retirer ce participant"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Formulaire d'ajout d'un nouveau participant avec toutes ses pièces */}
                    {showAddParticipantForm && (
                      <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-200 space-y-3 mt-3 animate-fadeIn">
                        <div className="flex justify-between items-center">
                          <h5 className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                            <PlusCircle className="w-4 h-4 text-emerald-600" />
                            Enregistrer un Participant avec Pièces et Contact Proche Vérifiés
                          </h5>
                          <button
                            type="button"
                            onClick={() => setShowAddParticipantForm(false)}
                            className="text-slate-400 hover:text-slate-600 text-xs font-bold"
                          >
                            ✕
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Nom & Prénom *</label>
                            <input
                              type="text"
                              value={candName}
                              onChange={(e) => setCandName(e.target.value)}
                              placeholder="Ex: Adama Coulibaly"
                              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Numéro de Téléphone *</label>
                            <input
                              type="text"
                              value={candPhone}
                              onChange={(e) => setCandPhone(e.target.value)}
                              placeholder="+223 7X XX XX XX"
                              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Pièce d'Identité (CNI / NINA) *</label>
                            <input
                              type="text"
                              value={candDocId}
                              onChange={(e) => setCandDocId(e.target.value)}
                              placeholder="CNI-ML-XXXXXX"
                              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-emerald-200/50">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Nom du Proche (Conjoint ou Parent) *</label>
                            <input
                              type="text"
                              value={candEmergencyName}
                              onChange={(e) => setCandEmergencyName(e.target.value)}
                              placeholder="Ex: Hawa Coulibaly"
                              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Lien de Parenté *</label>
                            <select
                              value={candEmergencyRelation}
                              onChange={(e) => setCandEmergencyRelation(e.target.value)}
                              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                            >
                              <option value="Épouse / Conjoint(e)">Épouse / Conjoint(e)</option>
                              <option value="Père">Père</option>
                              <option value="Mère">Mère</option>
                              <option value="Frère / Sœur">Frère / Sœur</option>
                              <option value="Parent / Garant légal">Parent / Garant légal</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Téléphone du Proche *</label>
                            <input
                              type="text"
                              value={candEmergencyPhone}
                              onChange={(e) => setCandEmergencyPhone(e.target.value)}
                              placeholder="+223 6X XX XX XX"
                              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setShowAddParticipantForm(false)}
                            className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg"
                          >
                            Annuler
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (!candName.trim() || !candPhone.trim() || !candDocId.trim() || !candEmergencyName.trim() || !candEmergencyPhone.trim()) {
                                setTontineFormError("Erreur : Tous les champs (Nom, Téléphone, CNI et Contact d'un proche/conjoint/parent) sont obligatoires pour chaque participant.");
                                return;
                              }
                              setCreatorTontineParticipants([...creatorTontineParticipants, {
                                id: 'cand-' + Date.now(),
                                name: candName,
                                phone: candPhone,
                                docId: candDocId,
                                emergencyContact: {
                                  name: candEmergencyName,
                                  relation: candEmergencyRelation,
                                  phone: candEmergencyPhone
                                },
                                isVerified: true,
                                cautionPaid: true,
                                roleTurn: creatorTontineParticipants.length + 2
                              }]);
                              setCandName('');
                              setCandPhone('');
                              setCandDocId('');
                              setCandEmergencyName('');
                              setCandEmergencyPhone('');
                              setShowAddParticipantForm(false);
                              setTontineFormError('');
                            }}
                            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm"
                          >
                            Valider le Participant Vérifié
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    <div className="text-xs text-slate-500">
                      💡 La caution du 1er mois sera bloquée sur un compte séquestre pour chaque participant afin de financer sans risque le dernier mois.
                    </div>
                    <button 
                      type="submit" 
                      disabled={!isUserEligibleForTontine}
                      className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Créer & Lancer le Cercle Solidaire Halal
                    </button>
                  </div>
                </form>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* ==================== MODAL DE DÉTAILS & PHOTOS DE PROGRESSION ==================== */}
      {activeProject && detailModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 md:p-8 space-y-6 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  {activeProject.category} · {activeProject.region}
                </span>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900 mt-2">{activeProject.name}</h3>
                <p className="text-xs text-slate-500 font-medium mt-1">Porteur : <strong className="text-slate-900">{activeProject.eligibleEntity}</strong></p>
              </div>
              <button onClick={() => setDetailModalOpen(false)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold">✕</button>
            </div>

            <div className="relative h-64 rounded-2xl overflow-hidden bg-slate-100">
              <img src={activeProject.image} alt={activeProject.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              <div className="absolute top-4 right-4 bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold font-mono">
                +{activeProject.expectedRoi}% ROI
              </div>
            </div>

            <div className="bg-emerald-900 text-white p-6 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-300">
                <ShieldCheck className="w-5 h-5 text-emerald-400" /> Garantie Légale Offerte
              </div>
              <p className="text-base font-semibold text-white">{activeProject.guaranteeType}</p>
            </div>

            {/* Suivi de progression photos */}
            <div className="space-y-4 bg-slate-50 p-6 rounded-2xl border">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-600" /> Suivi Visuel de Progression (Étapes & Jalons)
              </h4>
              {photoUploadSuccess && <div className="bg-emerald-50 text-emerald-900 p-2 text-xs font-semibold">{photoUploadSuccess}</div>}
              <div className="space-y-3">
                {activeProject.milestones.map((m, mIdx) => (
                  <div key={mIdx} className="bg-white p-4 rounded-xl border space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-900">{m.month}: {m.title}</span>
                      <span className="text-[10px] px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded">Validé</span>
                    </div>
                    {m.progressPhoto && (
                      <div className="h-32 rounded-lg overflow-hidden bg-slate-100">
                        <img src={m.progressPhoto} alt={m.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="flex gap-2 pt-2">
                      <select 
                        value={milestonePhotoInput[mIdx] || activeProject.image}
                        onChange={(e) => setMilestonePhotoInput({ ...milestonePhotoInput, [mIdx]: e.target.value })}
                        className="flex-1 px-3 py-1.5 text-xs border rounded-lg bg-white"
                      >
                        <option value="/src/assets/images/sikasso_mango_plant_1793751941497.jpg">Photo Étape Sikasso</option>
                        <option value="/src/assets/images/office_du_niger_rice_1793751941001.jpg">Photo Étape Ségou</option>
                      </select>
                      <button onClick={() => handleUploadMilestonePhoto(activeProject.id, mIdx)} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg">
                        Mettre à jour
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setDetailModalOpen(false)} className="px-5 py-2.5 bg-slate-100 text-xs font-semibold rounded-xl">Fermer</button>
              <button onClick={() => { setDetailModalOpen(false); setInvestModalOpen(true); }} className="px-6 py-2.5 bg-emerald-600 text-white text-xs font-semibold rounded-xl">Investir</button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL D'INVESTISSEMENT ==================== */}
      {activeProject && investModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 space-y-6 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  {activeProject.category} · {activeProject.region}
                </span>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900 mt-2">{activeProject.name}</h3>
              </div>
              <button onClick={() => setInvestModalOpen(false)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold">✕</button>
            </div>

            {investmentSuccess ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">✓</div>
                <h4 className="text-2xl font-bold text-slate-900">Investissement Validé avec Succès !</h4>
              </div>
            ) : (
              <form onSubmit={handleConfirmInvestment} className="space-y-6">
                <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border">
                  <div>
                    <span className="text-xs text-slate-500 block">Prix d'une Part</span>
                    <span className="font-mono font-bold text-slate-900">{formatCurrency(activeProject.sharePrice)}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">ROI Cible</span>
                    <span className="font-mono font-bold text-emerald-600">+{activeProject.expectedRoi}% sur {activeProject.durationMonths} mois</span>
                  </div>
                </div>

                <div className="bg-emerald-50 border p-4 rounded-2xl space-y-1">
                  <div className="text-xs font-bold text-emerald-900">Garantie de ce Projet :</div>
                  <p className="text-xs text-emerald-950 font-medium">{activeProject.guaranteeType}</p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">Nombre de Parts à Acquérir</label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="number" 
                      min={1} 
                      max={activeProject.totalShares - activeProject.fundedShares}
                      value={sharesToBuy}
                      onChange={(e) => setSharesToBuy(Math.max(1, Number(e.target.value)))}
                      className="w-32 px-4 py-2.5 font-mono text-sm border rounded-xl"
                    />
                    <div className="text-xs text-slate-600">
                      Total : <strong className="font-mono font-bold text-slate-900">{formatCurrency(sharesToBuy * activeProject.sharePrice)}</strong>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border space-y-3">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input type="checkbox" checked={contractSigned} onChange={(e) => setContractSigned(e.target.checked)} className="rounded accent-emerald-600 w-4 h-4" />
                    Je signe électroniquement et accepte les termes du contrat et de la garantie associée.
                  </label>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setInvestModalOpen(false)} className="px-5 py-2.5 bg-slate-100 text-xs font-semibold rounded-xl">Annuler</button>
                  <button type="submit" disabled={!contractSigned} className="px-6 py-2.5 bg-emerald-600 text-white text-xs font-semibold rounded-xl shadow-sm disabled:opacity-50">
                    Finaliser l'Investissement
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODAL: PARTICIPANTS VÉRIFIÉS DE LA TONTINE ==================== */}
      {selectedTontineForParticipants && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 md:p-8 space-y-6 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start border-b pb-4">
              <div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  🤝 Registre des Participants Vérifiés & Garanties
                </span>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900 mt-2">{selectedTontineForParticipants.name}</h3>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Zone : <strong>{selectedTontineForParticipants.region}</strong> · Initiateur : <strong>{selectedTontineForParticipants.creatorName}</strong>
                </p>
              </div>
              <button 
                onClick={() => setSelectedTontineForParticipants(null)} 
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 font-bold transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Récapitulatif Financier & Séquestre */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border">
              <div>
                <span className="text-slate-500 block">Cotisation / Mois :</span>
                <span className="text-sm font-bold text-slate-900">{selectedTontineForParticipants.monthlyContribution.toLocaleString()} XOF</span>
              </div>
              <div>
                <span className="text-slate-500 block">Fonds de Réserve (Caution 1er mois) :</span>
                <span className="text-sm font-bold text-emerald-700">{(selectedTontineForParticipants.monthlyContribution * selectedTontineForParticipants.totalMembers).toLocaleString()} XOF</span>
              </div>
              <div>
                <span className="text-slate-500 block">Participants inscrits :</span>
                <span className="text-sm font-bold text-slate-900">{selectedTontineForParticipants.participants.length} / {selectedTontineForParticipants.totalMembers}</span>
              </div>
            </div>

            {/* Note d'Audit de Sécurité */}
            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-start gap-3 text-xs text-emerald-950">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Conformité SenePrime ML & Charte Halal :</strong> L'identité officielle (CNI / NINA), le numéro de téléphone et le contact direct d'un proche (conjoint ou parents) de chaque participant ci-dessous ont été préalablement fournis et certifiés par nos agents d'audit. La caution du premier mois est séquestrée pour sécuriser le dernier mois du cycle.
              </p>
            </div>

            {/* Liste Détaillée des Participants */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Liste Nominative des Membres ({selectedTontineForParticipants.participants.length})
              </h4>
              <div className="space-y-2.5">
                {selectedTontineForParticipants.participants.map((participant, index) => (
                  <div key={participant.id} className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2 hover:border-emerald-300 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">
                          {participant.roleTurn || index + 1}
                        </span>
                        <span className="text-sm font-bold text-slate-900">{participant.name}</span>
                        {index === 0 && (
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                            Fondateur
                          </span>
                        )}
                        <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          Tour de Tirage #{participant.roleTurn || index + 1}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Profil Vérifié & Caution Déposée
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs pt-1">
                      <div>
                        <span className="text-slate-500 block text-[11px]">📞 Numéro de Téléphone :</span>
                        <span className="font-mono font-semibold text-slate-900">{participant.phone}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[11px]">🪪 Pièce d'Identité :</span>
                        <span className="font-mono font-semibold text-slate-900">{participant.docId} (Vérifiée)</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[11px]">🛡️ Contact Proche (Garant) :</span>
                        <span className="font-medium text-slate-900">
                          {participant.emergencyContact.name} ({participant.emergencyContact.relation})
                        </span>
                        <div className="text-[11px] font-mono text-emerald-800">{participant.emergencyContact.phone}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t">
              <button 
                type="button" 
                onClick={() => setSelectedTontineForParticipants(null)}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
              >
                Fermer la Consultation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL DE VÉRIFICATION OTP TÉLÉPHONE DIASPORA ==================== */}
      {phoneOtpModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 space-y-6 shadow-2xl relative">
            <button 
              onClick={() => setPhoneOtpModalOpen(false)} 
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 font-bold transition-colors"
            >
              ✕
            </button>

            <div className="space-y-1.5 pr-8">
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full px-3 py-1 text-xs font-bold">
                <Smartphone className="w-3.5 h-3.5 text-emerald-600" /> Vérification Téléphonique Internationale
              </span>
              <h3 className="text-xl font-extrabold text-slate-900">
                Certification du Numéro Diaspora (OTP)
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Conformément aux normes OHADA et pour la sécurité de vos dividendes et tontines, confirmez la possession de votre ligne internationale par code OTP.
              </p>
            </div>

            {phoneVerifyStep === 'input' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pays de Résidence & Indicatif *</label>
                  <select 
                    value={phoneVerifyCountryCode} 
                    onChange={(e) => {
                      setPhoneVerifyCountryCode(e.target.value);
                      const countryMap: Record<string, string> = {
                        '+33': 'France (+33)',
                        '+1': 'USA / Canada (+1)',
                        '+34': 'Espagne (+34)',
                        '+39': 'Italie (+39)',
                        '+32': 'Belgique (+32)',
                        '+225': 'Côte d’Ivoire (+225)',
                        '+221': 'Sénégal (+221)',
                        '+223': 'Mali (+223)',
                        '+44': 'Royaume-Uni (+44)',
                        '+49': 'Allemagne (+49)'
                      };
                      setUserPhoneCountry(countryMap[e.target.value] || e.target.value);
                    }}
                    className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl bg-white font-medium"
                  >
                    <option value="+33">🇫🇷 France (+33)</option>
                    <option value="+1">🇺🇸/🇨🇦 USA & Canada (+1)</option>
                    <option value="+34">🇪🇸 Espagne (+34)</option>
                    <option value="+39">🇮🇹 Italie (+39)</option>
                    <option value="+32">🇧🇪 Belgique (+32)</option>
                    <option value="+225">🇨🇮 Côte d’Ivoire (+225)</option>
                    <option value="+221">🇸🇳 Sénégal (+221)</option>
                    <option value="+223">🇲🇱 Mali (+223)</option>
                    <option value="+44">🇬🇧 Royaume-Uni (+44)</option>
                    <option value="+49">🇩🇪 Allemagne (+49)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Numéro Mobile Personnel *</label>
                  <div className="flex gap-2">
                    <span className="px-3.5 py-2.5 bg-slate-100 border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-700 flex items-center">
                      {phoneVerifyCountryCode}
                    </span>
                    <input 
                      type="text" 
                      value={phoneVerifyNumberInput}
                      onChange={(e) => setPhoneVerifyNumberInput(e.target.value)}
                      placeholder="Ex: 6 12 34 56 78"
                      className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl font-mono text-slate-900 font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Canal de Réception Privilégié</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPhoneVerifyChannel('whatsapp')}
                      className={`p-3 rounded-2xl border text-left transition-all ${phoneVerifyChannel === 'whatsapp' ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/30' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">W</span>
                        <span className="text-xs font-bold text-slate-900">WhatsApp (Conseillé)</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">100% sans frais roaming, instantané.</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPhoneVerifyChannel('sms')}
                      className={`p-3 rounded-2xl border text-left transition-all ${phoneVerifyChannel === 'sms' ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/30' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-700 text-white flex items-center justify-center text-[10px] font-bold">SMS</span>
                        <span className="text-xs font-bold text-slate-900">SMS International</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">Réseau GSM opérateur mondial.</p>
                    </button>
                  </div>
                </div>

                <button 
                  type="button"
                  onClick={() => {
                    const cleanNum = phoneVerifyNumberInput.replace(/\s+/g, '');
                    if (cleanNum.length < 6) {
                      setPhoneOtpError('Veuillez saisir un numéro de téléphone valide.');
                      return;
                    }
                    const generated = Math.floor(100000 + Math.random() * 900000).toString();
                    const formattedCode = `${generated.slice(0, 3)}-${generated.slice(3)}`;
                    setPhoneGeneratedOtp(formattedCode);
                    setPhoneOtpInput('');
                    setPhoneOtpError('');
                    setPhoneVerifyStep('otp_sent');
                  }}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Envoyer le Code OTP ({phoneVerifyChannel === 'whatsapp' ? 'WhatsApp' : 'SMS'})
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Code expédié avec succès !
                    </span>
                    <span className="font-mono text-[10px] text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                      Canal : {phoneVerifyChannel === 'whatsapp' ? 'WhatsApp Business' : 'SMS'}
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    Un code de sécurité à 6 chiffres a été transmis au <strong className="font-mono text-slate-900">{phoneVerifyCountryCode} {phoneVerifyNumberInput}</strong>.
                  </p>
                  <div className="p-2.5 bg-white rounded-xl border border-emerald-200 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Code de test / démo automatique :</span>
                    <button 
                      type="button"
                      onClick={() => setPhoneOtpInput(phoneGeneratedOtp)}
                      className="font-mono font-black text-emerald-800 bg-emerald-100 px-2 py-1 rounded hover:bg-emerald-200 transition-colors"
                      title="Cliquer pour copier"
                    >
                      {phoneGeneratedOtp} (Insérer)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Saisir le Code OTP Reçu *</label>
                  <input 
                    type="text" 
                    value={phoneOtpInput}
                    onChange={(e) => setPhoneOtpInput(e.target.value)}
                    placeholder="Ex: 584-291 ou 584291"
                    className="w-full px-4 py-3 text-center text-lg font-mono font-black tracking-widest border border-slate-300 rounded-xl text-slate-900 bg-slate-50"
                  />
                  {phoneOtpError && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1">{phoneOtpError}</p>
                  )}
                  {phoneOtpSuccess && (
                    <p className="text-[11px] text-emerald-700 font-semibold mt-1">{phoneOtpSuccess}</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <button 
                    type="button"
                    onClick={() => setPhoneVerifyStep('input')}
                    className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                  >
                    Corriger le numéro
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      const cleanInput = phoneOtpInput.replace(/[^0-9]/g, '');
                      const cleanGen = phoneGeneratedOtp.replace(/[^0-9]/g, '');
                      if (cleanInput !== cleanGen && cleanInput.length < 6) {
                        setPhoneOtpError('Code OTP incorrect. Veuillez réessayer ou copier le code démo.');
                        return;
                      }
                      const fullNumber = `${phoneVerifyCountryCode} ${phoneVerifyNumberInput}`;
                      setUserPhone(fullNumber);
                      setUserPhoneVerified(true);
                      setUserPhoneVerifiedMethod(phoneVerifyChannel === 'whatsapp' ? 'WhatsApp Business OTP' : 'SMS International');
                      setUserPhoneVerifiedAt(new Date().toLocaleDateString('fr-FR'));
                      setPhoneOtpSuccess('Numéro vérifié et certifié avec succès !');
                      setTimeout(() => {
                        setPhoneOtpModalOpen(false);
                      }, 1200);
                    }}
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Valider et Certifier le Numéro
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <footer className="border-t border-slate-200 bg-white py-6 mt-16 mb-16 md:mb-0 text-center text-xs text-slate-500">
        <p>© 2026 SenePrime ML Agro-Invest. Opérationnel à Bamako, Sikasso, Ségou, Mopti & Koulikoro, Mali. Tous droits réservés.</p>
      </footer>

      {/* Barre d'onglets inférieure fixe pour Téléphone (Phone View Bottom Bar) */}
      <nav 
        aria-label="Navigation mobile rapide"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 py-1.5 px-2 flex items-center justify-around shadow-2xl safe-area-bottom"
      >
        <button
          onClick={() => setActiveTab('concept')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'concept' ? 'text-emerald-700 font-bold bg-emerald-50' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <span className="text-base leading-none">✨</span>
          <span className="text-[10px] mt-0.5 font-medium">Concept</span>
        </button>

        <button
          onClick={() => setActiveTab('discover')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'discover' ? 'text-emerald-700 font-bold bg-emerald-50' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Sprout className={`w-4 h-4 ${activeTab === 'discover' ? 'text-emerald-700' : 'text-slate-500'}`} />
          <span className="text-[10px] mt-0.5 font-medium">Projets</span>
        </button>

        <button
          onClick={() => setActiveTab('map')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'map' ? 'text-emerald-700 font-bold bg-emerald-50' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <MapPin className={`w-4 h-4 ${activeTab === 'map' ? 'text-emerald-700' : 'text-slate-500'}`} />
          <span className="text-[10px] mt-0.5 font-medium">GPS</span>
        </button>

        <button
          onClick={() => setActiveTab('tontine')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'tontine' ? 'text-emerald-700 font-bold bg-emerald-50' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <HandCoins className={`w-4 h-4 ${activeTab === 'tontine' ? 'text-emerald-700' : 'text-slate-500'}`} />
          <span className="text-[10px] mt-0.5 font-medium">Tontine</span>
        </button>

        <button
          onClick={() => setActiveTab('portfolio')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'portfolio' ? 'text-emerald-700 font-bold bg-emerald-50' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <BarChart3 className={`w-4 h-4 ${activeTab === 'portfolio' ? 'text-emerald-700' : 'text-slate-500'}`} />
          <span className="text-[10px] mt-0.5 font-medium">Portefeuille</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'profile' ? 'text-emerald-700 font-bold bg-emerald-50' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <UserCheck className={`w-4 h-4 ${activeTab === 'profile' ? 'text-emerald-700' : 'text-slate-500'}`} />
          <span className="text-[10px] mt-0.5 font-medium">Profil</span>
        </button>
      </nav>

      {/* Indicateur de connectivité PWA Hors-Ligne */}
      <OfflineIndicator />
    </div>
  );
}
