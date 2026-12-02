import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  PlusCircle,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { TontineCircle, TontineParticipant } from '../data/types';

interface TontineSectionProps {
  tontineCircles: TontineCircle[];
  setTontineCircles: (circles: TontineCircle[]) => void;
  isUserEligibleForTontine: boolean;
  userName: string;
  userPhone: string;
  userDocId: string;
  emergencyName: string;
  emergencyRelation: string;
  emergencyPhone: string;
  userApprovalStatus: 'Vérifié & Approuvé' | 'En attente de vérification';
  onGoToProfile: () => void;
  onBack: () => void;
}

export const TontineSection: React.FC<TontineSectionProps> = ({
  tontineCircles,
  setTontineCircles,
  isUserEligibleForTontine,
  userName,
  userPhone,
  userDocId,
  emergencyName,
  emergencyRelation,
  emergencyPhone,
  userApprovalStatus,
  onGoToProfile,
  onBack,
}) => {
  const [newTontineName, setNewTontineName] = useState('');
  const [newTontineRegion, setNewTontineRegion] = useState('Région de Bamako');
  const [newTontineContribution, setNewTontineContribution] = useState(30000);
  const [newTontineMembers, setNewTontineMembers] = useState(5);
  const [newTontineIntrants, setNewTontineIntrants] = useState('Semences Certifiées & Engrais');
  const [tontineSuccessMsg, setTontineSuccessMsg] = useState('');
  const [tontineFormError, setTontineFormError] = useState('');
  const [selectedTontineForParticipants, setSelectedTontineForParticipants] = useState<TontineCircle | null>(null);

  const [creatorTontineParticipants, setCreatorTontineParticipants] = useState<TontineParticipant[]>([
    {
      id: 'init-1',
      name: 'Aminata Koné',
      phone: '+223 76 44 22 11',
      docId: 'CNI-ML-784192',
      emergencyContact: {
        name: 'Souleymane Koné',
        relation: 'Épouse / Conjoint(e)',
        phone: '+223 65 11 22 33',
      },
      isVerified: true,
      cautionPaid: true,
      roleTurn: 2,
    },
    {
      id: 'init-2',
      name: 'Drissa Traoré',
      phone: '+223 66 89 54 21',
      docId: 'CNI-ML-651902',
      emergencyContact: {
        name: 'Mariam Traoré',
        relation: 'Mère',
        phone: '+223 70 22 44 66',
      },
      isVerified: true,
      cautionPaid: true,
      roleTurn: 3,
    },
  ]);

  const [candName, setCandName] = useState('');
  const [candPhone, setCandPhone] = useState('');
  const [candDocId, setCandDocId] = useState('');
  const [candEmergencyName, setCandEmergencyName] = useState('');
  const [candEmergencyRelation, setCandEmergencyRelation] = useState('Épouse / Conjoint(e)');
  const [candEmergencyPhone, setCandEmergencyPhone] = useState('');
  const [showAddParticipantForm, setShowAddParticipantForm] = useState(false);

  useEffect(() => {
    if (!selectedTontineForParticipants) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedTontineForParticipants(null);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [selectedTontineForParticipants]);

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-3 py-1 text-xs font-bold">
              🤝 Tontine Agricole Solidaire (100% Halal &amp; Sans Intérêt)
            </span>
            <h2 className="text-2xl font-bold text-slate-900">Épargne Rotative &amp; Achat Groupé d&apos;Intrants</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Constituez des cercles solidaires entre agriculteurs ou membres de la diaspora pour financer l&apos;achat en gros d&apos;intrants certifiés (engrais bio, semences, kits solaires) sans aucun prêt à intérêt (<em>Riba</em>).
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

        {/* Règle de Sécurité */}
        <div className="bg-gradient-to-r from-emerald-950 to-slate-900 text-emerald-100 p-6 rounded-3xl space-y-4 shadow-sm border border-emerald-800/40">
          <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <ShieldCheck className="w-5 h-5 text-emerald-400" /> Règle Obligatoire SenePrime ML : Vérification d&apos;Identité &amp; Contact Proche / Conjoint
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed text-emerald-100/90">
            <div className="bg-emerald-900/60 p-4 rounded-2xl border border-emerald-700/50 space-y-1">
              <span className="font-bold text-white block">1. Pièce d&apos;Identité &amp; Téléphone Vérifiés</span>
              <p>
                Pour créer ou intégrer un cercle, l&apos;identité (CNI / NINA / Passeport) et le numéro de téléphone de chaque participant doivent être impérativement fournis et validés dans son profil.
              </p>
            </div>
            <div className="bg-emerald-900/60 p-4 rounded-2xl border border-emerald-700/50 space-y-1">
              <span className="font-bold text-white block">2. Contact d&apos;un Proche (Conjoint ou Parents) &amp; Caution</span>
              <p>
                Chaque membre doit fournir le contact direct d&apos;un garant proche (conjoint, père, mère ou frère). De plus, la cotisation du 1er mois est conservée en réserve pour payer le dernier mois.
              </p>
            </div>
          </div>
        </div>

        {/* Principes Halal */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-50 p-5 rounded-2xl border space-y-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
              0%
            </div>
            <h3 className="text-sm font-bold text-slate-900">Zéro Intérêt (Riba)</h3>
            <p className="text-xs text-slate-600">
              Les cotisations mensuelles sont redistribuées en cagnottes d&apos;intrants sans majoration ni profit sur le prêt.
            </p>
          </div>
          <div className="bg-slate-50 p-5 rounded-2xl border space-y-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
              Ujrah
            </div>
            <h3 className="text-sm font-bold text-slate-900">Frais de Gestion (2.5%)</h3>
            <p className="text-xs text-slate-600">
              Frais de service logistique et notarié transparents pour sécuriser l&apos;achat groupé d&apos;intrants certifiés.
            </p>
          </div>
          <div className="bg-slate-50 p-5 rounded-2xl border space-y-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
              🛡️
            </div>
            <h3 className="text-sm font-bold text-slate-900">Garantie Mutuelle &amp; Proches</h3>
            <p className="text-xs text-slate-600">
              Caution du 1er mois séquestrée et caution morale du conjoint ou parent pour éliminer tout risque d&apos;impayé.
            </p>
          </div>
        </div>

        {/* Cercles de Tontine Actifs */}
        <div className="space-y-4 pt-4 border-t">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h3 className="text-base font-bold text-slate-900">Cercles de Tontine Agricole Actifs</h3>
            <span className="text-xs text-slate-500 font-medium">
              Participants audités et validés par l&apos;administration
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tontineCircles.map((circle) => {
              const reserveFund = circle.monthlyContribution * circle.totalMembers;
              const isAlreadyMember = circle.participants.some((p) => p.name === userName || p.phone === userPhone);
              const spotsRemaining = Math.max(0, circle.totalMembers - circle.participants.length);

              return (
                <div
                  key={circle.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {circle.region}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          circle.status === 'Actif (En Cours)' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {circle.status}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-slate-900">{circle.name}</h4>
                    <div className="text-xs text-slate-600 font-medium">
                      🎯 Intrants : <strong className="text-slate-900">{circle.targetIntrants}</strong>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Initiateur : <strong className="text-slate-700">{circle.creatorName}</strong>
                    </div>
                  </div>

                  <div className="space-y-2 bg-slate-50 p-3.5 rounded-xl border text-xs font-mono">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Cotisation :</span>
                      <span className="font-bold text-slate-900">{circle.monthlyContribution.toLocaleString('fr-FR')} XOF / mois</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Membres vérifiés :</span>
                      <span className="font-bold text-emerald-800">
                        {circle.participants.length} / {circle.totalMembers} ({spotsRemaining} libre{spotsRemaining > 1 ? 's' : ''})
                      </span>
                    </div>
                    <div className="flex justify-between border-t pt-1">
                      <span className="text-emerald-700 font-sans font-semibold">Réserve Caution :</span>
                      <span className="font-bold text-emerald-800">{reserveFund.toLocaleString('fr-FR')} XOF</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Prochain Tour :</span>
                      <span className="font-bold text-emerald-700">{circle.nextBeneficiary}</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedTontineForParticipants(circle)}
                      className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Users className="w-3.5 h-3.5 text-slate-600" />
                      Voir les {circle.participants.length} participants &amp; garanties
                    </button>

                    {isAlreadyMember ? (
                      <div className="w-full py-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-center font-bold text-xs rounded-xl flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Vous êtes membre vérifié de ce cercle
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (!isUserEligibleForTontine) {
                            setTontineFormError(
                              "Action refusée : Pour rejoindre une tontine, votre pièce d'identité (CNI/NINA), votre numéro de téléphone vérifié par OTP et le contact d'un proche doivent être validés dans votre profil."
                            );
                            setTimeout(() => setTontineFormError(''), 6000);
                            onGoToProfile();
                            return;
                          }

                          if (circle.participants.length >= circle.totalMembers) {
                            setTontineFormError('Ce cercle de tontine a déjà atteint son quota maximum de participants.');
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
                              phone: emergencyPhone,
                            },
                            isVerified: true,
                            cautionPaid: true,
                            roleTurn: circle.participants.length + 1,
                          };

                          const updatedCircles = tontineCircles.map((c) => {
                            if (c.id === circle.id) {
                              return {
                                ...c,
                                participants: [...c.participants, newMember],
                                status: c.participants.length + 1 >= c.totalMembers ? ('Actif (En Cours)' as const) : c.status,
                              };
                            }
                            return c;
                          });

                          setTontineCircles(updatedCircles);
                          setTontineSuccessMsg(
                            `Félicitations ${userName} ! Vous avez rejoint "${circle.name}" avec votre profil vérifié. Votre caution du 1er mois (${circle.monthlyContribution.toLocaleString('fr-FR')} XOF) a été réservée.`
                          );
                          setTimeout(() => setTontineSuccessMsg(''), 6000);
                        }}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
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

        {/* Création d'une Nouvelle Tontine */}
        <div className="bg-slate-50 p-6 sm:p-8 rounded-3xl border border-slate-200 space-y-6 pt-6 border-t">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Lancement de Cercle Solidaire
            </span>
            <h3 className="text-xl font-bold text-slate-900 mt-1">Créer un Nouveau Cercle de Tontine Agricole</h3>
            <p className="text-xs text-slate-600 mt-1">
              L&apos;initiateur ainsi que chaque participant doivent impérativement avoir fourni et vérifié leur pièce d&apos;identité (CNI / NINA), leur numéro de téléphone et le contact d&apos;un proche dans leur profil.
            </p>
          </div>

          {isUserEligibleForTontine ? (
            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-start sm:items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
                <div>
                  <span className="font-bold text-emerald-950 block">✓ Votre Profil Initiateur est 100% Vérifié &amp; Conforme</span>
                  <span className="text-emerald-800 text-[11px]">
                    <strong>{userName}</strong> · Pièce : <strong>{userDocId}</strong> · Tél : <strong>{userPhone}</strong> · Garant :{' '}
                    <strong>
                      {emergencyName} ({emergencyRelation})
                    </strong>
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
                    Pour créer une tontine agricole, votre profil doit être complet (CNI/NINA, Téléphone OTP, Garant proche) et validé par l&apos;administrateur.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 text-[11px] bg-white p-3 rounded-xl border border-rose-100">
                <span className={userDocId ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-medium'}>
                  {userDocId ? '✓' : '✕'} Identité : {userDocId || 'Non fournie'}
                </span>
                <span className={userPhone ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-medium'}>
                  {userPhone ? '✓' : '✕'} Téléphone : {userPhone || 'Non fourni'}
                </span>
                <span className={emergencyName && emergencyPhone ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-medium'}>
                  {emergencyName && emergencyPhone ? '✓' : '✕'} Proche : {emergencyName || 'Non renseigné'}
                </span>
                <span className={userApprovalStatus === 'Vérifié & Approuvé' ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-medium'}>
                  {userApprovalStatus === 'Vérifié & Approuvé' ? '✓' : '⏳'} Statut : {userApprovalStatus}
                </span>
              </div>

              <button
                type="button"
                onClick={onGoToProfile}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" /> Compléter et Valider mon Profil
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!isUserEligibleForTontine) {
                setTontineFormError(
                  "Impossible de créer la tontine : Votre profil (CNI, Téléphone, Contact Proche/Conjoint) doit d'abord être complet et vérifié."
                );
                setTimeout(() => setTontineFormError(''), 6000);
                return;
              }
              if (!newTontineName.trim()) {
                setTontineFormError('Veuillez donner un nom au cercle de tontine.');
                return;
              }

              const creatorAsParticipant: TontineParticipant = {
                id: 'creator-' + Date.now(),
                name: userName,
                phone: userPhone,
                docId: userDocId,
                emergencyContact: {
                  name: emergencyName,
                  relation: emergencyRelation,
                  phone: emergencyPhone,
                },
                isVerified: true,
                cautionPaid: true,
                roleTurn: 1,
              };

              const allParticipants = [creatorAsParticipant, ...creatorTontineParticipants];
              const invalidParticipant = allParticipants.find(
                (p) =>
                  !p.name?.trim() ||
                  !p.phone?.trim() ||
                  !p.docId?.trim() ||
                  !p.emergencyContact?.name?.trim() ||
                  !p.emergencyContact?.phone?.trim()
              );

              if (invalidParticipant) {
                setTontineFormError(
                  `Le participant "${invalidParticipant.name || 'Inconnu'}" n'a pas toutes ses pièces requises.`
                );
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
                participants: allParticipants,
              };

              setTontineCircles([newCircle, ...tontineCircles]);
              setTontineSuccessMsg(
                `Le cercle de tontine "${newTontineName}" a été créé avec ${allParticipants.length} participants vérifiés !`
              );
              setNewTontineName('');
              setTontineFormError('');
              setTimeout(() => setTontineSuccessMsg(''), 6000);
            }}
            className="space-y-6"
          >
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
                <p className="text-[10px] text-slate-500 mt-1">
                  Caution 1er mois mise en réserve : {(newTontineContribution * newTontineMembers).toLocaleString('fr-FR')} XOF
                </p>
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Objectif d&apos;Intrants Communs (Semences, Engrais Bio, Matériel) *
              </label>
              <input
                type="text"
                value={newTontineIntrants}
                onChange={(e) => setNewTontineIntrants(e.target.value)}
                required
                disabled={!isUserEligibleForTontine}
                className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl bg-white disabled:bg-slate-100 disabled:cursor-not-allowed"
              />
            </div>

            {/* Vérification des Participants */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-600" /> Participants Inscrits &amp; Pièces Obligatoires
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Total : {creatorTontineParticipants.length + 1} participant(s) vérifié(s).
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const sampleVerifiedUsers = [
                        {
                          name: 'Ousmane Diallo',
                          phone: '+223 71 33 55 77',
                          docId: 'CNI-ML-992144',
                          emergency: { name: 'Boubacar Diallo', relation: 'Père', phone: '+223 66 11 44 88' },
                        },
                        {
                          name: 'Fatoumata Diarra',
                          phone: '+223 78 90 12 34',
                          docId: 'CNI-ML-338192',
                          emergency: { name: 'Bakary Diarra', relation: 'Frère / Sœur', phone: '+223 65 43 21 09' },
                        },
                        {
                          name: 'Seydou Keita',
                          phone: '+223 79 55 44 33',
                          docId: 'CNI-ML-441829',
                          emergency: { name: 'Awa Keita', relation: 'Épouse / Conjoint(e)', phone: '+223 66 77 88 99' },
                        },
                      ];
                      const available = sampleVerifiedUsers.find(
                        (s) => !creatorTontineParticipants.some((p) => p.name === s.name)
                      );
                      if (available) {
                        setCreatorTontineParticipants([
                          ...creatorTontineParticipants,
                          {
                            id: 'usr-p-' + Date.now(),
                            name: available.name,
                            phone: available.phone,
                            docId: available.docId,
                            emergencyContact: available.emergency,
                            isVerified: true,
                            cautionPaid: true,
                            roleTurn: creatorTontineParticipants.length + 2,
                          },
                        ]);
                      }
                    }}
                    className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    + Membre Vérifié SenePrime ML
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddParticipantForm(!showAddParticipantForm)}
                    className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    + Nouveau Participant
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-700 text-white font-bold text-[10px] flex items-center justify-center">
                        1
                      </span>
                      <span className="font-bold text-slate-900">{userName} (Vous - Initiateur)</span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 rounded">Fondateur</span>
                    </div>
                    <div className="text-[11px] text-slate-600 pl-7 flex flex-wrap gap-x-3">
                      <span>📞 {userPhone}</span>
                      <span>🪪 {userDocId}</span>
                      <span>
                        🛡️ Proche : {emergencyName} ({emergencyRelation})
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Vérifié
                  </span>
                </div>

                {creatorTontineParticipants.map((p, idx) => (
                  <div
                    key={p.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-800 text-white font-bold text-[10px] flex items-center justify-center">
                          {idx + 2}
                        </span>
                        <span className="font-bold text-slate-900">{p.name}</span>
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 rounded border border-blue-200">
                          Tour #{idx + 2}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 pl-7 flex flex-wrap gap-x-3">
                        <span>📞 {p.phone}</span>
                        <span>🪪 {p.docId}</span>
                        <span>
                          🛡️ {p.emergencyContact.name} ({p.emergencyContact.relation})
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setCreatorTontineParticipants(creatorTontineParticipants.filter((item) => item.id !== p.id))
                      }
                      aria-label={`Retirer ${p.name}`}
                      className="text-slate-400 hover:text-rose-600 font-bold px-2 py-1 self-end md:self-center cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              {showAddParticipantForm && (
                <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-200 space-y-3 mt-3 animate-fadeIn">
                  <div className="flex justify-between items-center">
                    <h5 className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                      <PlusCircle className="w-4 h-4 text-emerald-600" /> Enregistrer un Participant Vérifié
                    </h5>
                    <button
                      type="button"
                      onClick={() => setShowAddParticipantForm(false)}
                      aria-label="Fermer le formulaire participant"
                      className="text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={candName}
                      onChange={(e) => setCandName(e.target.value)}
                      placeholder="Nom & Prénom *"
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    />
                    <input
                      type="text"
                      value={candPhone}
                      onChange={(e) => setCandPhone(e.target.value)}
                      placeholder="Téléphone (+223...)"
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    />
                    <input
                      type="text"
                      value={candDocId}
                      onChange={(e) => setCandDocId(e.target.value)}
                      placeholder="Pièce CNI / NINA"
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={candEmergencyName}
                      onChange={(e) => setCandEmergencyName(e.target.value)}
                      placeholder="Nom du Proche *"
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    />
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
                    <input
                      type="text"
                      value={candEmergencyPhone}
                      onChange={(e) => setCandEmergencyPhone(e.target.value)}
                      placeholder="Téléphone du Proche *"
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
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
                        if (
                          !candName.trim() ||
                          !candPhone.trim() ||
                          !candDocId.trim() ||
                          !candEmergencyName.trim() ||
                          !candEmergencyPhone.trim()
                        ) {
                          setTontineFormError(
                            "Tous les champs (Nom, Téléphone, CNI et Contact d'un proche) sont obligatoires."
                          );
                          return;
                        }
                        setCreatorTontineParticipants([
                          ...creatorTontineParticipants,
                          {
                            id: 'cand-' + Date.now(),
                            name: candName,
                            phone: candPhone,
                            docId: candDocId,
                            emergencyContact: {
                              name: candEmergencyName,
                              relation: candEmergencyRelation,
                              phone: candEmergencyPhone,
                            },
                            isVerified: true,
                            cautionPaid: true,
                            roleTurn: creatorTontineParticipants.length + 2,
                          },
                        ]);
                        setCandName('');
                        setCandPhone('');
                        setCandDocId('');
                        setCandEmergencyName('');
                        setCandEmergencyPhone('');
                        setShowAddParticipantForm(false);
                        setTontineFormError('');
                      }}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm cursor-pointer"
                    >
                      Valider le Participant
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <div className="text-xs text-slate-500">
                💡 La caution du 1er mois est bloquée sur compte séquestre pour sécuriser le dernier mois du cycle.
              </div>
              <button
                type="submit"
                disabled={!isUserEligibleForTontine}
                className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" /> Créer &amp; Lancer le Cercle Solidaire Halal
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Modal Participants */}
      {selectedTontineForParticipants && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tontine-participants-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 md:p-8 space-y-6 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start border-b pb-4">
              <div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  🤝 Registre des Participants Vérifiés &amp; Garanties
                </span>
                <h3 id="tontine-participants-title" className="text-xl md:text-2xl font-bold text-slate-900 mt-2">
                  {selectedTontineForParticipants.name}
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Zone : <strong>{selectedTontineForParticipants.region}</strong> · Initiateur :{' '}
                  <strong>{selectedTontineForParticipants.creatorName}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTontineForParticipants(null)}
                aria-label="Fermer le registre des participants"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 font-bold transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border">
              <div>
                <span className="text-slate-500 block">Cotisation / Mois :</span>
                <span className="text-sm font-bold text-slate-900">
                  {selectedTontineForParticipants.monthlyContribution.toLocaleString('fr-FR')} XOF
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Réserve Caution (1er mois) :</span>
                <span className="text-sm font-bold text-emerald-700">
                  {(
                    selectedTontineForParticipants.monthlyContribution * selectedTontineForParticipants.totalMembers
                  ).toLocaleString('fr-FR')}{' '}
                  XOF
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Participants inscrits :</span>
                <span className="text-sm font-bold text-slate-900">
                  {selectedTontineForParticipants.participants.length} / {selectedTontineForParticipants.totalMembers}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {selectedTontineForParticipants.participants.map((participant, index) => (
                <div
                  key={participant.id}
                  className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">
                        {participant.roleTurn || index + 1}
                      </span>
                      <span className="text-sm font-bold text-slate-900">{participant.name}</span>
                      <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        Tour #{participant.roleTurn || index + 1}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Caution Déposée
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                    <div>
                      <span className="text-slate-500 block text-[11px]">📞 Téléphone :</span>
                      <span className="font-mono font-semibold text-slate-900">{participant.phone}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">🪪 Pièce :</span>
                      <span className="font-mono font-semibold text-slate-900">{participant.docId}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">🛡️ Garant Proche :</span>
                      <span className="font-medium text-slate-900">
                        {participant.emergencyContact.name} ({participant.emergencyContact.relation})
                      </span>
                      <div className="text-[11px] font-mono text-emerald-800">
                        {participant.emergencyContact.phone}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t">
              <button
                type="button"
                onClick={() => setSelectedTontineForParticipants(null)}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer"
              >
                Fermer la Consultation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
