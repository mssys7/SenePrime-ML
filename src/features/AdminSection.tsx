import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Settings, ShieldCheck } from 'lucide-react';
import { PlatformUser, Project, SubmittedApplication } from '../data/types';
import { MILESTONE_PHOTO_OPTIONS } from '../data/projectsData';

interface AdminSectionProps {
  projects: Project[];
  onAddProject: (project: Project) => void;
  submittedApplications: SubmittedApplication[];
  onApproveApplication: (appId: string) => void;
  platformUsers: PlatformUser[];
  onVerifyUserPhone: (userId: string) => void;
  onApproveUser: (userId: string) => void;
  takafulFundTotal: number;
  formatCurrency: (amount: number) => string;
  onResetDemoData: () => void;
  onBack: () => void;
}

export const AdminSection: React.FC<AdminSectionProps> = ({
  projects,
  onAddProject,
  submittedApplications,
  onApproveApplication,
  platformUsers,
  onVerifyUserPhone,
  onApproveUser,
  takafulFundTotal,
  formatCurrency,
  onResetDemoData,
  onBack,
}) => {
  const [adminSubTab, setAdminSubTab] = useState<'overview' | 'projects' | 'compliance' | 'new' | 'users'>('overview');
  const [adminSuccessMsg, setAdminSuccessMsg] = useState('');

  const [newProjName, setNewProjName] = useState('');
  const [newProjCategory, setNewProjCategory] = useState<'Agriculture' | 'Aviculture' | 'Pisciculture' | 'Transformation'>('Agriculture');
  const [newProjEntity, setNewProjEntity] = useState('');
  const [newProjLocation, setNewProjLocation] = useState('');
  const [newProjRegion, setNewProjRegion] = useState('Région de Bamako, Mali');
  const [newProjCost, setNewProjCost] = useState(10000000);
  const [newProjSharePrice, setNewProjSharePrice] = useState(25000);
  const [newProjRoi, setNewProjRoi] = useState(22.0);
  const [newProjDuration, setNewProjDuration] = useState(6);
  const [newProjGuarantee, setNewProjGuarantee] = useState('Nantissement de Matériel & Caution Solidaire');
  const [newProjManagerName, setNewProjManagerName] = useState('');
  const [newProjManagerPhone, setNewProjManagerPhone] = useState('');
  const [newProjDescription, setNewProjDescription] = useState('');
  const [newProjImage, setNewProjImage] = useState(MILESTONE_PHOTO_OPTIONS[0].value);

  const notify = (msg: string) => {
    setAdminSuccessMsg(msg);
    setTimeout(() => setAdminSuccessMsg(''), 3500);
  };

  const handleCreateNewProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim() || !newProjEntity.trim() || !newProjManagerName.trim()) return;

    const totalShares = Math.max(10, Math.round(newProjCost / Math.max(5000, newProjSharePrice)));
    const created: Project = {
      id: 'proj-' + Date.now(),
      name: newProjName,
      category: newProjCategory,
      location: newProjLocation || 'Zone Agricole Principale',
      region: newProjRegion,
      totalCost: newProjCost,
      sharePrice: newProjSharePrice,
      totalShares,
      fundedShares: 0,
      expectedRoi: newProjRoi,
      durationMonths: newProjDuration,
      riskLevel: 'Modéré',
      status: 'Financement Ouvert',
      description:
        newProjDescription || 'Projet agricole certifié et audité, porté par une entité éligible vérifiée au Mali.',
      image: newProjImage,
      gpsCoords: { lat: 12.6392, lng: -8.0029 },
      manager: {
        name: newProjManagerName,
        role: 'Directeur de Projet',
        phone: newProjManagerPhone || '+223 70 00 00 00',
        email: 'contact@porteur-projet.ml',
      },
      milestones: [
        {
          title: 'Validation des garanties et déblocage séquestre',
          month: 'Mois 1',
          completed: true,
          progressPhoto: newProjImage,
        },
        { title: 'Démarrage de la production et intrants', month: 'Mois 2', completed: false },
        { title: 'Suivi agronomique et récolte', month: `Mois ${Math.max(3, newProjDuration - 1)}`, completed: false },
        { title: 'Vente et versement des dividendes', month: `Mois ${newProjDuration}`, completed: false },
      ],
      investorCount: 0,
      guaranteeType: newProjGuarantee,
      eligibleEntity: newProjEntity,
    };

    onAddProject(created);
    notify(`Le projet "${newProjName}" a été publié avec succès !`);
    setNewProjName('');
    setNewProjEntity('');
    setNewProjLocation('');
    setNewProjDescription('');
    setNewProjManagerName('');
    setNewProjManagerPhone('');
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 bg-slate-900 text-white px-3 py-1 rounded-full text-xs font-bold">
              <Settings className="w-3.5 h-3.5" /> Portail Super Admin SenePrime ML
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Administration &amp; Gouvernance Centrale</h2>
            <p className="text-sm text-slate-600">
              Pilotez l&apos;activité, auditez la conformité des projets soumis et validez les comptes utilisateurs.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                notify('Données de démonstration réinitialisées avec succès.');
              }}
              className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
              title="Réinitialiser toutes les données locales"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Réinitialiser démo
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Retour
            </button>
          </div>
        </div>

        {/* Sub-Tabs Navigation */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          <button
            type="button"
            onClick={() => setAdminSubTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              adminSubTab === 'overview' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            📊 Vue d&apos;ensemble &amp; Chiffres
          </button>
          <button
            type="button"
            onClick={() => setAdminSubTab('projects')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              adminSubTab === 'projects' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            🌾 Gestion des Projets ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setAdminSubTab('compliance')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              adminSubTab === 'compliance' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            🛡️ Conformité &amp; Soumissions ({submittedApplications.filter((a) => a.status === 'En attente d’audit').length})
          </button>
          <button
            type="button"
            onClick={() => setAdminSubTab('new')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              adminSubTab === 'new' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            ➕ Publier un Projet
          </button>
          <button
            type="button"
            onClick={() => setAdminSubTab('users')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              adminSubTab === 'users' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            👥 Utilisateurs &amp; KYC ({platformUsers.filter((u) => u.status === 'En attente de vérification').length})
          </button>
        </div>

        {adminSuccessMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{adminSuccessMsg}</span>
          </div>
        )}

        {/* 1. OVERVIEW */}
        {adminSubTab === 'overview' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-1">
                <span className="text-xs text-slate-500 font-medium">Volume Total Financé</span>
                <span className="text-2xl font-bold font-mono text-slate-900 block">
                  {formatCurrency(projects.reduce((acc, p) => acc + p.fundedShares * p.sharePrice, 0))}
                </span>
                <span className="block text-[10px] text-emerald-600 font-semibold">+18.4% ce mois</span>
              </div>
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-1">
                <span className="text-xs text-slate-500 font-medium">Investisseurs Actifs</span>
                <span className="text-2xl font-bold font-mono text-emerald-700 block">
                  {projects.reduce((acc, p) => acc + p.investorCount, 412)}
                </span>
                <span className="block text-[10px] text-slate-500 font-semibold">Diaspora &amp; Local</span>
              </div>
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-1">
                <span className="text-xs text-slate-500 font-medium">Fonds Takaful (Halal)</span>
                <span className="text-2xl font-bold font-mono text-emerald-700 block">
                  {formatCurrency(takafulFundTotal)}
                </span>
                <span className="block text-[10px] text-emerald-600 font-semibold">100% Solidaire</span>
              </div>
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-1">
                <span className="text-xs text-slate-500 font-medium">Commissions (10% Plateforme)</span>
                <span className="text-2xl font-bold font-mono text-slate-900 block">
                  {formatCurrency(projects.reduce((acc, p) => acc + p.fundedShares * p.sharePrice * 0.1, 0))}
                </span>
                <span className="block text-[10px] text-emerald-600 font-semibold">Trésorerie Opérationnelle</span>
              </div>
            </div>

            <div className="bg-emerald-900 text-white p-6 rounded-2xl space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" /> Sécurité &amp; Séquestre Notarié (UEMOA)
              </h3>
              <p className="text-xs text-emerald-100 leading-relaxed">
                Tous les flux financiers transitent par le compte séquestre de l&apos;Étude Notariale Maître Kouyaté à Bamako. Aucun fonds n&apos;est décaissé sans validation des jalons agronomiques.
              </p>
            </div>
          </div>
        )}

        {/* 2. PROJECTS */}
        {adminSubTab === 'projects' && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-slate-900">Liste de tous les projets enregistrés</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 uppercase font-semibold border-b">
                    <th className="p-3">Projet</th>
                    <th className="p-3">Catégorie</th>
                    <th className="p-3">Région</th>
                    <th className="p-3">Coût Total</th>
                    <th className="p-3">Financement</th>
                    <th className="p-3">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {projects.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="p-3 font-sans font-bold text-slate-900">{p.name}</td>
                      <td className="p-3 font-sans text-slate-600">{p.category}</td>
                      <td className="p-3 font-sans text-slate-600">{p.region}</td>
                      <td className="p-3">{formatCurrency(p.totalCost)}</td>
                      <td className="p-3 text-emerald-600 font-bold">
                        {Math.round((p.fundedShares / p.totalShares) * 100)}%
                      </td>
                      <td className="p-3 font-sans">
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[10px] font-semibold">
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. COMPLIANCE */}
        {adminSubTab === 'compliance' && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Dossiers de Projets Soumis en Attente d&apos;Audit</h3>
              <p className="text-xs text-slate-500">Vérification RCCM, titres fonciers et garanties matérielles.</p>
            </div>
            <div className="space-y-4">
              {submittedApplications.map((app) => (
                <div
                  key={app.id}
                  className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-slate-500">Soumis le {app.date}</span>
                    <h4 className="text-sm font-bold text-slate-900">{app.name}</h4>
                    <p className="text-xs text-slate-600 font-medium">
                      Porteur : {app.entity} ({app.region})
                    </p>
                    <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1 pt-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Garantie proposée : {app.guarantee}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        app.status === 'Conforme & Validé' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {app.status}
                    </span>
                    {app.status === 'En attente d’audit' && (
                      <button
                        type="button"
                        onClick={() => {
                          onApproveApplication(app.id);
                          notify(`Le dossier "${app.name}" a été certifié conforme par le Notaire !`);
                        }}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm cursor-pointer"
                      >
                        Valider l&apos;Audit
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. NEW PROJECT */}
        {adminSubTab === 'new' && (
          <form onSubmit={handleCreateNewProject} className="space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-slate-900">Formulaire de Publication d&apos;une Nouvelle Campagne</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nom du Projet *</label>
                <input
                  type="text"
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  placeholder="Ex: Culture de Sésame Bio de San"
                  required
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Filière *</label>
                <select
                  value={newProjCategory}
                  onChange={(e) => setNewProjCategory(e.target.value as any)}
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl bg-white"
                >
                  <option value="Agriculture">Agriculture</option>
                  <option value="Aviculture">Aviculture</option>
                  <option value="Pisciculture">Pisciculture</option>
                  <option value="Transformation">Transformation</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Entité Éligible (RCCM) *</label>
                <input
                  type="text"
                  value={newProjEntity}
                  onChange={(e) => setNewProjEntity(e.target.value)}
                  placeholder="Ex: GIE Sésame San"
                  required
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Région *</label>
                <input
                  type="text"
                  value={newProjRegion}
                  onChange={(e) => setNewProjRegion(e.target.value)}
                  required
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Localité / Site *</label>
                <input
                  type="text"
                  value={newProjLocation}
                  onChange={(e) => setNewProjLocation(e.target.value)}
                  placeholder="Ex: Périmètre irrigué de San"
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Image de présentation</label>
                <select
                  value={newProjImage}
                  onChange={(e) => setNewProjImage(e.target.value)}
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl bg-white"
                >
                  {MILESTONE_PHOTO_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Coût Total (XOF) *</label>
                <input
                  type="number"
                  value={newProjCost}
                  onChange={(e) => setNewProjCost(Number(e.target.value))}
                  required
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Prix de la Part (XOF) *</label>
                <input
                  type="number"
                  value={newProjSharePrice}
                  onChange={(e) => setNewProjSharePrice(Number(e.target.value))}
                  required
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ROI Cible (%) *</label>
                <input
                  type="number"
                  step="0.5"
                  value={newProjRoi}
                  onChange={(e) => setNewProjRoi(Number(e.target.value))}
                  required
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Durée (Mois) *</label>
                <input
                  type="number"
                  min={2}
                  max={24}
                  value={newProjDuration}
                  onChange={(e) => setNewProjDuration(Number(e.target.value))}
                  required
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Porteur / Gestionnaire *</label>
                <input
                  type="text"
                  value={newProjManagerName}
                  onChange={(e) => setNewProjManagerName(e.target.value)}
                  placeholder="Nom du responsable"
                  required
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Téléphone de Contact *</label>
                <input
                  type="text"
                  value={newProjManagerPhone}
                  onChange={(e) => setNewProjManagerPhone(e.target.value)}
                  placeholder="+223 70..."
                  required
                  className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Garantie Offerte (Notariée) *</label>
              <input
                type="text"
                value={newProjGuarantee}
                onChange={(e) => setNewProjGuarantee(e.target.value)}
                required
                className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description Détaillée *</label>
              <textarea
                rows={3}
                value={newProjDescription}
                onChange={(e) => setNewProjDescription(e.target.value)}
                required
                className="w-full px-4 py-2 text-xs border border-slate-300 rounded-xl"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer"
            >
              Publier la Campagne
            </button>
          </form>
        )}

        {/* 5. USERS KYC */}
        {adminSubTab === 'users' && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Vérification des Comptes Investisseurs &amp; Promoteurs
              </h3>
              <p className="text-xs text-slate-500">
                Approuvez l&apos;identité et les documents légaux des utilisateurs (synchronisé en direct avec le Profil).
              </p>
            </div>
            <div className="space-y-4">
              {platformUsers.map((usr) => (
                <div
                  key={usr.id}
                  className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-900">{usr.name}</span>
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[10px] font-bold">
                        {usr.role}
                      </span>
                      <span className="px-2 py-0.5 bg-slate-200 text-slate-800 rounded text-[10px] font-medium">
                        {usr.phoneCountry}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {usr.email} · {usr.entity}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-500 pt-0.5">
                      <span>Pièce : {usr.docNumber}</span>
                      <span className="flex items-center gap-1">
                        📞 <strong className="text-slate-800">{usr.phone}</strong>
                        {usr.phoneVerified ? (
                          <span className="text-emerald-700 bg-emerald-100/70 border border-emerald-200 px-1.5 rounded text-[10px] font-bold flex items-center gap-0.5">
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" /> {usr.phoneMethod}
                          </span>
                        ) : (
                          <span className="text-amber-700 bg-amber-100/70 border border-amber-200 px-1.5 rounded text-[10px] font-bold">
                            ⚠️ Non Vérifié
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap">
                    {!usr.phoneVerified && (
                      <button
                        type="button"
                        onClick={() => {
                          onVerifyUserPhone(usr.id);
                          notify(`Numéro de ${usr.name} certifié par WhatsApp OTP !`);
                        }}
                        className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-bold rounded-lg border border-amber-300 cursor-pointer"
                      >
                        Valider Téléphone OTP
                      </button>
                    )}
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        usr.status === 'Vérifié & Approuvé'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {usr.status}
                    </span>
                    {usr.status === 'En attente de vérification' && (
                      <button
                        type="button"
                        onClick={() => {
                          onApproveUser(usr.id);
                          notify(`Le compte de ${usr.name} a été vérifié et approuvé avec succès !`);
                        }}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm cursor-pointer"
                      >
                        Approuver l&apos;Agrément
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
