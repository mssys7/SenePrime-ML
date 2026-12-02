import React from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight, Globe, MapPin, Smartphone, Sparkles } from 'lucide-react';
import { calculateDiasporaSavings } from '../utils/paymentAndImpact';

interface DiasporaSectionProps {
  userPhone: string;
  userPhoneVerified: boolean;
  userPhoneVerifiedMethod: string;
  userPhoneCountry: string;
  onOpenOtpModal: () => void;
  onJoinSikassoSyndicate: () => void;
  onLocateOfficeDuNiger: () => void;
  onBackConcept: () => void;
  onExploreDiscover: () => void;
}

export const DiasporaSection: React.FC<DiasporaSectionProps> = ({
  userPhone,
  userPhoneVerified,
  userPhoneVerifiedMethod,
  userPhoneCountry,
  onOpenOtpModal,
  onJoinSikassoSyndicate,
  onLocateOfficeDuNiger,
  onBackConcept,
  onExploreDiscover,
}) => {
  const sampleSavings = calculateDiasporaSavings(500000);

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-3 py-1 text-xs font-semibold">
            <Globe className="w-4 h-4 text-emerald-600" /> Espace Spécial Diaspora Malienne
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            Investissez depuis l&apos;Étranger en Toute Simplicité
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Que vous soyez à Paris, Washington ou Bruxelles, SenePrime ML facilite vos investissements au pays avec un convertisseur multidevises en temps réel, des alertes WhatsApp et la possibilité de nommer un mandataire familial au Mali.
          </p>
        </div>

        {/* Highlight Économie Remittance */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5">
            <Sparkles className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <strong className="text-emerald-950 block">Zéro frais de transfert caché sur vos apports</strong>
              <span className="text-emerald-800">
                Pour 500 000 XOF investis par carte ou SEPA, vous économisez{' '}
                <strong>{sampleSavings.netSavedEur} €</strong> (~{sampleSavings.traditionalFeesXof.toLocaleString('fr-FR')} XOF) face aux agences classiques.
              </span>
            </div>
          </div>
          <span className="text-[11px] font-mono font-bold bg-white text-emerald-800 px-3 py-1 rounded-xl border border-emerald-200 shrink-0 self-start sm:self-center">
            0% Commission Transfert
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center">
              €/$
            </div>
            <h3 className="text-sm font-bold text-slate-900">Conversion Multidevises</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Affichez et calculez vos investissements en Euros (€) ou Dollars ($) avec conversion automatique en Franc CFA (XOF).
            </p>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center">
              📱
            </div>
            <h3 className="text-sm font-bold text-slate-900">Alertes WhatsApp &amp; SMS</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Recevez des notifications en direct sur votre numéro international pour chaque jalon validé ou dividende versé.
            </p>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center">
              🤝
            </div>
            <h3 className="text-sm font-bold text-slate-900">Mandataire Familial</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Désignez un proche de confiance au Mali pour effectuer des visites de terrain en votre nom sur les parcelles GPS.
            </p>
          </div>
        </div>

        {/* Guide Détaillé : Procédure OTP */}
        <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 text-white rounded-3xl p-6 md:p-8 space-y-6 shadow-lg border border-emerald-800/40">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800 text-emerald-300 text-xs font-bold">
                <Smartphone className="w-3.5 h-3.5" /> Sécurité &amp; Conformité Diaspora
              </span>
              <h3 className="text-xl md:text-2xl font-bold text-white">
                Comment Vérifier les Numéros de Téléphone de la Diaspora ?
              </h3>
              <p className="text-xs text-emerald-200 max-w-2xl leading-relaxed">
                Pour garantir la conformité juridique (actes OHADA &amp; BCEAO) et prévenir toute fraude dans les tontines et les dividendes, les numéros internationaux font l&apos;objet d&apos;un protocole en 4 étapes :
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenOtpModal}
              className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5 shrink-0 self-start md:self-center cursor-pointer"
            >
              <Smartphone className="w-4 h-4" />
              Tester la Vérification OTP
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10 space-y-2">
              <div className="w-7 h-7 bg-amber-400 text-slate-950 rounded-lg flex items-center justify-center font-bold text-xs">
                1
              </div>
              <h4 className="text-xs font-bold text-white">Format E.164 &amp; Indicatif</h4>
              <p className="text-[11px] text-emerald-100/90 leading-relaxed">
                Saisie avec indicatif pays (+33 France, +1 USA/Canada, +34 Espagne, +225 RCI, etc.) pour normaliser le routage télécom.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10 space-y-2">
              <div className="w-7 h-7 bg-amber-400 text-slate-950 rounded-lg flex items-center justify-center font-bold text-xs">
                2
              </div>
              <h4 className="text-xs font-bold text-white">WhatsApp Business OTP</h4>
              <p className="text-[11px] text-emerald-100/90 leading-relaxed">
                Envoi d&apos;un code chiffré à 6 chiffres par l&apos;API officielle WhatsApp. 100% de délivrabilité, sans frais de roaming transfrontalier.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10 space-y-2">
              <div className="w-7 h-7 bg-amber-400 text-slate-950 rounded-lg flex items-center justify-center font-bold text-xs">
                3
              </div>
              <h4 className="text-xs font-bold text-white">Rapprochement KYC</h4>
              <p className="text-[11px] text-emerald-100/90 leading-relaxed">
                Concordance entre le titulaire de la ligne et le passeport malien, la carte consulaire ou le titre de séjour étranger.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10 space-y-2">
              <div className="w-7 h-7 bg-amber-400 text-slate-950 rounded-lg flex items-center justify-center font-bold text-xs">
                4
              </div>
              <h4 className="text-xs font-bold text-white">Contact Référent au Mali</h4>
              <p className="text-[11px] text-emerald-100/90 leading-relaxed">
                Contre-validation téléphonique auprès du conjoint ou parent résidant au Mali (+223) pour parer à tout risque d&apos;usurpation.
              </p>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-white font-bold block">Votre Numéro Diaspora Actuel : {userPhone}</span>
                <span className="text-emerald-300 text-[11px]">
                  Statut :{' '}
                  {userPhoneVerified
                    ? `Vérifié ✓ (${userPhoneVerifiedMethod} - ${userPhoneCountry})`
                    : 'En attente de vérification OTP'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenOtpModal}
              className="text-amber-300 hover:text-amber-200 text-xs font-semibold underline cursor-pointer"
            >
              {userPhoneVerified ? 'Re-vérifier ou changer de numéro' : 'Certifier ce numéro'}
            </button>
          </div>
        </div>

        {/* Cercles d'Investissement Diaspora */}
        <div className="bg-slate-50 rounded-3xl border border-slate-200 p-6 md:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider block">
                Co-Investissement Communautaire
              </span>
              <h3 className="text-lg md:text-xl font-black text-slate-900">
                Cercles &amp; Syndicats d&apos;Investissement Diaspora
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Mutualisez vos capitaux en famille ou entre membres d&apos;une même association pour débloquer des parcelles entières.
              </p>
            </div>
            <span className="text-xs font-mono font-bold bg-white text-emerald-800 px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs self-start sm:self-auto">
              🤝 Séquestre Partagé
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            {/* Cercle 1 */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  France (Paris &amp; Île-de-France)
                </span>
                <span className="text-[10px] font-mono font-bold text-slate-500">12 membres actifs</span>
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-slate-900">Club Diaspora Sikasso Solidaire</h4>
                <p className="text-[11px] text-slate-500">Actif ciblé : Hub de Mangues &amp; Unité Frigorifique</p>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-500">Parts financées :</span>
                  <span className="font-mono font-bold text-emerald-700">42 / 50 parts (84%)</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full w-[84%]" />
                </div>
              </div>
              <button
                type="button"
                onClick={onJoinSikassoSyndicate}
                className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200 transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>Rejoindre ce Cercle (Sikasso)</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Cercle 2 */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                  USA &amp; Canada
                </span>
                <span className="text-[10px] font-mono font-bold text-slate-500">8 membres</span>
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-slate-900">Syndicat Familial Diarra &amp; Alliés</h4>
                <p className="text-[11px] text-slate-500">Actif ciblé : Riziculture Office du Niger</p>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-500">Parts financées :</span>
                  <span className="font-mono font-bold text-emerald-700">30 / 30 parts (100% Finalisé ✓)</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full w-full" />
                </div>
              </div>
              <button
                type="button"
                onClick={onLocateOfficeDuNiger}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                <span>Voir la Parcelle sur la Carte</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center bg-emerald-50 border border-emerald-200 p-6 rounded-2xl">
          <button
            type="button"
            onClick={onBackConcept}
            className="px-4 py-2 bg-white text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Retour au Concept
          </button>
          <button
            type="button"
            onClick={onExploreDiscover}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm cursor-pointer"
          >
            Explorer les Projets
          </button>
        </div>
      </div>
    </div>
  );
};
