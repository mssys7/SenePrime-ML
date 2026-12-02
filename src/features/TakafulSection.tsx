import React from 'react';
import {
  ArrowLeft,
  BarChart3,
  ChevronRight,
  Coins,
  HandCoins,
  HelpCircle,
  Repeat,
  Scale,
  ShieldCheck,
  Sprout,
  TrendingUp,
  Users,
} from 'lucide-react';

interface TakafulSectionProps {
  takafulFundTotal: number;
  takafulDonationAmount: number;
  setTakafulDonationAmount: (amt: number) => void;
  takafulSuccessMsg: string;
  onContributeTakaful: () => void;
  takafulRoleTab: 'investor' | 'farmer' | 'tontine';
  setTakafulRoleTab: (tab: 'investor' | 'farmer' | 'tontine') => void;
  takafulSimCapital: number;
  setTakafulSimCapital: (cap: number) => void;
  takafulFaqOpen: number | null;
  setTakafulFaqOpen: (idx: number | null) => void;
  formatCurrency: (amount: number) => string;
  onBack: () => void;
}

export const TakafulSection: React.FC<TakafulSectionProps> = ({
  takafulFundTotal,
  takafulDonationAmount,
  setTakafulDonationAmount,
  takafulSuccessMsg,
  onContributeTakaful,
  takafulRoleTab,
  setTakafulRoleTab,
  takafulSimCapital,
  setTakafulSimCapital,
  takafulFaqOpen,
  setTakafulFaqOpen,
  formatCurrency,
  onBack,
}) => {
  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full px-3 py-1 text-xs font-semibold">
            <HandCoins className="w-4 h-4 text-emerald-600" /> Mutuelle de Solidarité Agricole (Takaful)
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
            Comment fonctionne l&apos;Assurance Takaful pour les Utilisateurs ?
          </h2>
          <p className="text-sm md:text-base text-slate-600 leading-relaxed max-w-4xl">
            Le <strong>Takaful</strong> (التكافل) est un système d&apos;assurance coopératif fondé sur la solidarité mutuelle (<em>Tabarru&apos;</em>).
            Contrairement à l&apos;assurance commerciale conventionnelle qui génère du profit sur le risque et pratique des intérêts usuraires (<em>Riba</em>), le Takaful est un <strong>fonds commun d&apos;entraide</strong> : les utilisateurs mettent en commun leurs ressources pour s&apos;épauler en cas de coup dur climatique, en conformité totale avec la finance islamique.
          </p>
        </div>

        {/* Bannière de Réserve Solidaire */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-gradient-to-br from-emerald-900 via-emerald-950 to-slate-900 text-white p-6 md:p-8 rounded-3xl shadow-xl">
          <div className="md:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-800/80 text-emerald-300 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Compte Cantonné &amp; Garanti
            </div>
            <div className="text-xs text-emerald-200 font-semibold uppercase tracking-wider">
              Réserve Mutuelle Takaful Disponible
            </div>
            <div className="text-3xl md:text-4xl font-mono font-black text-amber-300">
              {formatCurrency(takafulFundTotal)}
            </div>
            <p className="text-xs text-emerald-100/90 leading-relaxed">
              Ce fonds de réserve appartient <strong>exclusivement à la communauté</strong> des souscripteurs. Il est placé sans intérêts et supervisé par le Comité d&apos;Éthique &amp; Charia de SenePrime ML à Bamako.
            </p>
          </div>

          <div className="md:col-span-5 bg-white/10 backdrop-blur-sm p-4 md:p-5 rounded-2xl border border-white/10 flex flex-col justify-between space-y-3">
            <span className="text-xs text-emerald-100 font-medium flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-300" /> Alimenter la solidarité mutuelle (Tabarru&apos;) :
            </span>
            <div className="flex gap-2">
              <input
                type="number"
                min={1000}
                step={1000}
                value={takafulDonationAmount}
                onChange={(e) => setTakafulDonationAmount(Math.max(1000, Number(e.target.value) || 1000))}
                className="px-3 py-2 text-xs font-mono text-slate-900 bg-white rounded-xl w-full border-0 focus:ring-2 focus:ring-amber-400 font-bold"
              />
              <button
                type="button"
                onClick={onContributeTakaful}
                className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow transition-colors shrink-0 flex items-center gap-1 cursor-pointer"
              >
                Contribuer
              </button>
            </div>
            {takafulSuccessMsg ? (
              <span className="text-[11px] text-amber-200 font-medium leading-tight">{takafulSuccessMsg}</span>
            ) : (
              <span className="text-[10px] text-emerald-200">
                Quote-part déductible sous forme de don d&apos;entraide fraternel.
              </span>
            )}
          </div>
        </div>

        {/* Navigation par Rôle Utilisateur */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" /> Comment ça marche selon votre profil :
            </h3>
            <span className="text-xs text-slate-500 hidden sm:inline">Sélectionnez votre cas d&apos;usage</span>
          </div>

          <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-2xl">
            <button
              type="button"
              onClick={() => setTakafulRoleTab('investor')}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                takafulRoleTab === 'investor'
                  ? 'bg-white text-emerald-900 shadow-sm border border-emerald-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>Pour l&apos;Investisseur</span>
            </button>
            <button
              type="button"
              onClick={() => setTakafulRoleTab('farmer')}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                takafulRoleTab === 'farmer'
                  ? 'bg-white text-emerald-900 shadow-sm border border-emerald-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sprout className="w-4 h-4 text-emerald-600" />
              <span>Pour l&apos;Agriculteur</span>
            </button>
            <button
              type="button"
              onClick={() => setTakafulRoleTab('tontine')}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                takafulRoleTab === 'tontine'
                  ? 'bg-white text-emerald-900 shadow-sm border border-emerald-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Repeat className="w-4 h-4 text-emerald-600" />
              <span>Membres de Tontine</span>
            </button>
          </div>

          {takafulRoleTab === 'investor' && (
            <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-6 space-y-5 animate-fadeIn">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-emerald-100 rounded-xl text-emerald-800 shrink-0">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-emerald-950">Protection Intégrée du Capital Investi</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    En tant qu&apos;investisseur (particulier au Mali ou diaspora), vous participez à des projets agricoles réels tout en dormant sur vos deux oreilles face aux aléas climatiques.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                  <div className="w-7 h-7 bg-emerald-100 text-emerald-800 rounded-lg flex items-center justify-center text-xs font-bold">
                    1
                  </div>
                  <h5 className="text-xs font-bold text-slate-900">Inclusion Automatique</h5>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    1,5% à 2% du montant de votre souscription est affecté au fonds mutuel sous forme de <em>Tabarru&apos;</em> (cotisation solidaire).
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                  <div className="w-7 h-7 bg-emerald-100 text-emerald-800 rounded-lg flex items-center justify-center text-xs font-bold">
                    2
                  </div>
                  <h5 className="text-xs font-bold text-slate-900">Amortisseur en cas d&apos;aléa</h5>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Si une sécheresse, inondation ou invasion parasitaire détruit la récolte, le fonds indemnise les pertes directes pour sauvegarder votre capital.
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                  <div className="w-7 h-7 bg-emerald-100 text-emerald-800 rounded-lg flex items-center justify-center text-xs font-bold">
                    3
                  </div>
                  <h5 className="text-xs font-bold text-slate-900">Partage des Surplus</h5>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Si aucun sinistre n&apos;a lieu durant la campagne, l&apos;excédent de gestion renforce la réserve ou fait l&apos;objet d&apos;un retour aux sociétaires.
                  </p>
                </div>
              </div>
            </div>
          )}

          {takafulRoleTab === 'farmer' && (
            <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-6 space-y-5 animate-fadeIn">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-amber-100 rounded-xl text-amber-800 shrink-0">
                  <Sprout className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-amber-950">Filet de Sauvegarde Fraternel pour l&apos;Agriculteur</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Aucun agriculteur partenaire de SenePrime ML ne se retrouve ruiné ou poursuivi en justice lors d&apos;un choc climatique imprévisible.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl border border-amber-100 space-y-2">
                  <div className="w-7 h-7 bg-amber-100 text-amber-800 rounded-lg flex items-center justify-center text-xs font-bold">
                    1
                  </div>
                  <h5 className="text-xs font-bold text-slate-900">Déclaration Rapide</h5>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    L&apos;exploitant signale le sinistre via WhatsApp ou l&apos;application avec coordonnées GPS et photos certifiées.
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-amber-100 space-y-2">
                  <div className="w-7 h-7 bg-amber-100 text-amber-800 rounded-lg flex items-center justify-center text-xs font-bold">
                    2
                  </div>
                  <h5 className="text-xs font-bold text-slate-900">Expertise Indépendante</h5>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Vérification croisée avec les relevés pluviométriques satellitaires et constat sur site par nos agronomes.
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-amber-100 space-y-2">
                  <div className="w-7 h-7 bg-amber-100 text-amber-800 rounded-lg flex items-center justify-center text-xs font-bold">
                    3
                  </div>
                  <h5 className="text-xs font-bold text-slate-900">Versement Mobile Money</h5>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Déblocage sous 72h via Orange Money ou Wave pour financer le réensemencement ou couvrir les intrants perdus.
                  </p>
                </div>
              </div>
            </div>
          )}

          {takafulRoleTab === 'tontine' && (
            <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-6 space-y-5 animate-fadeIn">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-emerald-100 rounded-xl text-emerald-800 shrink-0">
                  <Repeat className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-emerald-950">Garantie de Continuité des Cercles de Tontine</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Le Takaful protège les membres d&apos;une tontine contre la défaillance imprévue d&apos;un participant (urgence médicale, deuil, perte de récolte).
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                  <div className="w-7 h-7 bg-emerald-100 text-emerald-800 rounded-lg flex items-center justify-center text-xs font-bold">
                    1
                  </div>
                  <h5 className="text-xs font-bold text-slate-900">Micro-Cotisation Commune</h5>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Chaque tour de tontine intègre une infime réserve solidaire collective qui ne quitte pas le cercle.
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                  <div className="w-7 h-7 bg-emerald-100 text-emerald-800 rounded-lg flex items-center justify-center text-xs font-bold">
                    2
                  </div>
                  <h5 className="text-xs font-bold text-slate-900">Pas de Rupture de Tour</h5>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    En cas de force majeure, le fonds compense temporairement la mise pour ne pas bloquer les autres membres.
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-emerald-100 space-y-2">
                  <div className="w-7 h-7 bg-emerald-100 text-emerald-800 rounded-lg flex items-center justify-center text-xs font-bold">
                    3
                  </div>
                  <h5 className="text-xs font-bold text-slate-900">Zéro Intérêt de Retard</h5>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Aucun intérêt punitif ni agio (conforme Charia), favorisant l&apos;étalement digne.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Simulateur Takaful */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold">
                <BarChart3 className="w-3.5 h-3.5" /> Simulateur Transparent
              </span>
              <h3 className="text-xl font-bold mt-2 text-white">
                Simulez la Protection Takaful sur votre Investissement
              </h3>
            </div>
            <div className="text-xs text-slate-400 max-w-xs">
              Visualisez instantanément la part de solidarité (Tabarru&apos;) et le capital protégé.
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm font-semibold">
              <span className="text-slate-300">Montant d&apos;Investissement Envisagé :</span>
              <span className="font-mono text-amber-300 text-lg">{formatCurrency(takafulSimCapital)}</span>
            </div>

            <input
              type="range"
              min={25000}
              max={2000000}
              step={25000}
              value={takafulSimCapital}
              onChange={(e) => setTakafulSimCapital(Number(e.target.value))}
              className="w-full accent-amber-400 h-2 bg-slate-800 rounded-lg cursor-pointer"
            />

            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>25 000 FCFA</span>
              <span>1 000 000 FCFA</span>
              <span>2 000 000 FCFA</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
              <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">
                Don Solidaire (Tabarru&apos; 2%)
              </span>
              <div className="text-xl font-mono font-bold text-white mt-1">
                {formatCurrency(Math.round(takafulSimCapital * 0.02))}
              </div>
              <span className="text-[10px] text-emerald-300 mt-1 block">Alimente la réserve collective</span>
            </div>

            <div className="bg-emerald-950/60 border border-emerald-500/30 p-4 rounded-2xl">
              <span className="text-[11px] text-emerald-300 uppercase font-bold tracking-wider">
                Capital Couvert en Cas de Choc
              </span>
              <div className="text-xl font-mono font-bold text-emerald-400 mt-1">
                {formatCurrency(Math.round(takafulSimCapital * 0.9))}
              </div>
              <span className="text-[10px] text-slate-300 mt-1 block">Garantie mutuelle jusqu&apos;à 90%</span>
            </div>

            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
              <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">
                Participation aux Surplus
              </span>
              <div className="text-xl font-mono font-bold text-amber-300 mt-1">Éligible</div>
              <span className="text-[10px] text-slate-400 mt-1 block">Redistribution si 0 sinistre</span>
            </div>
          </div>
        </div>

        {/* Tableau Comparatif */}
        <div className="space-y-4 pt-4">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Scale className="w-5 h-5 text-emerald-700" /> Assurance Classique vs. Mutuelle Takaful SenePrime ML
          </h3>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Critère Clé</th>
                  <th className="p-3.5 text-rose-800 bg-rose-50/50">Assurance Conventionnelle</th>
                  <th className="p-3.5 text-emerald-900 bg-emerald-50/50">Takaful SenePrime ML (Halal)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-600">
                <tr>
                  <td className="p-3.5 font-bold text-slate-800">Propriété des Cotisations</td>
                  <td className="p-3.5">Appartient aux actionnaires de la compagnie d&apos;assurance</td>
                  <td className="p-3.5 font-semibold text-emerald-900 bg-emerald-50/30">
                    Reste la propriété collective des participants (compte cantonné)
                  </td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-slate-800">Intérêts Usuraires (Riba)</td>
                  <td className="p-3.5 text-rose-700">Placements financiers avec intérêts spéculatifs</td>
                  <td className="p-3.5 font-semibold text-emerald-900 bg-emerald-50/30">
                    Strictement zéro intérêt (comptes sans usure certifiés)
                  </td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-slate-800">Bénéfices si 0 Sinistre</td>
                  <td className="p-3.5">Conservés comme profit par l&apos;assureur privé</td>
                  <td className="p-3.5 font-semibold text-emerald-900 bg-emerald-50/30">
                    Partage des surplus (<em>Surplus Sharing</em>) ou mise en réserve
                  </td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-slate-800">Relation entre Assurés</td>
                  <td className="p-3.5">Client individuel face à une corporation commerciale</td>
                  <td className="p-3.5 font-semibold text-emerald-900 bg-emerald-50/30">
                    Pacte de solidarité mutuelle et fraternelle (<em>Tabarru&apos;</em>)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ Accordéon */}
        <div className="space-y-3 pt-4">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-700" /> Questions Fréquentes sur le Takaful
          </h3>

          <div className="space-y-2">
            {[
              {
                q: 'Comment est garantie la conformité islamique (Charia) ?',
                a: "SenePrime ML collabore avec des érudits et juristes en finance islamique au Mali. Les fonds de la mutuelle ne transitent par aucun placement rémunéré par intérêt (Riba). Le contrat est rédigé sous la forme légale de donation mutuelle conditionnelle (Tabarru').",
              },
              {
                q: 'Quels sinistres agricoles sont exactement pris en charge ?',
                a: "Sont couverts les événements de force majeure d'origine climatique et environnementale : sécheresse prolongée constatée par satellite, inondations fluviales (crues du Niger), attaques massives de criquets ou chenilles légionnaires, et épizooties avicoles majeures certifiées par les services vétérinaires de l'État.",
              },
              {
                q: 'Comment un agriculteur déclare-t-il un sinistre ?',
                a: "La déclaration se fait directement depuis l'application ou auprès du superviseur agronomique régional de SenePrime ML. Une équipe d'experts indépendants valide l'impact sous 48h, et l'indemnisation est versée directement sur le portefeuille mobile (Wave ou Orange Money).",
              },
              {
                q: 'Dois-je payer un supplément pour bénéficier du Takaful ?',
                a: 'Non, pour les projets ouverts à l’investissement, la contribution solidaire (1.5% à 2%) est déjà intégrée de manière transparente dans la structure du projet. Vous pouvez également effectuer une contribution volontaire au fonds commun pour augmenter la réserve globale.',
              },
            ].map((faq, idx) => (
              <div key={idx} className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50">
                <button
                  type="button"
                  onClick={() => setTakafulFaqOpen(takafulFaqOpen === idx ? null : idx)}
                  className="w-full text-left p-4 flex justify-between items-center gap-4 text-xs font-bold text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center text-[11px] shrink-0">
                      ?
                    </span>
                    {faq.q}
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      takafulFaqOpen === idx ? 'rotate-90 text-emerald-600' : ''
                    }`}
                  />
                </button>
                {takafulFaqOpen === idx && (
                  <div className="p-4 pt-1 text-xs text-slate-600 border-t border-slate-200 bg-white leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-start pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Retour au Tableau de Bord
          </button>
        </div>
      </div>
    </div>
  );
};
