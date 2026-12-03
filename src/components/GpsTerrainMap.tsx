import React, { useState, useEffect, useRef } from 'react';
import { 
  APIProvider, 
  Map as GoogleMap, 
  AdvancedMarker, 
  Pin, 
  InfoWindow,
  useMap
} from '@vis.gl/react-google-maps';
import { 
  MapPin, Compass, Layers, ExternalLink, TrendingUp, CheckCircle2, 
  Sprout, Award, Eye, ShieldCheck, Navigation, Sparkles, ZoomIn,
  ZoomOut, Maximize2, Minimize2, DollarSign, Calendar, User, Phone, Mail,
  Filter, Check, Copy, ChevronRight, ChevronLeft, X, Search, Share2, 
  CloudSun, MessageCircle, Sliders, Activity, Leaf
} from 'lucide-react';
import { 
  getWhatsAppShareUrl, 
  getRegionWeather, 
  calculateExpectedReturn 
} from '../utils/investmentCalc';
import { ParcelPolygonLayer } from './ParcelPolygonLayer';
import { WeatherNdviWidget } from './WeatherNdviWidget';
import { EsriWebMap } from './EsriWebMap';

export interface GpsProject {
  id: string;
  name: string;
  category: 'Agriculture' | 'Aviculture' | 'Pisciculture' | 'Transformation';
  location: string;
  region: string;
  sharePrice: number;
  totalShares?: number;
  fundedShares?: number;
  expectedRoi: number;
  durationMonths: number;
  status: string;
  description: string;
  image: string;
  gpsCoords: { lat: number; lng: number };
  manager: { name: string; role: string; phone: string; email: string };
  guaranteeType: string;
  milestones: Array<{ title: string; month: string; completed: boolean; progressPhoto?: string }>;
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

interface GpsTerrainMapProps {
  projects: GpsProject[];
  investments: UserInvestment[];
  formatCurrency: (amount: number) => string;
  onOpenProjectDetail: (project: GpsProject) => void;
  onOpenInvestModal: (project: GpsProject) => void;
  focusedProjectId?: string | null;
  focusNonce?: number;
  quotaExceeded?: boolean;
}

// Controller component to smoothly pan and zoom to coordinates
function MapController({ 
  selectedCoords, 
  targetZoom 
}: { 
  selectedCoords: { lat: number; lng: number } | null;
  targetZoom: number;
}) {
  const map = useMap();
  useEffect(() => {
    if (map && selectedCoords) {
      map.panTo(selectedCoords);
      map.setZoom(targetZoom);
    }
  }, [map, selectedCoords, targetZoom]);
  return null;
}

export const GpsTerrainMap: React.FC<GpsTerrainMapProps> = ({
  projects,
  investments,
  formatCurrency,
  onOpenProjectDetail,
  onOpenInvestModal,
  focusedProjectId = null,
  focusNonce = 0,
  quotaExceeded = false
}) => {
  // Filter mode: 'all' = all farms, 'invested' = only my investments, 'opportunities' = other open opportunities
  const [filterMode, setFilterMode] = useState<'all' | 'invested' | 'opportunities'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [mapType, setMapType] = useState<'hybrid' | 'roadmap' | 'terrain'>('hybrid');
  
  // Set of invested project IDs
  const investedProjectIds = new Set(investments.map(inv => inv.projectId));

  // Initialize selected project to the user's first investment if available, else first project
  const initialProjectId = focusedProjectId || (investments.length > 0 ? investments[0].projectId : (projects[0]?.id || null));
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(initialProjectId);
  
  // Camera control state
  const [panTarget, setPanTarget] = useState<{ lat: number; lng: number } | null>(null);
  const [targetZoom, setTargetZoom] = useState<number>(7);
  const [isCloseZoomActive, setIsCloseZoomActive] = useState<boolean>(false);
  const [coordsCopied, setCoordsCopied] = useState<boolean>(false);
  // Fullscreen state & ref
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showDrawerInFullscreen, setShowDrawerInFullscreen] = useState<boolean>(true);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState<boolean>(true);
  // Map visibility state (open immediately on GPS tab)
  const [isMapVisible, setIsMapVisible] = useState<boolean>(true);
  // Search query on map
  const [searchQuery, setSearchQuery] = useState<string>('');
  // Quick ROI simulation on parcel drawer
  const [simulatedShares, setSimulatedShares] = useState<number>(2);

  useEffect(() => {
    if (!focusedProjectId) return;
    const match = projects.find((p) => p.id === focusedProjectId);
    if (!match) return;
    setFilterMode('all');
    setSelectedCategory('Tous');
    setIsMapVisible(true);
    setShowDetailsDrawer(true);
    setSelectedProjectId(match.id);
    setPanTarget(match.gpsCoords);
    setTargetZoom(15);
    setIsCloseZoomActive(true);
  }, [focusedProjectId, focusNonce, projects]);

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      if (mapContainerRef.current?.requestFullscreen) {
        mapContainerRef.current.requestFullscreen().then(() => {
          setIsFullscreen(true);
        }).catch(() => {
          setIsFullscreen(true);
        });
      } else {
        setIsFullscreen(true);
      }
    } else {
      if (document.fullscreenElement) {
        document.exitFullscreen().then(() => {
          setIsFullscreen(false);
        }).catch(() => {
          setIsFullscreen(false);
        });
      } else {
        setIsFullscreen(false);
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      const active = !!document.fullscreenElement;
      setIsFullscreen(active);
      setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
      }, 150);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => setIsFullscreen(false));
        } else {
          setIsFullscreen(false);
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 150);
    return () => clearTimeout(timer);
  }, [isFullscreen]);

  // Filtered projects with category, investment status and search query
  const displayedProjects = projects.filter(project => {
    const isInvested = investedProjectIds.has(project.id);
    
    // Filter mode match
    if (filterMode === 'invested' && !isInvested) return false;
    if (filterMode === 'opportunities' && isInvested) return false;

    // Category match
    if (selectedCategory !== 'Tous' && project.category !== selectedCategory) return false;

    // Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const match = 
        project.name.toLowerCase().includes(q) ||
        project.region.toLowerCase().includes(q) ||
        project.location.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  const selectedProject = projects.find(p => p.id === selectedProjectId) || null;
  const selectedInvestment = selectedProject 
    ? investments.find(inv => inv.projectId === selectedProject.id) 
    : null;

  // Handler to select and center on a project with auto-scroll
  const handleSelectProject = (project: GpsProject, closeZoom = false) => {
    setIsMapVisible(true);
    setSelectedProjectId(project.id);
    setPanTarget(project.gpsCoords);
    if (closeZoom) {
      setTargetZoom(16);
      setIsCloseZoomActive(true);
      setMapType('hybrid'); // Switch to satellite imagery for close view
    } else {
      setTargetZoom(12);
      setIsCloseZoomActive(false);
    }
    // Auto-scroll to map smoothly
    setTimeout(() => {
      mapContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 120);
  };

  const handleNextProject = () => {
    if (displayedProjects.length === 0) return;
    const currentIndex = displayedProjects.findIndex(p => p.id === selectedProjectId);
    const nextIndex = (currentIndex + 1) % displayedProjects.length;
    handleSelectProject(displayedProjects[nextIndex], isCloseZoomActive);
  };

  const handlePrevProject = () => {
    if (displayedProjects.length === 0) return;
    const currentIndex = displayedProjects.findIndex(p => p.id === selectedProjectId);
    const prevIndex = (currentIndex - 1 + displayedProjects.length) % displayedProjects.length;
    handleSelectProject(displayedProjects[prevIndex], isCloseZoomActive);
  };


  // Toggle close zoom for currently selected project
  const toggleCloseZoom = () => {
    if (!selectedProject) return;
    if (isCloseZoomActive) {
      // Zoom out to regional view
      setTargetZoom(11);
      setIsCloseZoomActive(false);
      setPanTarget(selectedProject.gpsCoords);
    } else {
      // Zoom close (Level 16 - ~100m ground resolution)
      setTargetZoom(16);
      setIsCloseZoomActive(true);
      setMapType('hybrid');
      setPanTarget(selectedProject.gpsCoords);
    }
  };

  // Reset to Mali whole country view
  const handleResetCountryView = () => {
    setPanTarget({ lat: 13.5, lng: -6.5 });
    setTargetZoom(6);
    setIsCloseZoomActive(false);
  };

  const copyCoordinates = () => {
    if (!selectedProject) return;
    const text = `${selectedProject.gpsCoords.lat.toFixed(5)}, ${selectedProject.gpsCoords.lng.toFixed(5)}`;
    navigator.clipboard.writeText(text);
    setCoordsCopied(true);
    setTimeout(() => setCoordsCopied(false), 2000);
  };

  // Retrieve Google Maps API Key (optional; falls back to free Esri Hybrid when empty/quota exceeded)
  const envApiKey = (typeof process !== 'undefined' && process.env?.GOOGLE_MAPS_API_KEY) ||
    (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY ||
    '';
  const [serverApiKey, setServerApiKey] = useState<string>(envApiKey);
  useEffect(() => {
    if (envApiKey) return;
    fetch('/api/maps-key')
      .then((r) => (r.ok ? r.json() : { apiKey: '' }))
      .then((d) => {
        if (d?.apiKey) setServerApiKey(d.apiKey);
      })
      .catch(() => {});
  }, [envApiKey]);
  const apiKey = envApiKey || serverApiKey;
  const useEsriFallback = !apiKey || quotaExceeded;

  const defaultCenter = { lat: 12.8, lng: -6.5 };

  return (
    <div className="space-y-6">
      {/* ==================== BARRE DE FILTRES SUPÉRIEURE ==================== */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 md:p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full px-3 py-1 text-xs font-bold">
              <Compass className="w-3.5 h-3.5 text-emerald-600" /> Cadastre Satellitaire & Visites Virtuelles
            </div>
            <h3 className="text-xl md:text-2xl font-black text-slate-900">
              Cartographie Interactive des Investissements Agricoles
            </h3>
            <p className="text-xs text-slate-500">
              Surveillez vos fermes par satellite en haute définition ou explorez les nouvelles opportunités disponibles au Mali.
            </p>
          </div>

          {/* Sélecteur de Filtres Principaux : Mes Investissements vs Opportunités vs Tous */}
          <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 rounded-2xl">
            <button
              onClick={() => {
                setFilterMode('invested');
                const firstInv = projects.find(p => investedProjectIds.has(p.id));
                if (firstInv) handleSelectProject(firstInv, false);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                filterMode === 'invested'
                  ? 'bg-amber-400 text-slate-950 shadow-md ring-2 ring-amber-300'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-700" />
              <span>Mes Investissements ({investments.length})</span>
            </button>

            <button
              onClick={() => {
                setFilterMode('opportunities');
                const firstOpp = projects.find(p => !investedProjectIds.has(p.id));
                if (firstOpp) handleSelectProject(firstOpp, false);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                filterMode === 'opportunities'
                  ? 'bg-emerald-700 text-white shadow-md ring-2 ring-emerald-600/30'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Sprout className="w-3.5 h-3.5 text-emerald-400" />
              <span>Opportunités Disponibles ({projects.length - investments.length})</span>
            </button>

            <button
              onClick={() => setFilterMode('all')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                filterMode === 'all'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <span>Toutes les Fermes ({projects.length})</span>
            </button>
          </div>
        </div>

        {/* Barre secondaire : Type de tuile de carte & Catégorie */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
          {/* Filtre par filière agricole */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            <span className="text-slate-500 font-semibold text-[11px] flex items-center gap-1">
              <Filter className="w-3 h-3" /> Filière :
            </span>
            {['Tous', 'Agriculture', 'Aviculture', 'Pisciculture', 'Transformation'].map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap ${
                  selectedCategory === cat 
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' 
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Sélecteur de Tuiles Google Maps & Bouton Plein Écran */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-slate-500 font-medium text-[11px] flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-slate-400" /> Vue Tuile :
            </span>
            <div className="inline-flex bg-slate-100 p-0.5 rounded-lg">
              <button
                onClick={() => setMapType('hybrid')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${mapType === 'hybrid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Satellite & Relief
              </button>
              <button
                onClick={() => setMapType('terrain')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${mapType === 'terrain' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Terrain Topo
              </button>
              <button
                onClick={() => setMapType('roadmap')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${mapType === 'roadmap' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Plan Routier
              </button>
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
              title="Afficher la carte en plein écran"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-amber-400" /> : <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{isFullscreen ? 'Quitter Plein Écran' : 'Plein Écran'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowDetailsDrawer(prev => !prev)}
              className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
              title="Afficher ou masquer les détails de la parcelle"
            >
              <Eye className="w-3.5 h-3.5 text-emerald-700" />
              <span>{showDetailsDrawer ? 'Masquer Fiches' : 'Afficher Fiches'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMapVisible(prev => !prev)}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer ${
                isMapVisible 
                  ? 'bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-300' 
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
              }`}
              title="Ouvrir ou fermer la carte interactive"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{isMapVisible ? 'Fermer la Carte' : 'Ouvrir la Carte Google Maps'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ==================== BANNER QUAND LA CARTE EST MASQUÉE ==================== */}
      {!isMapVisible && (
        <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-emerald-950 text-white rounded-3xl p-8 text-center space-y-4 shadow-xl border border-emerald-800/40 animate-fadeIn">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center border border-emerald-400/30 shadow-inner">
            <Compass className="w-7 h-7 animate-spin-slow" />
          </div>
          <div className="space-y-1 max-w-lg mx-auto">
            <h4 className="text-lg md:text-xl font-extrabold tracking-tight">Carte Google Maps masquée</h4>
            <p className="text-xs text-emerald-200/80 leading-relaxed">
              La carte interactive est actuellement masquée pour un affichage épuré. Cliquez ci-dessous pour l'ouvrir immédiatement ou sélectionnez une parcelle ci-dessous.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsMapVisible(true)}
            className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-2xl shadow-lg transition-all transform hover:scale-105 inline-flex items-center gap-2 cursor-pointer"
          >
            <MapPin className="w-4 h-4 fill-slate-950 text-slate-950" />
            <span>Ouvrir la Carte Google Maps interactive</span>
          </button>
        </div>
      )}

      {/* ==================== DISPOSITION SPLIT : ONGLET GAUCHE + CARTE GOOGLE MAPS ==================== */}
      {isMapVisible && (
        <div className={`grid grid-cols-1 ${showDetailsDrawer ? 'lg:grid-cols-12' : 'lg:grid-cols-1'} gap-6 items-start transition-all duration-300 animate-fadeIn`}>
          
          {showDetailsDrawer && (
            <div className="lg:col-span-5 xl:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col max-h-[640px] sticky top-20 animate-fadeIn">
          {/* En-tête de l'onglet gauche */}
          <div className="p-3.5 bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 text-white flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <span className="font-extrabold text-xs uppercase tracking-wider block truncate">
                  {selectedInvestment ? 'Mon Investissement' : 'Fiche de la Parcelle'}
                </span>
                {displayedProjects.length > 0 && selectedProject && (
                  <span className="text-[10px] text-slate-400">
                    Parcelle {displayedProjects.findIndex(p => p.id === selectedProjectId) + 1} sur {displayedProjects.length}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {displayedProjects.length > 1 && (
                <div className="flex items-center gap-1 bg-white/10 p-0.5 rounded-lg border border-white/10">
                  <button
                    type="button"
                    onClick={handlePrevProject}
                    title="Parcelle précédente"
                    className="p-1 hover:bg-white/20 rounded transition-colors text-slate-300 hover:text-white"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextProject}
                    title="Parcelle suivante"
                    className="p-1 hover:bg-white/20 rounded transition-colors text-slate-300 hover:text-white"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {selectedProject && (
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                  selectedInvestment 
                    ? 'bg-amber-400 text-slate-950' 
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                }`}>
                  {selectedInvestment ? 'Investi' : 'Opportunité'}
                </span>
              )}

              <button
                type="button"
                onClick={() => setShowDetailsDrawer(false)}
                title="Masquer les détails (pleine carte)"
                className="p-1 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Corps de l'onglet gauche */}
          <div className="p-5 overflow-y-auto space-y-5 flex-1">
            {selectedProject ? (
              <>
                {/* Photo et Badges */}
                <div className="relative h-44 rounded-2xl overflow-hidden bg-slate-100 group shadow-inner">
                  <img 
                    src={selectedProject.image} 
                    alt={selectedProject.name} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-slate-950/80 text-white text-[10px] font-bold backdrop-blur-md border border-white/10">
                      {selectedProject.category}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-900/90 text-emerald-200 text-[10px] font-semibold backdrop-blur-md">
                      {selectedProject.region}
                    </span>
                  </div>

                  {selectedInvestment && (
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black shadow-lg flex items-center gap-1 animate-pulse">
                      <Sparkles className="w-3 h-3" />
                      {selectedInvestment.shares} Part(s) Détenue(s)
                    </div>
                  )}

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h4 className="font-extrabold text-sm leading-snug drop-shadow-md">
                      {selectedProject.name}
                    </h4>
                    <span className="text-[11px] text-emerald-200 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                      {selectedProject.location}
                    </span>
                  </div>
                </div>

                {/* Bouton de Zoom Rapproché (Niveau Parcelle) */}
                <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-emerald-700" />
                      Observation Satellite Rapprochée :
                    </span>
                    <span className="text-[10px] font-mono text-emerald-700 font-bold">
                      {isCloseZoomActive ? 'Zoom Parcelle (16x)' : 'Zoom Régional (12x)'}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={toggleCloseZoom}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm ${
                        isCloseZoomActive
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }`}
                    >
                      {isCloseZoomActive ? (
                        <>
                          <ZoomOut className="w-3.5 h-3.5" />
                          <span>Dézoomer / Vue Régionale</span>
                        </>
                      ) : (
                        <>
                          <ZoomIn className="w-3.5 h-3.5" />
                          <span>Zoomer de Près sur la Parcelle</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleResetCountryView}
                      title="Recentrer sur tout le Mali"
                      className="px-2.5 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl text-xs font-semibold"
                    >
                      Mali 🇲🇱
                    </button>
                  </div>
                </div>

                {/* Coordonnées GPS certifiées */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Relevé GPS Cadastral :</span>
                    <span className="font-mono font-bold text-slate-800 text-[11px]">
                      {selectedProject.gpsCoords.lat.toFixed(5)}°N, {Math.abs(selectedProject.gpsCoords.lng).toFixed(5)}°W
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={copyCoordinates}
                    className="p-1.5 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg text-[10px] flex items-center gap-1 transition-colors"
                    title="Copier les coordonnées GPS"
                  >
                    {coordsCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{coordsCopied ? 'Copié' : 'Copier'}</span>
                  </button>
                </div>

                {/* Météo Régionale en Direct */}
                {(() => {
                  const weather = getRegionWeather(selectedProject.region);
                  return (
                    <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-3 flex items-center justify-between text-xs shadow-2xs">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                          <CloudSun className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-slate-900 text-xs">{weather.temp}°C</span>
                            <span className="text-[11px] text-slate-600 font-medium">· {weather.condition}</span>
                          </div>
                          <span className="text-[10px] text-slate-500 block">{weather.season} · Humidité {weather.humidity}%</span>
                        </div>
                      </div>
                      <span className="text-[9px] font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full border border-amber-300/60 uppercase tracking-wide">
                        Climat
                      </span>
                    </div>
                  );
                })()}

                {/* Widget Dynamique Agro-Météo & Indice NDVI Satellite par Parcelle */}
                <WeatherNdviWidget projectId={selectedProject.id} compact />

                {/* Bloc Financier pour les Investissements Détenus */}
                {selectedInvestment ? (
                  <div className="bg-gradient-to-br from-amber-50 to-amber-100/60 border border-amber-300 p-4 rounded-2xl space-y-2.5 shadow-xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-amber-950 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        Votre Participation Active :
                      </span>
                      <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                        {selectedInvestment.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                      <div className="bg-white/80 p-2.5 rounded-xl border border-amber-200">
                        <span className="text-[10px] text-slate-500 block">Capital Détenu</span>
                        <span className="font-mono font-black text-slate-900 text-sm">
                          {formatCurrency(selectedInvestment.investedAmount)}
                        </span>
                      </div>
                      <div className="bg-white/80 p-2.5 rounded-xl border border-amber-200">
                        <span className="text-[10px] text-emerald-800 block font-medium">Retour Estimé</span>
                        <span className="font-mono font-black text-emerald-700 text-sm">
                          {formatCurrency(selectedInvestment.expectedReturn)}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Bloc Opportunité avec Simulateur ROI Intégré */
                  <div className="bg-emerald-50/70 border border-emerald-200 p-4 rounded-2xl space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-emerald-950">Opportunité d'Investissement</span>
                      <span className="text-[11px] font-mono font-bold text-emerald-700 bg-white px-2 py-0.5 rounded-lg border border-emerald-200">
                        Rendement : {selectedProject.expectedRoi}%
                      </span>
                    </div>

                    {/* Simulateur interactif de gains pour cette parcelle */}
                    <div className="bg-white p-3 rounded-xl border border-emerald-100 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-600 font-semibold flex items-center gap-1">
                          <Sliders className="w-3 h-3 text-emerald-600" /> Simuler {simulatedShares} part{simulatedShares > 1 ? 's' : ''} :
                        </span>
                        <span className="font-mono font-bold text-slate-900">
                          {formatCurrency(selectedProject.sharePrice * simulatedShares)}
                        </span>
                      </div>

                      <input 
                        type="range"
                        min="1"
                        max="10"
                        value={simulatedShares}
                        onChange={(e) => setSimulatedShares(Number(e.target.value))}
                        className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-slate-100 rounded-lg"
                      />

                      {(() => {
                        const { profit, totalReturn } = calculateExpectedReturn(
                          selectedProject.sharePrice * simulatedShares, 
                          selectedProject.expectedRoi
                        );
                        return (
                          <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100">
                            <span className="text-slate-500">Bénéfice estimé :</span>
                            <span className="font-mono font-bold text-emerald-700">
                              +{formatCurrency(profit)} (Total: {formatCurrency(totalReturn)})
                            </span>
                          </div>
                        );
                      })()}
                    </div>

                    {(() => {
                      const isFull =
                        typeof selectedProject.totalShares === 'number' &&
                        typeof selectedProject.fundedShares === 'number' &&
                        selectedProject.fundedShares >= selectedProject.totalShares;
                      return (
                        <button
                          type="button"
                          disabled={isFull}
                          onClick={() => !isFull && onOpenInvestModal(selectedProject)}
                          className={`w-full py-2.5 font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5 ${
                            isFull
                              ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                          }`}
                        >
                          <DollarSign className="w-3.5 h-3.5" />
                          {isFull ? '100% Financé' : 'Souscrire à ce Projet'}
                        </button>
                      );
                    })()}
                  </div>
                )}

                {/* Garanties & Chef de Projet */}
                <div className="space-y-2 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                    <span className="font-bold text-slate-800 flex items-center gap-1 text-[11px]">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Garantie Juridique & Foncière :
                    </span>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {selectedProject.guaranteeType}
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Chef de Projet sur Site :</span>
                      <span className="font-bold text-slate-900">{selectedProject.manager.name}</span>
                      <span className="text-slate-500 block text-[10px]">{selectedProject.manager.role}</span>
                    </div>
                    <a 
                      href={`tel:${selectedProject.manager.phone}`}
                      className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg border border-emerald-200 flex items-center gap-1 text-[10px] font-bold"
                    >
                      <Phone className="w-3 h-3" />
                      Appeler
                    </a>
                  </div>
                </div>

                {/* Boutons d'action rapides */}
                <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-100">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${selectedProject.gpsCoords.lat},${selectedProject.gpsCoords.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold rounded-xl border text-center flex items-center justify-center gap-1 transition-colors"
                    title="Itinéraire Google Maps"
                  >
                    <Navigation className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Itinéraire</span>
                  </a>

                  <a
                    href={getWhatsAppShareUrl(
                      selectedProject.name,
                      selectedProject.location,
                      selectedProject.gpsCoords.lat,
                      selectedProject.gpsCoords.lng,
                      selectedProject.sharePrice
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold rounded-xl border border-emerald-200 text-center flex items-center justify-center gap-1 transition-colors"
                    title="Partager les coordonnées sur WhatsApp"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => onOpenProjectDetail(selectedProject)}
                    className="py-2 px-2 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold rounded-xl text-center transition-colors shadow-sm flex items-center justify-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>Photos</span>
                  </button>
                </div>
              </>
            ) : (
              /* Aucun projet sélectionné : invitation */
              <div className="text-center py-12 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
                  <MapPin className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-sm text-slate-900">Sélectionnez une Ferme sur la Carte</h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                  Cliquez sur un marqueur épinglé sur la carte ou choisissez une parcelle dans la liste pour afficher ses détails cadastraux et zoomer de près.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

        {/* ==================== CONTENEUR DE LA CARTE GOOGLE MAPS ==================== */}
        <div 
          ref={mapContainerRef}
          className={
            isFullscreen 
              ? 'fixed inset-0 z-[9999] w-screen h-screen bg-slate-950 flex flex-col m-0 p-0 overflow-hidden shadow-2xl' 
              : showDetailsDrawer 
              ? 'lg:col-span-7 xl:col-span-8 bg-slate-900 rounded-3xl overflow-hidden shadow-xl border border-slate-200 relative min-h-[580px] h-[640px] w-full transition-all'
              : 'col-span-1 bg-slate-900 rounded-3xl overflow-hidden shadow-xl border border-slate-200 relative min-h-[580px] h-[720px] w-full transition-all'
          }
        >
          {/* Barre de recherche et affichage des détails style Google Maps */}
          {!isFullscreen && (
            <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 max-w-[calc(100%-64px)]">
              {!showDetailsDrawer && (
                <button
                  type="button"
                  onClick={() => setShowDetailsDrawer(true)}
                  className="px-2.5 py-1.5 bg-white/95 backdrop-blur-md text-slate-900 rounded-xl shadow-lg border border-slate-200 text-xs font-bold flex items-center gap-1 hover:bg-white transition-all cursor-pointer animate-fadeIn shrink-0"
                  title="Afficher les détails de la parcelle"
                >
                  <Eye className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden sm:inline">Détails</span>
                </button>
              )}

              {/* Recherche intégrée à la carte */}
              <div className="relative shadow-lg rounded-xl flex-1 min-w-[130px] max-w-[240px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher..."
                  className="w-full pl-7 pr-6 py-1 bg-white/95 backdrop-blur-md rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-1.5 top-1.5 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          )}
          {/* Barre supérieure en mode plein écran */}
          {isFullscreen && (
            <div className="absolute top-0 inset-x-0 z-30 bg-slate-950/90 backdrop-blur-md px-4 py-2.5 text-white flex items-center justify-between border-b border-white/10 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg overflow-hidden bg-white p-0.5 shrink-0 shadow-xs">
                    <img src="/logo.jfif" alt="Logo SenePrime ML" className="w-full h-full object-cover rounded" />
                  </div>
                  <div>
                    <span className="font-extrabold text-xs tracking-tight text-white block leading-tight">SenePrime ML</span>
                    <span className="text-[10px] text-emerald-400 font-semibold leading-tight">GPS Terrains · Plein Écran</span>
                  </div>
                </div>

                {/* Filtres rapides dans le mode plein écran */}
                <div className="hidden md:flex items-center gap-1.5 ml-3 pl-3 border-l border-white/10">
                  <span className="text-[10px] text-slate-400 mr-1 uppercase tracking-wider font-bold">Filtre :</span>
                  <button
                    onClick={() => setFilterMode('all')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors ${filterMode === 'all' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-white/10 text-slate-300 hover:bg-white/20'}`}
                  >
                    Toutes ({projects.length})
                  </button>
                  <button
                    onClick={() => setFilterMode('invested')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors ${filterMode === 'invested' ? 'bg-amber-400 text-slate-950 shadow-xs' : 'bg-white/10 text-slate-300 hover:bg-white/20'}`}
                  >
                    ⭐ Mes Investissements ({investments.length})
                  </button>
                  <button
                    onClick={() => setFilterMode('opportunities')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors ${filterMode === 'opportunities' ? 'bg-emerald-700 text-white shadow-xs' : 'bg-white/10 text-slate-300 hover:bg-white/20'}`}
                  >
                    Opportunités ({projects.length - investments.length})
                  </button>
                </div>

                {/* Tuiles dans le mode plein écran */}
                <div className="hidden sm:flex items-center gap-1 ml-2 bg-white/10 p-0.5 rounded-lg border border-white/10">
                  <button
                    onClick={() => setMapType('hybrid')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${mapType === 'hybrid' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'}`}
                  >
                    Satellite
                  </button>
                  <button
                    onClick={() => setMapType('terrain')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${mapType === 'terrain' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'}`}
                  >
                    Relief
                  </button>
                  <button
                    onClick={() => setMapType('roadmap')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${mapType === 'roadmap' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'}`}
                  >
                    Routier
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {selectedProject && (
                  <button
                    type="button"
                    onClick={() => setShowDrawerInFullscreen(prev => !prev)}
                    className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 border border-white/15"
                  >
                    <Eye className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="hidden sm:inline">{showDrawerInFullscreen ? 'Masquer Fiche' : 'Fiche Parcelle'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl text-xs font-black transition-colors flex items-center gap-1.5 shadow-md cursor-pointer"
                  title="Quitter le mode plein écran (Touche Échap)"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Quitter Plein Écran</span>
                  <span className="hidden sm:inline text-[10px] opacity-75 font-mono">[Échap]</span>
                </button>
              </div>
            </div>
          )}

          {/* Fiche flottante de la parcelle sélectionnée en mode plein écran */}
          {isFullscreen && showDrawerInFullscreen && selectedProject && (
            <div className="absolute top-16 left-4 z-20 w-80 max-h-[calc(100vh-5.5rem)] bg-slate-950/90 backdrop-blur-md rounded-2xl border border-white/15 text-white p-4 shadow-2xl overflow-y-auto space-y-3">
              <div className="flex justify-between items-start">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  selectedInvestment ? 'bg-amber-400 text-slate-950' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                }`}>
                  {selectedInvestment ? 'Mon Investissement ✓' : 'Opportunité'}
                </span>
                <button 
                  onClick={() => setShowDrawerInFullscreen(false)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg"
                  title="Masquer la fiche"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="relative h-28 rounded-xl overflow-hidden bg-slate-800">
                <img src={selectedProject.image} alt={selectedProject.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent" />
                <div className="absolute bottom-2 left-2 right-2">
                  <h4 className="font-bold text-xs leading-tight">{selectedProject.name}</h4>
                  <p className="text-[10px] text-emerald-300 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-2.5 h-2.5" /> {selectedProject.location} · {selectedProject.region}
                  </p>
                </div>
              </div>

              {selectedInvestment && (
                <div className="p-2.5 bg-amber-400/10 border border-amber-400/30 rounded-xl text-xs space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-amber-200">Parts Détenues :</span>
                    <strong className="text-amber-400 font-mono">{selectedInvestment.shares} Part(s)</strong>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-amber-200">Montant Investi :</span>
                    <strong className="text-white font-mono">{formatCurrency(selectedInvestment.investedAmount)}</strong>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={toggleCloseZoom}
                  className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-colors ${
                    isCloseZoomActive ? 'bg-amber-400 text-slate-950 hover:bg-amber-300' : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  {isCloseZoomActive ? <ZoomOut className="w-3 h-3" /> : <ZoomIn className="w-3 h-3" />}
                  <span>{isCloseZoomActive ? 'Vue Région' : 'Zoom 16x'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenProjectDetail(selectedProject)}
                  className="py-1.5 px-3 bg-white/20 hover:bg-white/30 text-white rounded-xl text-[11px] font-bold transition-colors"
                >
                  Fiche & Photos
                </button>
              </div>
            </div>
          )}

          {useEsriFallback ? (
            <EsriWebMap
              projects={displayedProjects}
              investedProjectIds={investedProjectIds}
              selectedProjectId={selectedProjectId}
              mapType={mapType}
              panTarget={panTarget}
              targetZoom={targetZoom}
              onSelectProject={(project) => handleSelectProject(project, false)}
              onResetMali={handleResetCountryView}
              onZoomSelected={toggleCloseZoom}
            />
          ) : (
            <APIProvider apiKey={apiKey} libraries={['marker']}>
              <GoogleMap
                mapId="DEMO_MAP_ID"
                defaultCenter={defaultCenter}
                defaultZoom={7}
                mapTypeId={mapType}
                gestureHandling="greedy"
                disableDefaultUI={false}
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                className="w-full h-full"
              >
              <MapController 
                selectedCoords={panTarget} 
                targetZoom={targetZoom} 
              />

              {/* Parcelles cadastrales délimitées avec géométrie polygonale */}
              <ParcelPolygonLayer
                selectedProjectId={selectedProjectId}
                investedProjectIds={investedProjectIds}
                onSelectProject={(id) => {
                  const proj = projects.find(p => p.id === id);
                  if (proj) handleSelectProject(proj, true);
                }}
              />

              {/* Marqueurs Google Maps avec AdvancedMarker */}
              {displayedProjects.map((project) => {
                const isInvested = investedProjectIds.has(project.id);
                const isSelected = selectedProjectId === project.id;

                return (
                  <AdvancedMarker
                    key={project.id}
                    position={project.gpsCoords}
                    title={`${project.name} (${project.region})`}
                    onClick={() => handleSelectProject(project, false)}
                    zIndex={isInvested ? 60 : isSelected ? 50 : 20}
                  >
                    {isInvested ? (
                      // Badge Or VIP pour les investissements de l'utilisateur
                      <div className="relative group cursor-pointer transition-transform hover:scale-110">
                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-black text-[11px] shadow-xl border-2 transition-all ${
                          isSelected 
                            ? 'bg-amber-400 text-slate-950 border-white ring-4 ring-amber-400/50 scale-105' 
                            : 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 border-white ring-2 ring-amber-500/40'
                        }`}>
                          <Sparkles className="w-3.5 h-3.5 fill-slate-950 text-slate-950" />
                          <span className="whitespace-nowrap font-sans">Mon Investissement</span>
                        </div>
                        <div className="w-2.5 h-2.5 bg-amber-500 rotate-45 mx-auto -mt-1.5 border-r border-b border-white" />
                      </div>
                    ) : (
                      // Pin moderne avec PinElement pour les opportunités
                      <div className="cursor-pointer transition-transform hover:scale-110">
                        <Pin
                          background={isSelected ? '#059669' : '#047857'}
                          borderColor="#ffffff"
                          glyphColor="#ffffff"
                          scale={isSelected ? 1.3 : 1.05}
                        >
                          <span className="text-[11px]">🌾</span>
                        </Pin>
                      </div>
                    )}
                  </AdvancedMarker>
                );
              })}

              {/* InfoWindow interactive sur le projet sélectionné */}
              {selectedProject && (
                <InfoWindow
                  position={selectedProject.gpsCoords}
                  onCloseClick={() => setSelectedProjectId(null)}
                  maxWidth={300}
                >
                  <div className="p-1 space-y-2 font-sans text-slate-900">
                    <div className="relative h-24 w-full rounded-lg overflow-hidden bg-slate-100">
                      <img 
                        src={selectedProject.image} 
                        alt={selectedProject.name} 
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-slate-950/80 text-white text-[9px] font-bold">
                        {selectedProject.category}
                      </span>
                      {investedProjectIds.has(selectedProject.id) && (
                        <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[9px] font-black shadow">
                          Investi ✓
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="font-bold text-xs text-slate-900 leading-tight">
                        {selectedProject.name}
                      </h4>
                      <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-2.5 h-2.5 text-emerald-600 shrink-0" />
                        {selectedProject.location}
                      </p>
                    </div>

                    <div className="flex gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={toggleCloseZoom}
                        className="flex-1 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-lg text-center flex items-center justify-center gap-1 shadow-sm"
                      >
                        <ZoomIn className="w-3 h-3" />
                        {isCloseZoomActive ? 'Dézoomer' : 'Zoomer de Près'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenProjectDetail(selectedProject)}
                        className="py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold rounded-lg"
                      >
                        Fiche
                      </button>
                    </div>
                  </div>
                </InfoWindow>
              )}
              </GoogleMap>
            </APIProvider>
          )}

          {/* Légende flottante */}
          <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-md p-3 rounded-2xl border border-slate-200 shadow-lg text-[11px] space-y-1.5 max-w-xs">
            <span className="font-bold text-slate-900 block text-xs">Légende Cartographique GPS :</span>
            <div className="flex items-center gap-2 text-slate-700">
              <span className="w-3 h-3 rounded-full bg-amber-400 border border-amber-600 shrink-0" />
              <span>Vos Investissements Actifs ({investments.length})</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <span className="w-3 h-3 rounded-full bg-emerald-600 border border-emerald-800 shrink-0" />
              <span>Opportunités Disponibles ({projects.length - investments.length})</span>
            </div>
          </div>

          {/* Contrôle flottant de zoom direct, plein écran et fermeture sur la carte */}
          <div className={`absolute ${isFullscreen ? 'top-16' : 'top-4'} right-4 z-20 flex flex-col gap-2`}>
            {/* Bouton pour fermer / masquer la carte */}
            {!isFullscreen && (
              <button
                type="button"
                onClick={() => setIsMapVisible(false)}
                title="Masquer la Carte Google Maps"
                className="p-2.5 bg-white/95 backdrop-blur-md text-slate-700 hover:text-rose-600 rounded-xl shadow-lg border border-slate-200 text-xs font-bold flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Bouton Plein Écran direct sur la carte */}
            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Quitter le Plein Écran (Échap)' : 'Passer la carte en Plein Écran'}
              className={`p-2.5 rounded-xl shadow-lg border text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                isFullscreen 
                  ? 'bg-amber-400 text-slate-950 border-amber-300 hover:bg-amber-300 ring-2 ring-amber-400/50' 
                  : 'bg-white/95 backdrop-blur-md text-slate-900 border-slate-200 hover:bg-white hover:text-emerald-700'
              }`}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4 text-emerald-700" />}
            </button>

            <button
              onClick={toggleCloseZoom}
              title={isCloseZoomActive ? 'Dézoomer' : 'Zoomer de près sur la parcelle'}
              className="px-3 py-2 bg-white/95 backdrop-blur-md text-slate-900 rounded-xl shadow-lg border border-slate-200 text-xs font-bold flex items-center gap-1.5 hover:bg-white transition-colors cursor-pointer"
            >
              {isCloseZoomActive ? <ZoomOut className="w-4 h-4 text-amber-600" /> : <ZoomIn className="w-4 h-4 text-emerald-600" />}
              <span className="hidden sm:inline">{isCloseZoomActive ? 'Vue Régionale' : 'Zoom Parcelle'}</span>
            </button>
            <button
              onClick={handleResetCountryView}
              title="Recentrer sur le Mali"
              className="p-2 bg-white/95 backdrop-blur-md text-slate-700 rounded-xl shadow-lg border border-slate-200 text-xs font-bold flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
            >
              🇲🇱
            </button>
          </div>

          {/* Bandeau flottant inférieur pour basculer rapidement entre parcelles */}
          {selectedProject && (!showDetailsDrawer || isFullscreen) && (
            <div className="absolute bottom-4 inset-x-0 mx-auto w-fit z-20 flex items-center gap-2 bg-slate-950/90 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/10 shadow-2xl text-white animate-fadeIn">
              <button
                type="button"
                onClick={handlePrevProject}
                className="p-1 hover:bg-white/15 rounded-lg transition-colors cursor-pointer"
                title="Parcelle précédente"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="text-center px-2">
                <span className="font-bold text-xs block leading-tight truncate max-w-[180px] sm:max-w-xs">{selectedProject.name}</span>
                <span className="text-[10px] text-emerald-400">{selectedProject.location} · {selectedProject.region}</span>
              </div>
              <button
                type="button"
                onClick={handleNextProject}
                className="p-1 hover:bg-white/15 rounded-lg transition-colors cursor-pointer"
                title="Parcelle suivante"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowDetailsDrawer(true)}
                className="ml-1 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Fiche</span>
              </button>
            </div>
          )}
        </div>
      </div>
      )}

      {/* ==================== GRILLE DES PARCELLES EN BAS AVEC SÉLECTION RAPIDE ==================== */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sprout className="w-4 h-4 text-emerald-600" />
              {filterMode === 'invested' 
                ? 'Vos Exploitations Agricoles en Gestion' 
                : filterMode === 'opportunities' 
                ? 'Nouvelles Exploitations Ouvertes à l’Investissement'
                : 'Inventaire Complet des Parcelles Géolocalisées au Mali'}
            </h4>
            <p className="text-xs text-slate-500">
              Cliquez sur une parcelle pour la centrer immédiatement sur la carte satellite.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 bg-slate-50 px-3 py-1 rounded-full border">
            {displayedProjects.length} exploitation(s) filtrée(s)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedProjects.map((project) => {
            const isInvested = investedProjectIds.has(project.id);
            const userInv = investments.find(inv => inv.projectId === project.id);
            const isSelected = selectedProjectId === project.id;

            return (
              <div 
                key={project.id}
                onClick={() => handleSelectProject(project, false)}
                className={`rounded-2xl border p-4 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  isSelected 
                    ? 'border-emerald-600 bg-emerald-50/40 ring-2 ring-emerald-500/20' 
                    : isInvested 
                    ? 'border-amber-300 bg-amber-50/20 hover:border-amber-400' 
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {project.category}
                    </span>
                    {isInvested ? (
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 flex items-center gap-1 shadow-xs">
                        <Sparkles className="w-3 h-3" /> Mon Investissement ({userInv?.shares} parts)
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {project.status}
                      </span>
                    )}
                  </div>

                  <h5 className="font-bold text-xs text-slate-900 line-clamp-1">{project.name}</h5>
                  <p className="text-[11px] text-slate-500 line-clamp-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                    {project.location} · {project.region}
                  </p>

                  <div className="text-[10px] font-mono bg-slate-50 p-1.5 rounded-lg border text-slate-600 flex justify-between">
                    <span>GPS :</span>
                    <span className="font-bold text-emerald-700">
                      {project.gpsCoords.lat.toFixed(4)}, {project.gpsCoords.lng.toFixed(4)}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectProject(project, true);
                    }}
                    className="text-emerald-700 hover:text-emerald-800 font-bold text-[11px] flex items-center gap-1 hover:underline"
                  >
                    <ZoomIn className="w-3 h-3" />
                    Zoomer de près
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenProjectDetail(project);
                    }}
                    className="text-slate-600 hover:text-slate-900 font-semibold text-[11px] flex items-center gap-0.5"
                  >
                    Détails <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
