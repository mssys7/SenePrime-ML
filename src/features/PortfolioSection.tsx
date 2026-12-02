import React, { useState, lazy, Suspense } from 'react';
import { ArrowLeft, Award, CheckCircle2, MapPin, Repeat, Sprout } from 'lucide-react';
import { calculateImpactMetrics } from '../utils/paymentAndImpact';
import { CADASTRE_DATA } from '../data/cadastreData';
import { CurrencyCode, Project, UserInvestment } from '../data/types';
import type { CertificateData } from '../components/InvestmentCertificateModal';

const InvestmentCertificateModal = lazy(() =>
  import('../components/InvestmentCertificateModal').then((m) => ({ default: m.InvestmentCertificateModal }))
);

interface PortfolioSectionProps {
  myInvestments: UserInvestment[];
  projects: Project[];
  currency: CurrencyCode;
  investorName: string;
  investorDocId: string;
  formatCurrency: (amount: number) => string;
  onBack: () => void;
  onLocateProject: (projectId: string) => void;
  onGoToSecondaryMarket: () => void;
}

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({
  myInvestments,
  projects,
  currency,
  investorName,
  investorDocId,
  formatCurrency,
  onBack,
  onLocateProject,
  onGoToSecondaryMarket,
}) => {
  const [certificateData, setCertificateData] = useState<CertificateData | null>(null);

  const totalInvested = myInvestments.reduce((acc, curr) => acc + curr.investedAmount, 0);
  const totalExpectedReturn = myInvestments.reduce((acc, curr) => acc + curr.expectedReturn, 0);
  const impact = calculateImpactMetrics(totalInvested);

  const handleOpenCertificate = (inv: UserInvestment) => {
    const project = projects.find((p) => p.id === inv.projectId);
    const parcel = CADASTRE_DATA[inv.projectId];
    const startDate = new Date(inv.date || Date.now());
    const maturityDate = new Date(startDate);
    maturityDate.setMonth(maturityDate.getMonth() + (project?.durationMonths || 6));

    setCertificateData({
      certificateNumber: `SP-ML-${inv.id.replace(/[^0-9A-Z]/gi, '').toUpperCase().slice(0, 8)}`,
      investorName,
      investorDocId: investorDocId || 'CNI-ML-8941028',
      projectName: inv.projectName,
      projectRegion: project?.region || 'République du Mali',
      cadastralRef: parcel?.cadastralRef || 'ML-CAD-2026-001',
      shares: inv.shares,
      amountXof: inv.investedAmount,
      expectedReturnXof: inv.expectedReturn,
      roiPercent: project?.expectedRoi || 20,
      date: inv.date,
      maturityDate: maturityDate.toISOString().split('T')[0],
      guaranteeType: project?.guaranteeType || 'Séquestre Notarié UEMOA',
      managerName: project?.manager.name || 'Direction Agronomique SenePrime ML',
    });
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Mon Portefeuille &amp; Reporting Financier</h2>
          <p className="text-sm text-slate-600">
            Visualisez clairement vos gains en <strong className="text-emerald-700">{currency}</strong> et votre impact terrain au Mali.
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5 shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Retour
        </button>
      </div>

      {/* Résumé Financier Rapide */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Capital Total Engagé</span>
          <span className="block text-xl font-black font-mono text-slate-900">{formatCurrency(totalInvested)}</span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-xs text-slate-500 font-medium">Valeur Projetée au Terme</span>
          <span className="block text-xl font-black font-mono text-emerald-700">
            {formatCurrency(totalExpectedReturn)}
          </span>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-medium">Liquidité Anticipée</span>
            <span className="block text-sm font-bold text-slate-900 mt-0.5">{myInvestments.length} ligne(s) active(s)</span>
          </div>
          <button
            type="button"
            onClick={onGoToSecondaryMarket}
            className="px-3 py-2 bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold rounded-xl border border-amber-300 flex items-center gap-1 cursor-pointer"
          >
            <Repeat className="w-3.5 h-3.5" /> Céder
          </button>
        </div>
      </div>

      {/* Bilan d'Impact Rural & Écologique Réel */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-900 text-white rounded-3xl p-5 md:p-6 shadow-xl border border-emerald-800/40 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Sprout className="w-5 h-5 text-emerald-400" />
            <h3 className="font-extrabold text-sm md:text-base tracking-tight">
              Votre Empreinte Agricole &amp; Sociale au Mali
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
            Audit Satellite Certifié ✓
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
          <div className="bg-white/5 border border-white/10 p-3 rounded-2xl">
            <span className="font-mono font-black text-xl md:text-2xl text-emerald-400 block">
              {impact.hectaresFinanced} ha
            </span>
            <span className="text-[10px] text-slate-300 font-medium">Terres Irriguées</span>
          </div>
          <div className="bg-white/5 border border-white/10 p-3 rounded-2xl">
            <span className="font-mono font-black text-xl md:text-2xl text-amber-400 block">
              {impact.ruralJobsCreated}
            </span>
            <span className="text-[10px] text-slate-300 font-medium">Emplois Ruraux Soutenus</span>
          </div>
          <div className="bg-white/5 border border-white/10 p-3 rounded-2xl">
            <span className="font-mono font-black text-xl md:text-2xl text-emerald-300 block">
              {impact.metricTonsProduced} T
            </span>
            <span className="text-[10px] text-slate-300 font-medium">Récoltes Bio Générées</span>
          </div>
          <div className="bg-white/5 border border-white/10 p-3 rounded-2xl">
            <span className="font-mono font-black text-xl md:text-2xl text-teal-300 block">
              -{impact.co2SavedKg} kg
            </span>
            <span className="text-[10px] text-slate-300 font-medium">CO2 Évité (Solaire)</span>
          </div>
        </div>
      </div>

      {/* Table des placements */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-base font-bold text-slate-900">Placements Actifs &amp; Certificats Notariés</h3>
        </div>

        {myInvestments.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            Vous n&apos;avez aucune part active pour le moment. Explorez les campagnes pour commencer à investir.
          </div>
        ) : (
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
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {myInvestments.map((inv) => (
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
                    <td className="p-4 font-sans text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenCertificate(inv)}
                          className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg shadow-2xs flex items-center gap-1 cursor-pointer"
                        >
                          <Award className="w-3.5 h-3.5" /> Certificat PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => onLocateProject(inv.projectId)}
                          title="Voir la parcelle sur GPS Terrains"
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 cursor-pointer"
                        >
                          <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {certificateData && (
        <Suspense fallback={null}>
          <InvestmentCertificateModal
            data={certificateData}
            onClose={() => setCertificateData(null)}
            formatCurrency={formatCurrency}
          />
        </Suspense>
      )}
    </div>
  );
};
