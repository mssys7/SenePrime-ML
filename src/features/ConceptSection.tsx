import React from 'react';
import {
  Star,
  TrendingUp,
  ChevronRight,
  ShieldCheck,
  Repeat,
  Users,
  Globe,
  Scale,
} from 'lucide-react';
import { ProfitabilitySimulator } from '../components/ProfitabilitySimulator';
import { AppTab, CurrencyCode, Project } from '../data/types';

interface ConceptSectionProps {
  projects: Project[];
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  setActiveTab: (tab: AppTab) => void;
  formatCurrency: (amount: number) => string;
  onSimulateInvest: (projectId: string, shares: number) => void;
}

export const ConceptSection: React.FC<ConceptSectionProps> = ({
  projects,
  currency,
  setCurrency,
  setActiveTab,
  formatCurrency,
  onSimulateInvest,
}) => {
  const simulatorProjects = projects.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    sharePrice: p.sharePrice,
    expectedRoi: p.expectedRoi,
    durationMonths: p.durationMonths,
    risk: p.riskLevel,
    guarantee: p.guaranteeType,
  }));

  return (
    <div className="space-y-10 animate-fadeIn">
      {/* Grille principale : Accès aux Projets (gauche) & Mode Diaspora Plus Petit à Côté (droite) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Colonne Gauche : Accès aux Projets (Large) */}
        <div className="lg:col-span-8 relative rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 text-white p-8 md:p-10 overflow-hidden shadow-xl border border-emerald-800/40 flex flex-col justify-between">
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="relative z-10 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-white p-1 border border-emerald-400/40 shadow-md shrink-0 overflow-hidden">
                <img src="/logo.jfif" alt="SenePrime ML Logo" className="w-full h-full object-cover rounded-xl" />
              </div>
              <div className="inline-flex items-center gap-2 bg-emerald-800/80 border border-emerald-600/40 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-200 shadow-inner">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> SenePrime ML · Écosystème d&apos;Agro-Investissement au Mali
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
              Investissez dans l&apos;Agriculture &amp; l&apos;Agro-Industrie Malienne
            </h1>
            <p className="text-sm md:text-base text-emerald-100/90 font-normal leading-relaxed">
              Financement participatif sécurisé sous séquestre notarié. Accédez aux campagnes agricoles à fort rendement (Sikasso, Office du Niger, Kati, Mopti) avec traçabilité par étapes et garanties réelles.
            </p>

            {/* Tuiles d'Actions Principales */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 w-full">
              <button
                type="button"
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

              <button
                type="button"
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
                  <span>Fonds Tabarru&apos;</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </button>

              <button
                type="button"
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

              <button
                type="button"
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
                    Achat groupé d&apos;intrants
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

        {/* Colonne Droite : Mode Diaspora */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-emerald-200 p-6 shadow-md flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-3 py-1 text-xs font-bold">
                <Globe className="w-3.5 h-3.5 text-emerald-600" /> Mode Diaspora
              </span>
              <span className="text-[11px] font-mono font-semibold text-slate-500">EUR / USD / XOF</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">Investissez depuis l&apos;Étranger</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Convertissez vos devises en temps réel, gérez vos parts à distance et suivez chaque jalon agricole au Mali via des alertes dédiées.
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="text-[11px] font-semibold text-slate-700">Sélectionnez votre devise :</div>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-mono font-semibold">
              {(['XOF', 'EUR', 'USD'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`py-1.5 rounded-lg transition-colors cursor-pointer ${
                    currency === c ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('diaspora')}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              <span>Explorer l&apos;Espace Diaspora</span> <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('compliance')}
              className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-semibold rounded-xl text-[11px] border border-emerald-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5 text-emerald-700" />
              <span>Gouvernance OHADA &amp; Séquestre</span>
            </button>
          </div>
        </div>
      </div>

      {/* Indicateurs Clés */}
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

      {/* Simulateur Financier Dynamique */}
      <ProfitabilitySimulator
        projects={simulatorProjects}
        onSelectInvestment={onSimulateInvest}
        formatCurrency={formatCurrency}
      />
    </div>
  );
};
