import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, ShieldCheck, Smartphone, UserCheck, Users } from 'lucide-react';

interface ProfileSectionProps {
  userRole: 'Investisseur' | 'Promoteur';
  setUserRole: (r: 'Investisseur' | 'Promoteur') => void;
  userName: string;
  setUserName: (v: string) => void;
  userEmail: string;
  setUserEmail: (v: string) => void;
  userPhone: string;
  setUserPhone: (v: string) => void;
  userEntity: string;
  setUserEntity: (v: string) => void;
  userDocId: string;
  setUserDocId: (v: string) => void;
  userDocRccm: string;
  setUserDocRccm: (v: string) => void;
  userApprovalStatus: 'Vérifié & Approuvé' | 'En attente de vérification';
  emergencyName: string;
  setEmergencyName: (v: string) => void;
  emergencyRelation: string;
  setEmergencyRelation: (v: string) => void;
  emergencyPhone: string;
  setEmergencyPhone: (v: string) => void;
  userPhoneVerified: boolean;
  setUserPhoneVerified: (v: boolean) => void;
  userPhoneCountry: string;
  userPhoneVerifiedMethod: string;
  isUserEligibleForTontine: boolean;
  onOpenOtpModal: () => void;
  onSubmitProfileForKyc: () => void;
  onBack: () => void;
}

export const ProfileSection: React.FC<ProfileSectionProps> = ({
  userRole,
  setUserRole,
  userName,
  setUserName,
  userEmail,
  setUserEmail,
  userPhone,
  setUserPhone,
  userEntity,
  setUserEntity,
  userDocId,
  setUserDocId,
  userDocRccm,
  setUserDocRccm,
  userApprovalStatus,
  emergencyName,
  setEmergencyName,
  emergencyRelation,
  setEmergencyRelation,
  emergencyPhone,
  setEmergencyPhone,
  userPhoneVerified,
  setUserPhoneVerified,
  userPhoneCountry,
  userPhoneVerifiedMethod,
  isUserEligibleForTontine,
  onOpenOtpModal,
  onSubmitProfileForKyc,
  onBack,
}) => {
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  return (
    <div className="space-y-8 animate-fadeIn max-w-3xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-3 py-1 text-xs font-bold">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" /> Mon Compte &amp; Vérification d&apos;Identité
            </span>
            <h2 className="text-2xl font-bold text-slate-900">Profil &amp; Pièces Justificatives</h2>
            <p className="text-sm text-slate-600">
              Renseignez votre profil (Investisseur ou Promoteur) et fournissez vos documents pour l&apos;agrément sur la plateforme.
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

        {profileSuccessMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{profileSuccessMsg}</span>
          </div>
        )}

        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-emerald-900 block">Statut Actuel de votre Compte :</span>
            <span className="text-sm font-extrabold text-emerald-700">{userApprovalStatus}</span>
          </div>
          <span className="px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg shadow-sm">
            {userRole}
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitProfileForKyc();
            setProfileSuccessMsg(
              "Profil synchronisé avec le dossier d'audit Super Admin ! Rendez-vous dans Admin > Utilisateurs pour valider instantanément si besoin."
            );
            setTimeout(() => setProfileSuccessMsg(''), 5500);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Type de Profil *</label>
              <select
                value={userRole}
                onChange={(e) => setUserRole(e.target.value as 'Investisseur' | 'Promoteur')}
                className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl bg-white"
              >
                <option value="Investisseur">Investisseur (Particulier ou Diaspora)</option>
                <option value="Promoteur">Promoteur de Projet Agricole</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nom Complet / Représentant *</label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
                className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Adresse Email *</label>
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                required
                className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Téléphone (WhatsApp International) *
                </label>
                <button
                  type="button"
                  onClick={onOpenOtpModal}
                  className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 underline flex items-center gap-1 cursor-pointer"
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
                    ⚠️ Numéro en attente d&apos;OTP WhatsApp / SMS
                  </span>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {userRole === 'Investisseur' ? 'Pays de Résidence / Diaspora' : 'Nom de l’Entité / Société (RCCM) *'}
            </label>
            <input
              type="text"
              value={userEntity}
              onChange={(e) => setUserEntity(e.target.value)}
              required
              className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
            />
          </div>

          <div className="border-t pt-4 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Documents Obligatoires pour Agrément
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Numéro Pièce d&apos;Identité / CNI / Passeport *
                </label>
                <input
                  type="text"
                  value={userDocId}
                  onChange={(e) => setUserDocId(e.target.value)}
                  required
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
              {userRole === 'Promoteur' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Numéro RCCM / Registre de Commerce *
                  </label>
                  <input
                    type="text"
                    value={userDocRccm}
                    onChange={(e) => setUserDocRccm(e.target.value)}
                    required
                    className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="border-t pt-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-600" /> Contact Obligatoire d&apos;un Proche (Conjoint ou Parent)
              </h3>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Requis pour la Tontine &amp; Sécurité
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nom Complet du Proche *</label>
                <input
                  type="text"
                  value={emergencyName}
                  onChange={(e) => setEmergencyName(e.target.value)}
                  required
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
                />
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
                <input
                  type="text"
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  required
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
            </div>

            <div
              className={`p-4 rounded-2xl border text-xs space-y-2 ${
                isUserEligibleForTontine ? 'bg-emerald-50/80 border-emerald-200' : 'bg-amber-50/80 border-amber-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold flex items-center gap-1.5 text-slate-900">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Statut d&apos;Éligibilité Tontines
                </span>
                <span
                  className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                    isUserEligibleForTontine ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'
                  }`}
                >
                  {isUserEligibleForTontine ? 'Profil Conforme & Éligible ✓' : 'En attente de validation'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 text-[11px] pt-1">
                <span className={userDocId ? 'text-emerald-700' : 'text-slate-400'}>
                  {userDocId ? '✓' : '✕'} CNI / NINA : {userDocId ? 'Fournie' : 'Manquante'}
                </span>
                <span className={userPhone && userPhoneVerified ? 'text-emerald-700' : 'text-amber-700 font-semibold'}>
                  {userPhone && userPhoneVerified ? '✓' : '⚠️'} Tél : {userPhoneVerified ? 'OTP Vérifié ✓' : 'Non Vérifié'}
                </span>
                <span className={emergencyName && emergencyPhone ? 'text-emerald-700' : 'text-slate-400'}>
                  {emergencyName && emergencyPhone ? '✓' : '✕'} Proche : {emergencyRelation}
                </span>
                <span className={userApprovalStatus === 'Vérifié & Approuvé' ? 'text-emerald-700' : 'text-amber-700'}>
                  {userApprovalStatus === 'Vérifié & Approuvé' ? '✓' : '⏳'} {userApprovalStatus}
                </span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer"
          >
            Mettre à jour le Profil &amp; Soumettre pour Agrément
          </button>
        </form>
      </div>
    </div>
  );
};
