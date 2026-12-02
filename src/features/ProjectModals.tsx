import React, { useState, useEffect } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  Navigation,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { FeasibilityAnalysis, Project } from '../data/types';
import { MILESTONE_PHOTO_OPTIONS } from '../data/projectsData';
import { ParcelTimelapseGallery } from '../components/ParcelTimelapseGallery';
import { clampPurchaseShares } from '../utils/portfolioActions';

interface ProjectDetailModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  feasibilityData: FeasibilityAnalysis | null;
  loadingFeasibility: boolean;
  milestonePhotoInput: Record<number, string>;
  setMilestonePhotoInput: (v: Record<number, string>) => void;
  photoUploadSuccess: string;
  onUploadMilestonePhoto: (projectId: string, milestoneIdx: number) => void;
  onLocateOnMap: (project: Project) => void;
  onOpenInvest: (project: Project) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  isOpen,
  onClose,
  feasibilityData,
  loadingFeasibility,
  milestonePhotoInput,
  setMilestonePhotoInput,
  photoUploadSuccess,
  onUploadMilestonePhoto,
  onLocateOnMap,
  onOpenInvest,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

  if (!isOpen || !project) return null;

  const isFullyFunded = project.fundedShares >= project.totalShares;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 md:p-8 space-y-6 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start gap-4">
          <div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              {project.category} · {project.region}
            </span>
            <h3 id="detail-modal-title" className="text-xl md:text-2xl font-bold text-slate-900 mt-2">
              {project.name}
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Porteur : <strong className="text-slate-900">{project.eligibleEntity}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer les détails du projet"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 font-bold shrink-0 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="relative h-64 rounded-2xl overflow-hidden bg-slate-100">
          <img src={project.image} alt={project.name} className="w-full h-full object-cover" />
          <div className="absolute top-4 right-4 bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold font-mono">
            +{project.expectedRoi}% ROI
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onLocateOnMap(project);
            }}
            className="absolute bottom-4 left-4 bg-white/95 hover:bg-white text-slate-900 px-3 py-1.5 rounded-xl text-xs font-bold shadow flex items-center gap-1.5 cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5 text-emerald-700" /> Localiser la parcelle sur Carte GPS
          </button>
        </div>

        <div className="bg-emerald-900 text-white p-6 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-300">
            <ShieldCheck className="w-5 h-5 text-emerald-400" /> Garantie Légale Offerte
          </div>
          <p className="text-base font-semibold text-white">{project.guaranteeType}</p>
        </div>

        {/* Analyse IA de Faisabilité (désormais pleinement affichée) */}
        <div className="bg-slate-900 text-white rounded-2xl p-5 md:p-6 space-y-4 border border-emerald-500/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h4 className="text-sm font-extrabold tracking-tight">Audit de Faisabilité Agro-Économique</h4>
            </div>
            {feasibilityData && (
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-full text-xs font-mono font-bold">
                Score de Viabilité : {feasibilityData.financialViabilityScore} / 100
              </span>
            )}
          </div>

          {loadingFeasibility ? (
            <div className="py-4 flex items-center gap-3 text-xs text-emerald-200">
              <span className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
              <span>Analyse en cours des débouchés OHADA, du climat sahélien et du calendrier cultural...</span>
            </div>
          ) : feasibilityData ? (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white/5 border border-white/10 p-3.5 rounded-xl space-y-1">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-300 block">
                    Demande Marché (Mali &amp; UEMOA)
                  </span>
                  <p className="text-slate-200 leading-relaxed">{feasibilityData.marketDemand}</p>
                </div>
                <div className="bg-white/5 border border-white/10 p-3.5 rounded-xl space-y-1">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-amber-300 block">
                    Risque Climatique &amp; Irrigation
                  </span>
                  <p className="text-slate-200 leading-relaxed">{feasibilityData.climaticRisk}</p>
                </div>
              </div>

              {feasibilityData.operationalTimeline && feasibilityData.operationalTimeline.length > 0 && (
                <div className="bg-white/5 border border-white/10 p-3.5 rounded-xl space-y-2">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-slate-300 block">
                    Chronogramme Opérationnel
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {feasibilityData.operationalTimeline.map((step, i) => (
                      <div key={i} className="bg-slate-950/60 p-2.5 rounded-lg border border-white/10">
                        <span className="text-[10px] font-mono font-bold text-amber-300 block">{step.month}</span>
                        <span className="text-[11px] text-white font-medium">{step.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-emerald-950/70 border border-emerald-500/30 p-3.5 rounded-xl text-emerald-100 leading-relaxed">
                <strong className="text-white">Avis de l&apos;Expert : </strong>
                {feasibilityData.expertRecommendation}
              </div>
            </div>
          ) : null}
        </div>

        {/* Timelapse & Visites Drones */}
        <ParcelTimelapseGallery projectId={project.id} />

        {/* Suivi de progression photos */}
        <div className="space-y-4 bg-slate-50 p-6 rounded-2xl border">
          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Camera className="w-4 h-4 text-emerald-600" /> Suivi Visuel de Progression (Étapes &amp; Jalons)
          </h4>
          {photoUploadSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-2.5 rounded-xl text-xs font-semibold">
              {photoUploadSuccess}
            </div>
          )}
          <div className="space-y-3">
            {project.milestones.map((m, mIdx) => (
              <div key={mIdx} className="bg-white p-4 rounded-xl border space-y-2">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">
                    {m.month} : {m.title}
                  </span>
                  <span
                    className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1 shrink-0 ${
                      m.completed
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {m.completed ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" /> Validé ✓
                      </>
                    ) : (
                      <>
                        <Clock className="w-3 h-3" /> En attente
                      </>
                    )}
                  </span>
                </div>
                {m.progressPhoto && (
                  <div className="h-32 rounded-lg overflow-hidden bg-slate-100">
                    <img src={m.progressPhoto} alt={m.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  <select
                    value={milestonePhotoInput[mIdx] || project.image}
                    onChange={(e) => setMilestonePhotoInput({ ...milestonePhotoInput, [mIdx]: e.target.value })}
                    className="flex-1 px-3 py-1.5 text-xs border rounded-lg bg-white"
                  >
                    {MILESTONE_PHOTO_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onUploadMilestonePhoto(project.id, mIdx)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Mettre à jour
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-xs font-semibold rounded-xl cursor-pointer"
          >
            Fermer
          </button>
          <button
            type="button"
            disabled={isFullyFunded}
            onClick={() => {
              if (isFullyFunded) return;
              onClose();
              onOpenInvest(project);
            }}
            className={`px-6 py-2.5 text-xs font-semibold rounded-xl ${
              isFullyFunded
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
            }`}
          >
            {isFullyFunded ? '100% Financé' : 'Investir'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface InvestModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  sharesToBuy: number;
  setSharesToBuy: (s: number) => void;
  contractSigned: boolean;
  setContractSigned: (v: boolean) => void;
  formatCurrency: (amt: number) => string;
  onProceedToPayment: (project: Project, shares: number) => void;
}

export const InvestModal: React.FC<InvestModalProps> = ({
  project,
  isOpen,
  onClose,
  sharesToBuy,
  setSharesToBuy,
  contractSigned,
  setContractSigned,
  formatCurrency,
  onProceedToPayment,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

  if (!isOpen || !project) return null;

  const remainingShares = Math.max(0, project.totalShares - project.fundedShares);
  const clampedShares = clampPurchaseShares(sharesToBuy, project);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invest-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 space-y-6 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start gap-4">
          <div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              {project.category} · {project.region}
            </span>
            <h3 id="invest-modal-title" className="text-xl md:text-2xl font-bold text-slate-900 mt-2">
              {project.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le module d'investissement"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 font-bold shrink-0 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border">
          <div>
            <span className="text-xs text-slate-500 block">Prix d&apos;une Part</span>
            <span className="font-mono font-bold text-slate-900">{formatCurrency(project.sharePrice)}</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">ROI Cible</span>
            <span className="font-mono font-bold text-emerald-600">
              +{project.expectedRoi}% sur {project.durationMonths} mois
            </span>
          </div>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl space-y-1">
          <div className="text-xs font-bold text-emerald-900">Garantie de ce Projet :</div>
          <p className="text-xs text-emerald-950 font-medium">{project.guaranteeType}</p>
        </div>

        {remainingShares === 0 ? (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-950 font-semibold">
            Cette campagne a déjà atteint 100% de son objectif de financement. Des parts sont parfois disponibles sur le Marché Secondaire.
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Nombre de Parts à Acquérir (max {remainingShares} disponibles)
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  min={1}
                  max={remainingShares}
                  value={clampedShares}
                  onChange={(e) => setSharesToBuy(clampPurchaseShares(Number(e.target.value), project))}
                  className="w-32 px-4 py-2.5 font-mono text-sm border rounded-xl"
                />
                <div className="text-xs text-slate-600">
                  Total :{' '}
                  <strong className="font-mono font-bold text-slate-900">
                    {formatCurrency(clampedShares * project.sharePrice)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border space-y-3">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={contractSigned}
                  onChange={(e) => setContractSigned(e.target.checked)}
                  className="rounded accent-emerald-600 w-4 h-4"
                />
                Je signe électroniquement et accepte les termes du contrat et de la garantie associée.
              </label>
            </div>
          </>
        )}

        <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-xs font-semibold rounded-xl cursor-pointer"
          >
            Annuler
          </button>
          {remainingShares > 0 && (
            <button
              type="button"
              disabled={!contractSigned}
              onClick={() => onProceedToPayment(project, clampedShares)}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Smartphone className="w-4 h-4" />
              <span>Payer via Wave / Orange Money / CB</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface PhoneOtpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: (fullNumber: string, countryLabel: string, methodLabel: string) => void;
}

export const PhoneOtpModal: React.FC<PhoneOtpModalProps> = ({ isOpen, onClose, onVerified }) => {
  const [phoneVerifyCountryCode, setPhoneVerifyCountryCode] = useState('+33');
  const [countryLabel, setCountryLabel] = useState('France (+33)');
  const [phoneVerifyNumberInput, setPhoneVerifyNumberInput] = useState('6 12 34 56 78');
  const [phoneVerifyChannel, setPhoneVerifyChannel] = useState<'whatsapp' | 'sms'>('whatsapp');
  const [phoneVerifyStep, setPhoneVerifyStep] = useState<'input' | 'otp_sent'>('input');
  const [phoneGeneratedOtp, setPhoneGeneratedOtp] = useState('584-291');
  const [phoneOtpInput, setPhoneOtpInput] = useState('');
  const [phoneOtpError, setPhoneOtpError] = useState('');
  const [phoneOtpSuccess, setPhoneOtpSuccess] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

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
    '+49': 'Allemagne (+49)',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="otp-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 space-y-6 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la fenêtre de vérification OTP"
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 font-bold transition-colors cursor-pointer"
        >
          ✕
        </button>

        <div className="space-y-1.5 pr-8">
          <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full px-3 py-1 text-xs font-bold">
            <Smartphone className="w-3.5 h-3.5 text-emerald-600" /> Vérification Téléphonique Internationale
          </span>
          <h3 id="otp-modal-title" className="text-xl font-extrabold text-slate-900">
            Certification du Numéro Diaspora (OTP)
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Conformément aux normes OHADA, confirmez la possession de votre ligne internationale par code OTP.
          </p>
        </div>

        {phoneVerifyStep === 'input' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Pays de Résidence &amp; Indicatif *</label>
              <select
                value={phoneVerifyCountryCode}
                onChange={(e) => {
                  setPhoneVerifyCountryCode(e.target.value);
                  setCountryLabel(countryMap[e.target.value] || e.target.value);
                }}
                className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl bg-white font-medium"
              >
                <option value="+33">🇫🇷 France (+33)</option>
                <option value="+1">🇺🇸/🇨🇦 USA &amp; Canada (+1)</option>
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
              {phoneOtpError && <p className="text-[11px] text-rose-600 font-semibold mt-1">{phoneOtpError}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Canal de Réception Privilégié</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPhoneVerifyChannel('whatsapp')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    phoneVerifyChannel === 'whatsapp'
                      ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/30'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">
                      W
                    </span>
                    <span className="text-xs font-bold text-slate-900">WhatsApp (Conseillé)</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">100% sans frais roaming.</p>
                </button>
                <button
                  type="button"
                  onClick={() => setPhoneVerifyChannel('sms')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    phoneVerifyChannel === 'sms'
                      ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/30'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-700 text-white flex items-center justify-center text-[10px] font-bold">
                      SMS
                    </span>
                    <span className="text-xs font-bold text-slate-900">SMS International</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">Réseau GSM mondial.</p>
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
                setPhoneGeneratedOtp(`${generated.slice(0, 3)}-${generated.slice(3)}`);
                setPhoneOtpInput('');
                setPhoneOtpError('');
                setPhoneVerifyStep('otp_sent');
              }}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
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
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Code expédié avec succès !
                </span>
                <span className="font-mono text-[10px] text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                  {phoneVerifyChannel === 'whatsapp' ? 'WhatsApp Business' : 'SMS'}
                </span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                Un code à 6 chiffres a été transmis au{' '}
                <strong className="font-mono text-slate-900">
                  {phoneVerifyCountryCode} {phoneVerifyNumberInput}
                </strong>
                .
              </p>
              <div className="p-2.5 bg-white rounded-xl border border-emerald-200 flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Code démo :</span>
                <button
                  type="button"
                  onClick={() => setPhoneOtpInput(phoneGeneratedOtp)}
                  className="font-mono font-black text-emerald-800 bg-emerald-100 px-2 py-1 rounded hover:bg-emerald-200 cursor-pointer"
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
                placeholder="Ex: 584-291"
                className="w-full px-4 py-3 text-center text-lg font-mono font-black tracking-widest border border-slate-300 rounded-xl text-slate-900 bg-slate-50"
              />
              {phoneOtpError && <p className="text-[11px] text-rose-600 font-semibold mt-1">{phoneOtpError}</p>}
              {phoneOtpSuccess && <p className="text-[11px] text-emerald-700 font-semibold mt-1">{phoneOtpSuccess}</p>}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPhoneVerifyStep('input')}
                className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Corriger le numéro
              </button>
              <button
                type="button"
                onClick={() => {
                  const cleanInput = phoneOtpInput.replace(/[^0-9]/g, '');
                  const cleanGen = phoneGeneratedOtp.replace(/[^0-9]/g, '');
                  if (cleanInput !== cleanGen) {
                    setPhoneOtpError('Code OTP incorrect. Veuillez réessayer ou cliquer sur "Insérer".');
                    return;
                  }
                  const fullNumber = `${phoneVerifyCountryCode} ${phoneVerifyNumberInput}`;
                  const methodLabel = phoneVerifyChannel === 'whatsapp' ? 'WhatsApp Business OTP' : 'SMS International';
                  setPhoneOtpSuccess('Numéro vérifié et certifié avec succès !');
                  onVerified(fullNumber, countryLabel, methodLabel);
                  setTimeout(() => {
                    setPhoneOtpSuccess('');
                    setPhoneVerifyStep('input');
                    onClose();
                  }, 900);
                }}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> Valider et Certifier le Numéro
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
