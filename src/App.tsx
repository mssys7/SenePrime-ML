/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import {
  Sprout,
  TrendingUp,
  MapPin,
  ShieldCheck,
  BarChart3,
  Settings,
  UserCheck,
  HandCoins,
  ArrowLeft,
  Scale,
  Sun,
  Moon,
} from 'lucide-react';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { BambaraAudioGuide } from './components/BambaraAudioGuide';
import { PaymentModal, PaymentMethod } from './components/PaymentModal';
import {
  AppTab,
  CurrencyCode,
  FeasibilityAnalysis,
  PlatformUser,
  Project,
  SecondaryListing,
  ShopOrder,
  SubmittedApplication,
  TontineCircle,
  UserInvestment,
} from './data/types';
import {
  INITIAL_INVESTMENTS,
  INITIAL_PLATFORM_USERS,
  INITIAL_PROJECTS,
  INITIAL_SECONDARY_LISTINGS,
  INITIAL_SHOP_ITEMS,
  INITIAL_SUBMITTED_APPLICATIONS,
  INITIAL_TONTINE_CIRCLES,
} from './data/projectsData';
import { DEFAULT_RATES, formatAmount } from './utils/investmentCalc';
import {
  clampPurchaseShares,
  createShopOrder,
  listInvestmentOnSecondaryMarket,
  purchaseSecondaryListing,
} from './utils/portfolioActions';
import { clearPersistedDemoData, usePersistedState } from './hooks/usePersistedState';
import { WEB_DICT, WebLanguage } from './utils/i18n';

import { ConceptSection } from './features/ConceptSection';
import { DiscoverSection } from './features/DiscoverSection';
import { PortfolioSection } from './features/PortfolioSection';
import { SecondaryMarketSection } from './features/SecondaryMarketSection';
import { ShopSection } from './features/ShopSection';
import { DiasporaSection } from './features/DiasporaSection';
import { ChatSection } from './features/ChatSection';
import { ProfileSection } from './features/ProfileSection';
import { ComplianceSection } from './features/ComplianceSection';
import { InvestModal, PhoneOtpModal, ProjectDetailModal } from './features/ProjectModals';

// Lazy-loaded heavy modules (code-splitting)
const GpsTerrainMap = lazy(() =>
  import('./components/GpsTerrainMap').then((m) => ({ default: m.GpsTerrainMap }))
);
const TakafulSection = lazy(() =>
  import('./features/TakafulSection').then((m) => ({ default: m.TakafulSection }))
);
const TontineSection = lazy(() =>
  import('./features/TontineSection').then((m) => ({ default: m.TontineSection }))
);
const AdminSection = lazy(() =>
  import('./features/AdminSection').then((m) => ({ default: m.AdminSection }))
);

const ACTIVE_USER_ID = 'usr-1';
const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) || '').replace(/\/$/, '');

const isStandaloneNativeApk = () => {
  if (typeof window === 'undefined') return false;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return Boolean(cap?.isNativePlatform?.()) && !API_BASE;
};

const LazySectionFallback: React.FC = () => (
  <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-600">
    <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-700 rounded-full animate-spin" />
    <span className="text-xs font-semibold">Chargement du module en cours...</span>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('concept');
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  const activeTabRef = useRef<HTMLButtonElement>(null);
  const navScrollRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (activeTabRef.current && navScrollRef.current) {
      activeTabRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [activeTab]);

  useEffect(() => {
    const handleQuota = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  // Persisted platform state
  const [theme, setTheme] = usePersistedState<'light' | 'dark'>(
    'theme',
    typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  );

  const [lang, setLang] = usePersistedState<WebLanguage>('lang', 'fr');
  const dict = WEB_DICT[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = theme;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#020617' : '#064e3b');
    }
  }, [theme]);

  const [currency, setCurrency] = usePersistedState<CurrencyCode>('currency', 'XOF');
  const [projects, setProjects] = usePersistedState<Project[]>('projects', INITIAL_PROJECTS);
  const [myInvestments, setMyInvestments] = usePersistedState<UserInvestment[]>(
    'investments',
    INITIAL_INVESTMENTS
  );
  const [secondaryListings, setSecondaryListings] = usePersistedState<SecondaryListing[]>(
    'secondary_listings',
    INITIAL_SECONDARY_LISTINGS
  );
  const [shopOrders, setShopOrders] = usePersistedState<ShopOrder[]>('shop_orders', []);
  const [tontineCircles, setTontineCircles] = usePersistedState<TontineCircle[]>(
    'tontine_circles',
    INITIAL_TONTINE_CIRCLES
  );
  const [takafulFundTotal, setTakafulFundTotal] = usePersistedState<number>(
    'takaful_fund_total',
    1850000
  );
  const [platformUsers, setPlatformUsers] = usePersistedState<PlatformUser[]>(
    'platform_users',
    INITIAL_PLATFORM_USERS
  );
  const [submittedApplications, setSubmittedApplications] = usePersistedState<
    SubmittedApplication[]
  >('submitted_apps', INITIAL_SUBMITTED_APPLICATIONS);

  // User profile & KYC state (persisted)
  const [userRole, setUserRole] = usePersistedState<'Investisseur' | 'Promoteur'>(
    'user_role',
    'Investisseur'
  );
  const [userName, setUserName] = usePersistedState<string>('user_name', 'Mamadou Coulibaly');
  const [userEmail, setUserEmail] = usePersistedState<string>(
    'user_email',
    'mamadou.c@invest.ml'
  );
  const [userPhone, setUserPhone] = usePersistedState<string>('user_phone', '+33 6 12 34 56 78');
  const [userEntity, setUserEntity] = usePersistedState<string>(
    'user_entity',
    'Particulier / Diaspora Paris'
  );
  const [userDocId, setUserDocId] = usePersistedState<string>('user_doc_id', 'CNI-ML-8941028');
  const [userDocRccm, setUserDocRccm] = usePersistedState<string>(
    'user_doc_rccm',
    'MA-BKO-2024-A-412'
  );
  const [userApprovalStatus, setUserApprovalStatus] = usePersistedState<
    'Vérifié & Approuvé' | 'En attente de vérification'
  >('user_approval_status', 'Vérifié & Approuvé');
  const [emergencyName, setEmergencyName] = usePersistedState<string>(
    'emergency_name',
    'Fatoumata Coulibaly'
  );
  const [emergencyRelation, setEmergencyRelation] = usePersistedState<string>(
    'emergency_relation',
    'Épouse / Conjointe'
  );
  const [emergencyPhone, setEmergencyPhone] = usePersistedState<string>(
    'emergency_phone',
    '+223 66 55 44 33'
  );
  const [userPhoneVerified, setUserPhoneVerified] = usePersistedState<boolean>(
    'user_phone_verified',
    true
  );
  const [userPhoneCountry, setUserPhoneCountry] = usePersistedState<string>(
    'user_phone_country',
    'France (+33)'
  );
  const [userPhoneVerifiedMethod, setUserPhoneVerifiedMethod] = usePersistedState<string>(
    'user_phone_method',
    'WhatsApp Business OTP'
  );

  // Catalog filter & map focus states
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [focusedMapProjectId, setFocusedMapProjectId] = useState<string | null>(null);
  const [mapFocusNonce, setMapFocusNonce] = useState<number>(0);

  // Modals state
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [investModalOpen, setInvestModalOpen] = useState(false);
  const [paymentGatewayModalOpen, setPaymentGatewayModalOpen] = useState(false);
  const [paymentTargetProject, setPaymentTargetProject] = useState<Project | null>(null);
  const [paymentTargetShares, setPaymentTargetShares] = useState(1);
  const [phoneOtpModalOpen, setPhoneOtpModalOpen] = useState(false);

  const [sharesToBuy, setSharesToBuy] = useState(1);
  const [contractSigned, setContractSigned] = useState(false);

  // Feasibility audit AI state
  const [feasibilityData, setFeasibilityData] = useState<FeasibilityAnalysis | null>(null);
  const [loadingFeasibility, setLoadingFeasibility] = useState(false);

  // Milestone photo uploader
  const [milestonePhotoInput, setMilestonePhotoInput] = useState<Record<number, string>>({});
  const [photoUploadSuccess, setPhotoUploadSuccess] = useState('');

  // Takaful UI state
  const [takafulDonationAmount, setTakafulDonationAmount] = useState(5000);
  const [takafulSuccessMsg, setTakafulSuccessMsg] = useState('');
  const [takafulRoleTab, setTakafulRoleTab] = useState<'investor' | 'farmer' | 'tontine'>('investor');
  const [takafulSimCapital, setTakafulSimCapital] = useState(100000);
  const [takafulFaqOpen, setTakafulFaqOpen] = useState<number | null>(0);

  // Live Chat state
  const [chatProject, setChatProject] = useState<Project>(projects[0] || INITIAL_PROJECTS[0]);
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'model'; text: string }>>([
    {
      role: 'model',
      text: `Bonjour ! Je suis ${(projects[0] || INITIAL_PROJECTS[0]).manager.name}, ${(projects[0] || INITIAL_PROJECTS[0]).manager.role} pour le projet "${(projects[0] || INITIAL_PROJECTS[0]).name}". Comment puis-je vous accompagner aujourd'hui ?`,
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Keep chatProject synced if projects list updates
  useEffect(() => {
    const matched = projects.find((p) => p.id === chatProject.id);
    if (matched && matched !== chatProject) {
      setChatProject(matched);
    }
  }, [projects, chatProject]);

  // Helper checking if user profile is 100% verified and eligible for tontines
  const isUserEligibleForTontine = Boolean(
    userName.trim().length > 1 &&
      userPhone.trim().length > 6 &&
      userPhoneVerified &&
      userDocId.trim().length > 3 &&
      emergencyName.trim().length > 1 &&
      emergencyRelation.trim().length > 1 &&
      emergencyPhone.trim().length > 6 &&
      userApprovalStatus === 'Vérifié & Approuvé'
  );

  const formatCurrency = (amountInXof: number) =>
    formatAmount(amountInXof, currency, DEFAULT_RATES);

  const handleResetDemoData = () => {
    clearPersistedDemoData();
    setCurrency('XOF');
    setProjects(INITIAL_PROJECTS);
    setMyInvestments(INITIAL_INVESTMENTS);
    setSecondaryListings(INITIAL_SECONDARY_LISTINGS);
    setShopOrders([]);
    setTontineCircles(INITIAL_TONTINE_CIRCLES);
    setTakafulFundTotal(1850000);
    setPlatformUsers(INITIAL_PLATFORM_USERS);
    setSubmittedApplications(INITIAL_SUBMITTED_APPLICATIONS);
    setUserRole('Investisseur');
    setUserName('Mamadou Coulibaly');
    setUserEmail('mamadou.c@invest.ml');
    setUserPhone('+33 6 12 34 56 78');
    setUserEntity('Particulier / Diaspora Paris');
    setUserDocId('CNI-ML-8941028');
    setUserDocRccm('MA-BKO-2024-A-412');
    setUserApprovalStatus('Vérifié & Approuvé');
    setEmergencyName('Fatoumata Coulibaly');
    setEmergencyRelation('Épouse / Conjointe');
    setEmergencyPhone('+223 66 55 44 33');
    setUserPhoneVerified(true);
    setUserPhoneCountry('France (+33)');
    setUserPhoneVerifiedMethod('WhatsApp Business OTP');
    setChatProject(INITIAL_PROJECTS[0]);
    setChatMessages([
      {
        role: 'model',
        text: `Bonjour ! Je suis ${INITIAL_PROJECTS[0].manager.name}, ${INITIAL_PROJECTS[0].manager.role}. Comment puis-je vous accompagner aujourd'hui ?`,
      },
    ]);
  };

  // Fetch Feasibility Audit (Gemini 4 Hydrogen via server.ts with robust French fallback)
  const fetchFeasibility = async (proj: Project) => {
    setLoadingFeasibility(true);
    setFeasibilityData(null);
    try {
      if (isStandaloneNativeApk()) {
        throw new Error('Standalone offline APK mode');
      }
      const res = await fetch(`${API_BASE}/api/gemini/feasibility`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName: proj.name,
          category: proj.category,
          location: proj.location,
          cost: proj.totalCost,
          expectedRoi: proj.expectedRoi,
        }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      setFeasibilityData({
        marketDemand: data.marketDemand,
        climaticRisk: data.climaticRisk,
        operationalTimeline: data.operationalTimeline,
        financialViabilityScore: data.financialViabilityScore,
        expertRecommendation: data.expertRecommendation,
        source: 'ai',
      });
    } catch {
      setFeasibilityData({
        marketDemand: `Forte demande sous-régionale (UEMOA) portée par les grossistes de Bamako et l'agro-transformation en ${proj.region}. Contrats d'enlèvement pré-négociés.`,
        climaticRisk: `Parcelle monitorée par imagerie NDVI et encadrée sous garantie (${proj.guaranteeType}) avec couverture Takaful incluse contre les aléas climatiques.`,
        operationalTimeline: proj.milestones.slice(0, 3).map((m) => ({
          title: m.title,
          month: m.month,
        })),
        financialViabilityScore: Math.min(96, Math.round(78 + proj.expectedRoi * 0.6)),
        expertRecommendation: `Campagne structurée sur ${proj.durationMonths} mois offrant un rendement cible de +${proj.expectedRoi}% sous séquestre notarié OHADA.`,
        source: 'fallback',
      });
    } finally {
      setLoadingFeasibility(false);
    }
  };

  const handleOpenDetail = (project: Project) => {
    setActiveProject(project);
    setPhotoUploadSuccess('');
    setDetailModalOpen(true);
    fetchFeasibility(project);
  };

  const handleOpenInvest = (project: Project) => {
    if (project.fundedShares >= project.totalShares) return;
    setActiveProject(project);
    setSharesToBuy(clampPurchaseShares(1, project));
    setContractSigned(false);
    setInvestModalOpen(true);
  };

  const handleLocateProjectOnMap = (projectId: string) => {
    setFocusedMapProjectId(projectId);
    setMapFocusNonce((n) => n + 1);
    setActiveTab('map');
  };

  const handleSimulateInvest = (projectId: string, simulatedShares: number) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) {
      setActiveTab('discover');
      return;
    }
    if (target.fundedShares >= target.totalShares) {
      handleLocateProjectOnMap(target.id);
      return;
    }
    setActiveProject(target);
    setSharesToBuy(clampPurchaseShares(simulatedShares, target));
    setContractSigned(false);
    setInvestModalOpen(true);
  };

  const handleUploadMilestonePhoto = (projectId: string, milestoneIdx: number) => {
    const fallbackImg = projects.find((p) => p.id === projectId)?.image || '';
    const photoUrl = milestonePhotoInput[milestoneIdx] || fallbackImg;
    if (!photoUrl) return;

    const updated = projects.map((p) => {
      if (p.id !== projectId) return p;
      const newMilestones = [...p.milestones];
      newMilestones[milestoneIdx] = {
        ...newMilestones[milestoneIdx],
        progressPhoto: photoUrl,
        completed: true,
      };
      return { ...p, milestones: newMilestones };
    });

    setProjects(updated);
    const updatedActive = updated.find((p) => p.id === projectId) || null;
    setActiveProject(updatedActive);
    setPhotoUploadSuccess('Photo et validation du jalon enregistrées avec succès !');
    setTimeout(() => setPhotoUploadSuccess(''), 3000);
  };

  const handleOpenPaymentGateway = (project: Project, shares: number) => {
    const safeShares = clampPurchaseShares(shares, project);
    if (safeShares <= 0) return;
    setPaymentTargetProject(project);
    setPaymentTargetShares(safeShares);
    setInvestModalOpen(false);
    setPaymentGatewayModalOpen(true);
  };

  const handlePaymentSuccess = (tx: {
    projectId: string;
    shares: number;
    amount: number;
    method: PaymentMethod;
    txId: string;
  }) => {
    const proj = projects.find((p) => p.id === tx.projectId);
    if (!proj) return;

    const profit = Math.round(tx.amount * (proj.expectedRoi / 100));
    const newInv: UserInvestment = {
      id: `inv-${Date.now()}`,
      projectId: proj.id,
      projectName: proj.name,
      shares: tx.shares,
      investedAmount: tx.amount,
      expectedReturn: tx.amount + profit,
      date: new Date().toISOString().split('T')[0],
      status: 'Actif (Financement Sécurisé)',
    };

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== tx.projectId) return p;
        const nextFunded = Math.min(p.totalShares, p.fundedShares + tx.shares);
        return {
          ...p,
          fundedShares: nextFunded,
          status: nextFunded >= p.totalShares ? 'En Cours' : p.status,
          investorCount: p.investorCount + 1,
        };
      })
    );

    setMyInvestments((prev) => [newInv, ...prev]);
  };

  // Secondary Market actions
  const handleBuyListing = (listingId: string) => {
    const result = purchaseSecondaryListing({
      listingId,
      listings: secondaryListings,
      investments: myInvestments,
      projects,
    });
    if (!result.purchased) return;
    setSecondaryListings(result.nextListings);
    setMyInvestments(result.nextInvestments);
  };

  const handleSellShares = (
    investmentId: string,
    sharesToSell: number,
    askingPricePerShare: number
  ) => {
    const result = listInvestmentOnSecondaryMarket({
      investmentId,
      sharesToSell,
      askingPricePerShare,
      sellerName: `${userName} (${userPhoneCountry.split(' ')[0]})`,
      sellerRegion: userEntity,
      investments: myInvestments,
      listings: secondaryListings,
    });
    if (!result.createdListing) return;
    setMyInvestments(result.nextInvestments);
    setSecondaryListings(result.nextListings);
  };

  // Bio Shop action
  const handlePlaceShopOrder = (
    item: (typeof INITIAL_SHOP_ITEMS)[number],
    quantity: number,
    deliveryMode: 'retrait_bamako' | 'livraison_proche'
  ) => {
    const order = createShopOrder({ item, quantity, deliveryMode });
    setShopOrders((prev) => [order, ...prev]);
  };

  // Takaful contribution action
  const handleContributeTakaful = () => {
    if (takafulDonationAmount <= 0) return;
    setTakafulFundTotal((prev) => prev + takafulDonationAmount);
    setTakafulSuccessMsg(
      `Contribution Tabarru' de ${formatCurrency(takafulDonationAmount)} ajoutée au Fonds Mutualiste Takaful.`
    );
    setTimeout(() => setTakafulSuccessMsg(''), 4000);
  };

  // Live Chat actions
  const handleSelectChatProject = (proj: Project) => {
    setChatProject(proj);
    setChatMessages([
      {
        role: 'model',
        text: `Bonjour ! Vous parlez maintenant avec ${proj.manager.name} (${proj.manager.role}) pour "${proj.name}" à ${proj.region}. Posez vos questions sur l'exploitation ou les garanties.`,
      },
    ]);
  };

  const handleSendChatMessage = async (customText?: string) => {
    const textToSend = (customText ?? chatInput).trim();
    if (!textToSend || chatLoading) return;

    const newHistory = [...chatMessages, { role: 'user' as const, text: textToSend }];
    setChatMessages(newHistory);
    if (!customText) setChatInput('');
    setChatLoading(true);

    try {
      if (isStandaloneNativeApk()) {
        throw new Error('Standalone offline APK mode');
      }
      const res = await fetch(`${API_BASE}/api/gemini/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          projectContext: {
            name: chatProject.name,
            location: chatProject.location,
            category: chatProject.category,
          },
          history: chatMessages,
        }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (!data.reply) throw new Error('Réponse vide');
      setChatMessages([...newHistory, { role: 'model', text: data.reply }]);
    } catch {
      setChatMessages([
        ...newHistory,
        {
          role: 'model',
          text: `Merci pour votre message concernant "${chatProject.name}". Je supervise actuellement les opérations sur place en ${chatProject.region} sous garantie (${chatProject.guaranteeType}). Les jalons progressent conformément au calendrier.`,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // Profile <-> Admin KYC synchronization
  const handleSubmitProfileForKyc = () => {
    setUserApprovalStatus('En attente de vérification');
    const todayIso = new Date().toISOString().split('T')[0];

    setPlatformUsers((prev) => {
      const exists = prev.some((u) => u.id === ACTIVE_USER_ID);
      if (exists) {
        return prev.map((u) =>
          u.id === ACTIVE_USER_ID
            ? {
                ...u,
                name: userName,
                role: userRole,
                email: userEmail,
                entity: userEntity,
                docNumber: userDocId,
                phone: userPhone,
                phoneVerified: userPhoneVerified,
                phoneCountry: userPhoneCountry,
                phoneMethod: userPhoneVerifiedMethod,
                status: 'En attente de vérification',
                date: todayIso,
              }
            : u
        );
      }
      return [
        {
          id: ACTIVE_USER_ID,
          name: userName,
          role: userRole,
          email: userEmail,
          entity: userEntity,
          docNumber: userDocId,
          phone: userPhone,
          phoneVerified: userPhoneVerified,
          phoneCountry: userPhoneCountry,
          phoneMethod: userPhoneVerifiedMethod,
          status: 'En attente de vérification',
          date: todayIso,
        },
        ...prev,
      ];
    });
  };

  const handleVerifyUserPhoneFromAdmin = (userId: string) => {
    setPlatformUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, phoneVerified: true, phoneMethod: 'WhatsApp OTP Certifié' } : u
      )
    );
    if (userId === ACTIVE_USER_ID) {
      setUserPhoneVerified(true);
      setUserPhoneVerifiedMethod('WhatsApp OTP Certifié');
    }
  };

  const handleApproveUserFromAdmin = (userId: string) => {
    setPlatformUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              status: 'Vérifié & Approuvé',
              phoneVerified: true,
              phoneMethod: u.phoneVerified ? u.phoneMethod : 'WhatsApp OTP Certifié',
            }
          : u
      )
    );
    if (userId === ACTIVE_USER_ID) {
      setUserApprovalStatus('Vérifié & Approuvé');
      setUserPhoneVerified(true);
    }
  };

  const handlePhoneOtpVerified = (fullNumber: string, countryLabel: string, methodLabel: string) => {
    setUserPhone(fullNumber);
    setUserPhoneCountry(countryLabel);
    setUserPhoneVerified(true);
    setUserPhoneVerifiedMethod(methodLabel);

    setPlatformUsers((prev) =>
      prev.map((u) =>
        u.id === ACTIVE_USER_ID
          ? {
              ...u,
              phone: fullNumber,
              phoneCountry: countryLabel,
              phoneVerified: true,
              phoneMethod: methodLabel,
            }
          : u
      )
    );
  };

  const handleApproveApplication = (appId: string) => {
    setSubmittedApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: 'Conforme & Validé' } : a))
    );
  };

  const handleAddProjectFromAdmin = (newProj: Project) => {
    setProjects((prev) => [newProj, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-emerald-500 selection:text-white overflow-x-hidden w-full max-w-full transition-colors duration-200">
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
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          {dict.escrowBanner}
        </span>
      </div>

      {/* Barre de Navigation Supérieure */}
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-2xs">
        {/* Rangée 1 : Logo & Actions Rapides */}
        <div className="px-2 sm:px-6 py-1.5 sm:py-2.5 flex items-center justify-between gap-1 sm:gap-3 w-full">
          <button
            type="button"
            onClick={() => setActiveTab('concept')}
            className="flex items-center gap-1.5 sm:gap-2.5 shrink min-w-0 cursor-pointer text-left"
          >
            <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-xs border border-emerald-100 shrink-0 bg-white flex items-center justify-center p-0.5">
              <img
                src="/logo.jfif"
                alt="SenePrime ML Logo"
                className="w-full h-full object-cover rounded-lg"
              />
            </div>
            <div className="min-w-0">
              <span className="text-xs sm:text-lg font-black tracking-tight text-slate-900 dark:text-white block leading-tight truncate">
                SenePrime <span className="text-emerald-700 dark:text-emerald-400">ML</span>
              </span>
              <span className="hidden sm:block text-[9px] sm:text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold tracking-wide uppercase">
                {dict.tagline}
              </span>
            </div>
          </button>

          {/* Actions Droite */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {activeTab !== 'concept' && (
              <button
                type="button"
                onClick={() => setActiveTab('concept')}
                className="p-1.5 sm:px-2.5 sm:py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 text-slate-700 text-[10px] sm:text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1 shrink-0 cursor-pointer"
                title={dict.back}
              >
                <ArrowLeft className="w-3.5 h-3.5" /> <span className="hidden md:inline">{dict.back}</span>
              </button>
            )}

            <div className="hidden lg:flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-xs font-mono font-semibold">
              {(['XOF', 'EUR', 'USD'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                    currency === c
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'fr' ? 'en' : 'fr'))}
              aria-label="Changer de langue / Switch language"
              className="px-2 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-[10px] sm:text-xs font-mono font-extrabold rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              {lang === 'fr' ? 'FR' : 'EN'}
            </button>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? dict.lightMode : dict.darkMode}
              aria-pressed={theme === 'dark'}
              title={theme === 'dark' ? dict.lightMode : dict.darkMode}
              className="p-1.5 sm:px-2.5 sm:py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300 border border-slate-200 dark:border-slate-700 text-[10px] sm:text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-1 cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-slate-700 shrink-0" />
              )}
              <span className="hidden lg:inline">{theme === 'dark' ? dict.lightMode : dict.darkMode}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`p-1.5 sm:px-3 sm:py-2 text-[10px] sm:text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-1 cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-emerald-700 text-white ring-2 ring-emerald-500'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
              }`}
              title={dict.profile}
            >
              <UserCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{dict.profile}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`p-1.5 sm:px-3 sm:py-2 text-[10px] sm:text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center justify-center gap-1 cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-slate-900 text-white ring-2 ring-emerald-500'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
              title={dict.admin}
            >
              <Settings className="w-3.5 h-3.5 shrink-0" /> <span className="hidden sm:inline">{dict.admin}</span>
            </button>

            <PWAInstallButton compact />

            <button
              type="button"
              onClick={() => setActiveTab('discover')}
              className="px-2 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors shadow-xs whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer"
              title={dict.exploreProjects}
            >
              <TrendingUp className="w-3.5 h-3.5 shrink-0" /> <span>{lang === 'en' ? 'Invest' : 'Investir'}</span>
            </button>
          </div>
        </div>

        {/* Rangée 2 : Barre d'onglets */}
        <div className="w-full bg-slate-50/95 dark:bg-slate-900/95 border-t border-slate-200/80 dark:border-slate-800 px-2 sm:px-6 py-1.5 shadow-xs overflow-hidden">
          <nav
            ref={navScrollRef}
            className="flex items-center gap-1.5 sm:gap-2 p-1 bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-x-auto min-w-0 w-full scrollbar-none shadow-inner scroll-smooth"
          >
            <button
              type="button"
              ref={activeTab === 'concept' ? activeTabRef : undefined}
              onClick={() => setActiveTab('concept')}
              className={`hidden lg:flex px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 items-center gap-1.5 transition-all duration-150 cursor-pointer ${
                activeTab === 'concept'
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800'
              }`}
            >
              <span>✨</span> <span>{dict.tabs.concept}</span>
            </button>
            <button
              type="button"
              ref={activeTab === 'discover' ? activeTabRef : undefined}
              onClick={() => setActiveTab('discover')}
              className={`hidden lg:flex px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 items-center gap-1.5 transition-all duration-150 cursor-pointer ${
                activeTab === 'discover'
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800'
              }`}
            >
              <span>🌱</span> <span>{dict.tabs.discover}</span>
            </button>
            <button
              type="button"
              ref={activeTab === 'diaspora' ? activeTabRef : undefined}
              onClick={() => setActiveTab('diaspora')}
              className={`px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all duration-150 cursor-pointer ${
                activeTab === 'diaspora'
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800'
              }`}
            >
              <span>🌍</span> <span>{dict.tabs.diaspora}</span>
            </button>
            <button
              type="button"
              ref={activeTab === 'secondary' ? activeTabRef : undefined}
              onClick={() => setActiveTab('secondary')}
              className={`px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all duration-150 cursor-pointer ${
                activeTab === 'secondary'
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800'
              }`}
            >
              <span>🔄</span> <span>{dict.tabs.secondary}</span>
            </button>
            <button
              type="button"
              ref={activeTab === 'takaful' ? activeTabRef : undefined}
              onClick={() => setActiveTab('takaful')}
              className={`px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all duration-150 cursor-pointer ${
                activeTab === 'takaful'
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800'
              }`}
            >
              <span>☪️</span> <span>{dict.tabs.takaful}</span>
            </button>
            <button
              type="button"
              ref={activeTab === 'tontine' ? activeTabRef : undefined}
              onClick={() => setActiveTab('tontine')}
              className={`hidden lg:flex px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 items-center gap-1.5 transition-all duration-150 cursor-pointer ${
                activeTab === 'tontine'
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800'
              }`}
            >
              <span>🤝</span> <span>{dict.tabs.tontine}</span>
            </button>
            <button
              type="button"
              ref={activeTab === 'shop' ? activeTabRef : undefined}
              onClick={() => setActiveTab('shop')}
              className={`px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all duration-150 cursor-pointer ${
                activeTab === 'shop'
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800'
              }`}
            >
              <span>🛒</span> <span>{dict.tabs.shop}</span>
            </button>
            <button
              type="button"
              ref={activeTab === 'portfolio' ? activeTabRef : undefined}
              onClick={() => setActiveTab('portfolio')}
              className={`hidden lg:flex px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 items-center gap-1.5 transition-all duration-150 cursor-pointer ${
                activeTab === 'portfolio'
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800'
              }`}
            >
              <span>💼</span> <span>{dict.tabs.portfolio}</span>
            </button>
            <button
              type="button"
              ref={activeTab === 'map' ? activeTabRef : undefined}
              onClick={() => setActiveTab('map')}
              className={`hidden lg:flex px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 items-center gap-1.5 transition-all duration-150 cursor-pointer ${
                activeTab === 'map'
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800'
              }`}
            >
              <span>📍</span> <span>{dict.tabs.map}</span>
            </button>
            <button
              type="button"
              ref={activeTab === 'chat' ? activeTabRef : undefined}
              onClick={() => setActiveTab('chat')}
              className={`px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all duration-150 cursor-pointer ${
                activeTab === 'chat'
                  ? 'bg-emerald-700 text-white font-bold shadow-xs shadow-emerald-900/25 ring-1 ring-emerald-800'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800'
              }`}
            >
              <span>💬</span> <span>{dict.tabs.chat}</span>
            </button>
            <button
              type="button"
              ref={activeTab === 'admin' ? activeTabRef : undefined}
              onClick={() => setActiveTab('admin')}
              className={`hidden lg:flex px-3 py-1.5 text-xs rounded-xl font-medium whitespace-nowrap shrink-0 items-center gap-1.5 transition-all duration-150 cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-slate-900 text-white font-bold ring-2 ring-emerald-500 shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800'
              }`}
            >
              <Settings className="w-3.5 h-3.5" /> <span>{dict.tabs.admin}</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Contenu Principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8">
        {activeTab === 'concept' && (
          <ConceptSection
            projects={projects}
            currency={currency}
            lang={lang}
            setCurrency={setCurrency}
            setActiveTab={setActiveTab}
            formatCurrency={formatCurrency}
            onSimulateInvest={handleSimulateInvest}
          />
        )}

        {activeTab === 'discover' && (
          <DiscoverSection
            projects={projects}
            currency={currency}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            formatCurrency={formatCurrency}
            onOpenDetail={handleOpenDetail}
            onOpenInvest={handleOpenInvest}
            onLocateOnMap={(proj) => handleLocateProjectOnMap(proj.id)}
          />
        )}

        {activeTab === 'portfolio' && (
          <PortfolioSection
            myInvestments={myInvestments}
            projects={projects}
            currency={currency}
            investorName={userName}
            investorDocId={userDocId}
            formatCurrency={formatCurrency}
            onBack={() => setActiveTab('concept')}
            onLocateProject={handleLocateProjectOnMap}
            onGoToSecondaryMarket={() => setActiveTab('secondary')}
          />
        )}

        {activeTab === 'secondary' && (
          <SecondaryMarketSection
            secondaryListings={secondaryListings}
            myInvestments={myInvestments}
            sellerName={`${userName} (${userPhoneCountry.split(' ')[0]})`}
            sellerRegion={userEntity}
            formatCurrency={formatCurrency}
            onBuyListing={handleBuyListing}
            onSellShares={handleSellShares}
            onBack={() => setActiveTab('concept')}
          />
        )}

        {activeTab === 'shop' && (
          <ShopSection
            shopItems={INITIAL_SHOP_ITEMS}
            shopOrders={shopOrders}
            formatCurrency={formatCurrency}
            onPlaceOrder={handlePlaceShopOrder}
            onBack={() => setActiveTab('concept')}
          />
        )}

        {activeTab === 'diaspora' && (
          <DiasporaSection
            userPhone={userPhone}
            userPhoneVerified={userPhoneVerified}
            userPhoneVerifiedMethod={userPhoneVerifiedMethod}
            userPhoneCountry={userPhoneCountry}
            onOpenOtpModal={() => setPhoneOtpModalOpen(true)}
            onJoinSikassoSyndicate={() => {
              const sikasso = projects.find((p) => p.id === 'proj-1') || projects[0];
              setActiveTab('discover');
              if (sikasso) handleOpenInvest(sikasso);
            }}
            onLocateOfficeDuNiger={() => handleLocateProjectOnMap('proj-2')}
            onBackConcept={() => setActiveTab('concept')}
            onExploreDiscover={() => setActiveTab('discover')}
          />
        )}

        {activeTab === 'chat' && (
          <ChatSection
            projects={projects}
            chatProject={chatProject}
            onSelectChatProject={handleSelectChatProject}
            chatMessages={chatMessages}
            chatInput={chatInput}
            setChatInput={setChatInput}
            chatLoading={chatLoading}
            onSendMessage={handleSendChatMessage}
            onBack={() => setActiveTab('concept')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileSection
            userRole={userRole}
            setUserRole={setUserRole}
            userName={userName}
            setUserName={setUserName}
            userEmail={userEmail}
            setUserEmail={setUserEmail}
            userPhone={userPhone}
            setUserPhone={setUserPhone}
            userEntity={userEntity}
            setUserEntity={setUserEntity}
            userDocId={userDocId}
            setUserDocId={setUserDocId}
            userDocRccm={userDocRccm}
            setUserDocRccm={setUserDocRccm}
            userApprovalStatus={userApprovalStatus}
            emergencyName={emergencyName}
            setEmergencyName={setEmergencyName}
            emergencyRelation={emergencyRelation}
            setEmergencyRelation={setEmergencyRelation}
            emergencyPhone={emergencyPhone}
            setEmergencyPhone={setEmergencyPhone}
            userPhoneVerified={userPhoneVerified}
            setUserPhoneVerified={setUserPhoneVerified}
            userPhoneCountry={userPhoneCountry}
            userPhoneVerifiedMethod={userPhoneVerifiedMethod}
            isUserEligibleForTontine={isUserEligibleForTontine}
            onOpenOtpModal={() => setPhoneOtpModalOpen(true)}
            onSubmitProfileForKyc={handleSubmitProfileForKyc}
            onBack={() => setActiveTab('concept')}
          />
        )}

        {activeTab === 'compliance' && (
          <ComplianceSection onBack={() => setActiveTab('concept')} />
        )}

        {activeTab === 'takaful' && (
          <Suspense fallback={<LazySectionFallback />}>
            <TakafulSection
              takafulFundTotal={takafulFundTotal}
              takafulDonationAmount={takafulDonationAmount}
              setTakafulDonationAmount={setTakafulDonationAmount}
              takafulSuccessMsg={takafulSuccessMsg}
              onContributeTakaful={handleContributeTakaful}
              takafulRoleTab={takafulRoleTab}
              setTakafulRoleTab={setTakafulRoleTab}
              takafulSimCapital={takafulSimCapital}
              setTakafulSimCapital={setTakafulSimCapital}
              takafulFaqOpen={takafulFaqOpen}
              setTakafulFaqOpen={setTakafulFaqOpen}
              formatCurrency={formatCurrency}
              onBack={() => setActiveTab('concept')}
            />
          </Suspense>
        )}

        {activeTab === 'tontine' && (
          <Suspense fallback={<LazySectionFallback />}>
            <TontineSection
              tontineCircles={tontineCircles}
              setTontineCircles={setTontineCircles}
              isUserEligibleForTontine={isUserEligibleForTontine}
              userName={userName}
              userPhone={userPhone}
              userDocId={userDocId}
              emergencyName={emergencyName}
              emergencyRelation={emergencyRelation}
              emergencyPhone={emergencyPhone}
              userApprovalStatus={userApprovalStatus}
              onGoToProfile={() => setActiveTab('profile')}
              onBack={() => setActiveTab('concept')}
            />
          </Suspense>
        )}

        {activeTab === 'map' && (
          <Suspense fallback={<LazySectionFallback />}>
            <GpsTerrainMap
              projects={projects}
              investments={myInvestments}
              formatCurrency={formatCurrency}
              focusedProjectId={focusedMapProjectId}
              focusNonce={mapFocusNonce}
              quotaExceeded={gmpQuotaExceeded}
              onOpenProjectDetail={(gpsProj) => {
                const full = projects.find((p) => p.id === gpsProj.id);
                if (full) handleOpenDetail(full);
              }}
              onOpenInvestModal={(gpsProj) => {
                const full = projects.find((p) => p.id === gpsProj.id);
                if (full) handleOpenInvest(full);
              }}
            />
          </Suspense>
        )}

        {activeTab === 'admin' && (
          <Suspense fallback={<LazySectionFallback />}>
            <AdminSection
              projects={projects}
              onAddProject={handleAddProjectFromAdmin}
              submittedApplications={submittedApplications}
              onApproveApplication={handleApproveApplication}
              platformUsers={platformUsers}
              onVerifyUserPhone={handleVerifyUserPhoneFromAdmin}
              onApproveUser={handleApproveUserFromAdmin}
              takafulFundTotal={takafulFundTotal}
              formatCurrency={formatCurrency}
              onResetDemoData={handleResetDemoData}
              onBack={() => setActiveTab('concept')}
            />
          </Suspense>
        )}
      </main>

      {/* Modals Globales Accessibles */}
      <ProjectDetailModal
        project={activeProject}
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        feasibilityData={feasibilityData}
        loadingFeasibility={loadingFeasibility}
        milestonePhotoInput={milestonePhotoInput}
        setMilestonePhotoInput={setMilestonePhotoInput}
        photoUploadSuccess={photoUploadSuccess}
        onUploadMilestonePhoto={handleUploadMilestonePhoto}
        onLocateOnMap={(proj) => handleLocateProjectOnMap(proj.id)}
        onOpenInvest={handleOpenInvest}
      />

      <InvestModal
        project={activeProject}
        isOpen={investModalOpen}
        onClose={() => setInvestModalOpen(false)}
        sharesToBuy={sharesToBuy}
        setSharesToBuy={setSharesToBuy}
        contractSigned={contractSigned}
        setContractSigned={setContractSigned}
        formatCurrency={formatCurrency}
        onProceedToPayment={handleOpenPaymentGateway}
      />

      {paymentTargetProject && (
        <PaymentModal
          isOpen={paymentGatewayModalOpen}
          onClose={() => setPaymentGatewayModalOpen(false)}
          projectName={paymentTargetProject.name}
          projectId={paymentTargetProject.id}
          shares={paymentTargetShares}
          sharePrice={paymentTargetProject.sharePrice}
          currency={currency}
          formatCurrency={formatCurrency}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      <PhoneOtpModal
        isOpen={phoneOtpModalOpen}
        onClose={() => setPhoneOtpModalOpen(false)}
        onVerified={handlePhoneOtpVerified}
      />

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-6 mt-16 mb-16 md:mb-0 text-center text-xs text-slate-500 dark:text-slate-400 px-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            © 2026 SenePrime ML Agro-Invest. {lang === 'en' ? 'Operating in Bamako, Sikasso, Segou, Mopti & Koulikoro, Mali.' : 'Opérationnel à Bamako, Sikasso, Ségou, Mopti & Koulikoro, Mali.'}
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('compliance')}
            className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 font-semibold underline cursor-pointer"
          >
            <Scale className="w-3.5 h-3.5" /> {lang === 'en' ? 'OHADA Legal Guide, Escrow & Sharia Compliance' : 'Guide Juridique OHADA, Séquestre & Conformité Charia'}
          </button>
        </div>
      </footer>

      {/* Barre d'onglets inférieure fixe pour Téléphone */}
      <nav
        aria-label={lang === 'en' ? 'Quick mobile navigation' : 'Navigation mobile rapide'}
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 py-1.5 px-2 flex items-center justify-around shadow-2xl safe-area-bottom"
      >
        <button
          type="button"
          onClick={() => setActiveTab('concept')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'concept' ? 'text-emerald-700 font-bold bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <span className="text-base leading-none">✨</span>
          <span className="text-[10px] mt-0.5 font-medium">Concept</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('discover')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'discover' ? 'text-emerald-700 font-bold bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Sprout className={`w-4 h-4 ${activeTab === 'discover' ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`} />
          <span className="text-[10px] mt-0.5 font-medium">{dict.tabs.discover}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('map')}
          className={`relative flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'map' ? 'text-emerald-700 font-bold bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <div className="relative">
            <MapPin className={`w-4 h-4 ${activeTab === 'map' ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`} />
            <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
          </div>
          <span className="text-[10px] mt-0.5 font-medium">GPS</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tontine')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'tontine' ? 'text-emerald-700 font-bold bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <HandCoins className={`w-4 h-4 ${activeTab === 'tontine' ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`} />
          <span className="text-[10px] mt-0.5 font-medium">{dict.tabs.tontine}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('portfolio')}
          className={`relative flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'portfolio' ? 'text-emerald-700 font-bold bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <div className="relative">
            <BarChart3 className={`w-4 h-4 ${activeTab === 'portfolio' ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`} />
            {myInvestments.length > 0 && (
              <span className="absolute -top-1 -right-2 px-1 min-w-[14px] h-3.5 bg-amber-400 text-slate-950 text-[9px] font-black rounded-full flex items-center justify-center shadow-2xs">
                {myInvestments.length}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-0.5 font-medium">{dict.tabs.portfolio}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
            activeTab === 'profile' ? 'text-emerald-700 font-bold bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <UserCheck className={`w-4 h-4 ${activeTab === 'profile' ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`} />
          <span className="text-[10px] mt-0.5 font-medium">{lang === 'en' ? 'Profile' : 'Profil'}</span>
        </button>
      </nav>

      {/* Guide Audio Bambara & Français + Indicateur PWA Hors-Ligne */}
      <BambaraAudioGuide />
      <OfflineIndicator />
    </div>
  );
}
