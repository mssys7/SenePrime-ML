import React, { useState } from 'react';
import { 
  TrendingUp, DollarSign, Calculator, ArrowUpRight, 
  ShieldCheck, Sparkles, Building2, HelpCircle, CheckCircle2 
} from 'lucide-react';

import { DEFAULT_RATES } from '../utils/investmentCalc';

interface ProjectYield {
  id: string;
  name: string;
  category: string;
  sharePrice: number;
  expectedRoi: number; // %
  durationMonths: number;
  risk: string;
  guarantee: string;
}

interface ProfitabilitySimulatorProps {
  projects: ProjectYield[];
  onSelectInvestment: (projectId: string, shares: number) => void;
  formatCurrency: (amount: number) => string;
}

export const ProfitabilitySimulator: React.FC<ProfitabilitySimulatorProps> = ({
  projects,
  onSelectInvestment,
  formatCurrency
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || 'proj-1');
  const [investmentAmount, setInvestmentAmount] = useState<number>(250000); // 250,000 FCFA par défaut
  const [currencyMode, setCurrencyMode] = useState<'XOF' | 'EUR'>('XOF');

  const selectedProj = projects.find(p => p.id === selectedProjectId) || projects[0];

  const calculatedShares = Math.max(1, Math.round(investmentAmount / selectedProj.sharePrice));
  const actualInvestment = calculatedShares * selectedProj.sharePrice;

  // Calcul du rendement
  const grossProfit = actualInvestment * (selectedProj.expectedRoi / 100);
  const takafulContribution = grossProfit * 0.05; // 5% de contribution de solidarité Takaful
  const netProfit = grossProfit - takafulContribution;
  const totalReturn = actualInvestment + netProfit;

  // Comparaison Banque classique (Livret UEMOA à 3.5% annuel prorata temporis)
  const bankAnnualRate = 0.035;
  const bankReturnDuration = actualInvestment * (bankAnnualRate * (selectedProj.durationMonths / 12));
  const multiplierVsBank = bankReturnDuration > 0 ? (netProfit / bankReturnDuration).toFixed(1) : '6.5';

  const eurAmount = (actualInvestment * DEFAULT_RATES.EUR).toFixed(0);
  const eurProfit = (netProfit * DEFAULT_RATES.EUR).toFixed(0);

  const quickAmounts = [50000, 100000, 250000, 500000, 1000000, 2500000];

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden space-y-6 p-5 sm:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
            <Calculator className="w-3.5 h-3.5 text-emerald-600" />
            <span>Simulateur Financier Dynamique</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Calculez Vos Dividendes Agricoles Réels
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
            Projetez vos gains nets après déduction de la protection solidaire Takaful et comparez-les aux rendements de l'épargne bancaire classique.
          </p>
        </div>

        {/* Currency Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start md:self-auto text-xs font-bold">
          <button
            onClick={() => setCurrencyMode('XOF')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              currencyMode === 'XOF' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            FCFA (XOF)
          </button>
          <button
            onClick={() => setCurrencyMode('EUR')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              currencyMode === 'EUR' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Euros (€ Diaspora)
          </button>
        </div>
      </div>

      {/* Main Grid: Inputs vs Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Inputs (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Project Sector Picker */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              1. Choisissez votre filière d'investissement
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {projects.map((proj) => {
                const isSelected = proj.id === selectedProjectId;
                return (
                  <button
                    key={proj.id}
                    onClick={() => setSelectedProjectId(proj.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70 shadow-sm ring-2 ring-emerald-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider line-clamp-1">
                      {proj.category}
                    </div>
                    <div className="font-extrabold text-xs text-slate-900 line-clamp-1 mt-0.5">
                      {proj.name}
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="font-mono text-emerald-700 font-black">
                        +{proj.expectedRoi}%
                      </span>
                      <span className="text-[10px] text-slate-500 font-semibold">
                        {proj.durationMonths} mois
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Amount Slider & Presets */}
          <div className="space-y-3 p-5 bg-slate-50 rounded-2xl border border-slate-200/80">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                2. Montant à investir
              </label>
              <div className="text-right">
                <span className="text-lg sm:text-xl font-black text-slate-900 font-mono">
                  {formatCurrency(actualInvestment)}
                </span>
                {currencyMode === 'EUR' && (
                  <span className="text-xs text-slate-500 font-mono block">
                    ≈ {eurAmount} €
                  </span>
                )}
              </div>
            </div>

            {/* Slider */}
            <input
              type="range"
              min={selectedProj.sharePrice}
              max={5000000}
              step={selectedProj.sharePrice}
              value={actualInvestment}
              onChange={(e) => setInvestmentAmount(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />

            {/* Quick Amount Buttons */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {quickAmounts.map((amt) => (
                <button
                  key={amt}
                  onClick={() => setInvestmentAmount(amt)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    actualInvestment === amt
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {(amt / 1000).toLocaleString()}k FCFA
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-200/60 font-mono">
              <span>Prix par part : <strong>{formatCurrency(selectedProj.sharePrice)}</strong></span>
              <span>Nombre de parts : <strong className="text-emerald-700 font-black">{calculatedShares} part(s)</strong></span>
            </div>
          </div>

          {/* Legal Guarantee Notice */}
          <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-200/70 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-950 space-y-0.5">
              <strong className="font-bold">Garantie & Séquestre UEMOA :</strong>
              <p className="text-emerald-800 leading-relaxed">
                {selectedProj.guarantee}. Vos fonds restent séquestrés auprès d'un établissement bancaire partenaire jusqu'au déblocage audité de chaque jalon agronomique.
              </p>
            </div>
          </div>
        </div>

        {/* Right Output Dashboard (5 cols) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white rounded-3xl p-6 sm:p-7 shadow-xl space-y-6 border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold block">
              Projection des Gains Nets
            </span>
            <h4 className="text-2xl sm:text-3xl font-black text-white mt-1">
              +{formatCurrency(netProfit)}
            </h4>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-mono text-emerald-300">
                Dividendes nets estimés ({selectedProj.expectedRoi}% en {selectedProj.durationMonths} mois)
              </span>
            </div>
          </div>

          {/* Breakdown List */}
          <div className="space-y-2.5 pt-2 border-t border-white/10 text-xs">
            <div className="flex justify-between items-center text-slate-300">
              <span>Capital initial souscrit :</span>
              <span className="font-mono font-bold text-white">{formatCurrency(actualInvestment)}</span>
            </div>
            <div className="flex justify-between items-center text-slate-300">
              <span>Dividendes bruts projetés :</span>
              <span className="font-mono font-bold text-emerald-400">+{formatCurrency(grossProfit)}</span>
            </div>
            <div className="flex justify-between items-center text-slate-400 text-[11px]">
              <span className="flex items-center gap-1">
                Fonds de solidarité Takaful (5%) :
              </span>
              <span className="font-mono text-amber-300">-{formatCurrency(takafulContribution)}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-white/10 text-sm font-extrabold">
              <span className="text-amber-300">Total Récupéré au Terme :</span>
              <span className="font-mono text-white text-base">{formatCurrency(totalReturn)}</span>
            </div>
          </div>

          {/* Comparison vs Bank */}
          <div className="p-3.5 bg-white/5 rounded-2xl border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" /> Comparatif Épargne Banque (3.5%) :
              </span>
              <span className="font-mono text-slate-400">
                +{formatCurrency(bankReturnDuration)}
              </span>
            </div>
            <div className="text-[11px] text-emerald-300 font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              SenePrime génère <strong>{multiplierVsBank}× plus</strong> de rendement que le compte d'épargne classique.
            </div>
          </div>

          {/* Action CTA */}
          <button
            onClick={() => onSelectInvestment(selectedProj.id, calculatedShares)}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-slate-950 font-black text-sm rounded-2xl shadow-lg transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Souscrire à ce Projet ({calculatedShares} Part{calculatedShares > 1 ? 's' : ''})</span>
            <ArrowUpRight className="w-4 h-4 stroke-[3]" />
          </button>
        </div>
      </div>
    </div>
  );
};
