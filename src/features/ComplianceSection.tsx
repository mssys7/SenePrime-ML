import React from 'react';
import { ArrowLeft, CheckCircle2, FileText, Lock, Scale, ShieldCheck } from 'lucide-react';

interface ComplianceSectionProps {
  onBack: () => void;
}

export const ComplianceSection: React.FC<ComplianceSectionProps> = ({ onBack }) => {
  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full px-3 py-1 text-xs font-bold">
              <Scale className="w-3.5 h-3.5 text-emerald-600" /> Conformité Réglementaire UEMOA
            </span>
            <h2 className="text-2xl font-bold text-slate-900">Guide Juridique &amp; Gouvernance Notariée</h2>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Retour
          </button>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
          Toutes les opérations de SenePrime ML sont structurées conformément aux Actes Uniformes de l&apos;<strong>OHADA</strong>, au code domanial et foncier de la République du Mali, ainsi qu&apos;aux principes éthiques de la finance participative sans intérêt (<em>Moudaraba</em> &amp; <em>Takaful</em>).
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-2">
            <Lock className="w-6 h-6 text-emerald-700" />
            <h3 className="text-sm font-bold text-slate-900">Séquestre Notarié Cantonné</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Les souscriptions transitent par un compte bancaire séquestre contrôlé à Bamako. Les fonds sont débloqués uniquement sur présentation de preuves photo géolocalisées.
            </p>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-2">
            <FileText className="w-6 h-6 text-emerald-700" />
            <h3 className="text-sm font-bold text-slate-900">Vérification Foncière &amp; RCCM</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Chaque coopérative ou SARL agricole fournit ses statuts OHADA, titres fonciers ou baux ruraux (Office du Niger) avant ouverture de la collecte.
            </p>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-2">
            <ShieldCheck className="w-6 h-6 text-emerald-700" />
            <h3 className="text-sm font-bold text-slate-900">Charte Éthique &amp; Charia</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Absence stricte d&apos;intérêt usuraire (<em>Riba</em>). Partage transparent des récoltes et couverture mutuelle Takaful face aux aléas climatiques.
            </p>
          </div>
        </div>

        <div className="bg-emerald-950 text-emerald-100 rounded-2xl p-6 space-y-3 border border-emerald-800/40">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Obligations KYC (Connaissance Client BCEAO)
          </h4>
          <p className="text-xs leading-relaxed text-emerald-100/90">
            Tout membre participant aux cercles de Tontine ou au marché secondaire valide obligatoirement son document d&apos;identité (CNI / NINA / Passeport), la vérification téléphonique OTP et le contact d&apos;un garant familial au Mali.
          </p>
        </div>
      </div>
    </div>
  );
};
