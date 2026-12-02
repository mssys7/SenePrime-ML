import React from 'react';
import { MapPin, Users, ShieldCheck, CheckCircle2, Navigation } from 'lucide-react';
import { CurrencyCode, Project } from '../data/types';

interface DiscoverSectionProps {
  projects: Project[];
  currency: CurrencyCode;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  formatCurrency: (amount: number) => string;
  onOpenDetail: (project: Project) => void;
  onOpenInvest: (project: Project) => void;
  onLocateOnMap: (project: Project) => void;
}

export const DiscoverSection: React.FC<DiscoverSectionProps> = ({
  projects,
  currency,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  formatCurrency,
  onOpenDetail,
  onOpenInvest,
  onLocateOnMap,
}) => {
  const filteredProjects = projects.filter((p) => {
    const matchesCat = selectedCategory === 'Tous' || p.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.region.toLowerCase().includes(q) ||
      p.location.toLowerCase().includes(q) ||
      p.eligibleEntity.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Campagnes d’Investissement Actives au Mali</h2>
          <p className="text-sm text-slate-600">
            Montants affichés en <strong className="text-emerald-700">{currency}</strong> avec conversion automatique.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <input
            type="text"
            placeholder="Rechercher par filière, région..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-3.5 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full md:w-60"
          />

          <div className="flex items-center gap-1 bg-slate-200/80 p-1 rounded-lg overflow-x-auto max-w-full">
            {['Tous', 'Agriculture', 'Aviculture', 'Pisciculture', 'Transformation'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
          <p className="text-sm font-bold text-slate-800">Aucun projet ne correspond à votre recherche.</p>
          <p className="text-xs text-slate-500">Essayez une autre région ou réinitialisez les filtres.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const fundingPercent = Math.min(100, Math.round((project.fundedShares / project.totalShares) * 100));
            const remainingShares = Math.max(0, project.totalShares - project.fundedShares);
            const isFullyFunded = remainingShares === 0;

            return (
              <div
                key={project.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative"
              >
                <div>
                  <div className="relative h-48 overflow-hidden bg-slate-100">
                    <img
                      src={project.image}
                      alt={project.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md text-white px-2.5 py-1 rounded-md text-xs font-semibold">
                      {project.category}
                    </div>
                    {isFullyFunded ? (
                      <div className="absolute top-3 left-3 bg-amber-400 text-slate-950 px-2.5 py-1 rounded-md text-[11px] font-black shadow-sm flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 100% Financé
                      </div>
                    ) : (
                      <div className="absolute top-3 left-3 bg-white/95 text-slate-900 px-2.5 py-1 rounded-md text-[10px] font-bold shadow-xs">
                        {remainingShares} parts dispo
                      </div>
                    )}
                    <div className="absolute top-3 right-3 bg-emerald-600 text-white px-2.5 py-1 rounded-md text-xs font-bold font-mono shadow-sm">
                      +{project.expectedRoi}% ROI
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-emerald-600" /> {project.region}
                        </span>
                        <span className="flex items-center gap-1 font-medium text-slate-700">
                          <Users className="w-3.5 h-3.5 text-slate-400" /> {project.investorCount} investisseurs
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 line-clamp-1">{project.name}</h3>
                      <p className="text-xs text-slate-500 font-medium">Porteur : {project.eligibleEntity}</p>
                    </div>

                    <div className="bg-emerald-50/80 border border-emerald-200/80 p-3 rounded-xl space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-900">
                        <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>Garantie Offerte :</span>
                      </div>
                      <p className="text-xs font-medium text-emerald-950 line-clamp-2 pl-5">{project.guaranteeType}</p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-slate-600">Financement ({fundingPercent}%)</span>
                        <span className="font-mono font-semibold text-slate-900">
                          {formatCurrency(project.fundedShares * project.sharePrice)}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isFullyFunded ? 'bg-amber-500' : 'bg-emerald-600'
                          }`}
                          style={{ width: `${fundingPercent}%` }}
                        />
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
                        <span
                          className={`text-xs font-sans font-semibold ${
                            project.riskLevel === 'Faible' ? 'text-emerald-600' : 'text-amber-600'
                          }`}
                        >
                          {project.riskLevel}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0 space-y-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(project)}
                      className="flex-1 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-colors text-center cursor-pointer"
                    >
                      Détails &amp; Photos
                    </button>
                    <button
                      type="button"
                      disabled={isFullyFunded}
                      onClick={() => !isFullyFunded && onOpenInvest(project)}
                      className={`flex-1 py-2.5 px-3 text-xs font-semibold rounded-xl transition-colors text-center shadow-sm ${
                        isFullyFunded
                          ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                      }`}
                    >
                      {isFullyFunded ? 'Clôturé (100%)' : 'Investir'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLocateOnMap(project)}
                    className="w-full py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5" /> Localiser la parcelle sur Google Maps
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
