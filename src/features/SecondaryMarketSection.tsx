import React, { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle2, PlusCircle, Repeat, ShieldCheck } from 'lucide-react';
import { SecondaryListing, UserInvestment } from '../data/types';

interface SecondaryMarketSectionProps {
  secondaryListings: SecondaryListing[];
  myInvestments: UserInvestment[];
  sellerName: string;
  sellerRegion: string;
  formatCurrency: (amount: number) => string;
  onBuyListing: (listingId: string) => void;
  onSellShares: (investmentId: string, sharesToSell: number, pricePerShare: number) => void;
  onBack: () => void;
}

export const SecondaryMarketSection: React.FC<SecondaryMarketSectionProps> = ({
  secondaryListings,
  myInvestments,
  sellerName,
  sellerRegion,
  formatCurrency,
  onBuyListing,
  onSellShares,
  onBack,
}) => {
  const [marketBanner, setMarketBanner] = useState('');
  const [selectedInvId, setSelectedInvId] = useState<string>(myInvestments[0]?.id || '');
  const [sharesToSell, setSharesToSell] = useState<number>(1);
  const [askingPrice, setAskingPrice] = useState<number>(22000);

  useEffect(() => {
    if (myInvestments.length > 0 && !myInvestments.some((i) => i.id === selectedInvId)) {
      setSelectedInvId(myInvestments[0].id);
    }
  }, [myInvestments, selectedInvId]);

  const selectedInvestment = myInvestments.find((i) => i.id === selectedInvId) || myInvestments[0] || null;

  useEffect(() => {
    if (selectedInvestment) {
      const unitVal = Math.round(selectedInvestment.investedAmount / Math.max(1, selectedInvestment.shares));
      setAskingPrice(Math.round(unitVal * 1.05));
      setSharesToSell(1);
    }
  }, [selectedInvestment?.id]);

  const handleBuy = (item: SecondaryListing) => {
    onBuyListing(item.id);
    setMarketBanner(
      `Achat confirmé de ${item.shares} part(s) sur "${item.projectName}" (${formatCurrency(
        item.shares * item.pricePerShare
      )}). Les parts ont été transférées vers votre portefeuille sous séquestre notarié.`
    );
    setTimeout(() => setMarketBanner(''), 6000);
  };

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvestment) return;
    onSellShares(selectedInvestment.id, sharesToSell, askingPrice);
    setMarketBanner(
      `Votre offre de cession (${sharesToSell} part(s) de "${selectedInvestment.projectName}" à ${formatCurrency(
        askingPrice
      )}/part) est désormais publiée sur le marché secondaire.`
    );
    setTimeout(() => setMarketBanner(''), 6000);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-3 py-1 text-xs font-semibold">
            <Repeat className="w-4 h-4 text-emerald-600" /> Bourse Intercommunautaire de Liquidité
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Marché Secondaire de Revente de Parts</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Besoin de liquidités avant la fin d&apos;un cycle de récolte ? Mettez vos parts en vente ou rachetez les parts d&apos;autres investisseurs de la communauté avec transfert notarié instantané.
          </p>
        </div>

        {marketBanner && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 rounded-2xl text-xs font-semibold flex items-start gap-2 animate-fadeIn">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>{marketBanner}</span>
          </div>
        )}

        {/* Offres disponibles à l'achat */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-white font-bold text-xs text-slate-700 flex items-center justify-between">
            <span>Offres de Revente Disponibles ({secondaryListings.length})</span>
            <span className="text-[11px] font-medium text-emerald-700 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Séquestre UEMOA vérifié
            </span>
          </div>

          {secondaryListings.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 bg-white">
              Toutes les offres disponibles viennent d&apos;être rachetées ! Mettez vos parts en vente ci-dessous.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {secondaryListings.map((item) => (
                <div
                  key={item.id}
                  className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white"
                >
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{item.projectName}</h4>
                    <span className="text-[11px] text-slate-500 font-mono">
                      Vendeur : {item.sellerName} · {item.region}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                    <div className="md:text-right">
                      <span className="text-xs font-bold font-mono text-emerald-700 block">
                        {item.shares} Part(s) à {formatCurrency(item.pricePerShare)}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Total : {formatCurrency(item.shares * item.pricePerShare)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBuy(item)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
                    >
                      Racheter
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Formulaire pour céder ses propres parts */}
        <div className="bg-emerald-50/50 rounded-2xl border border-emerald-200 p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <PlusCircle className="w-4 h-4 text-emerald-600" /> Mettre mes parts en vente
              </h3>
              <p className="text-xs text-slate-600">
                Vendeur identifié : <strong>{sellerName}</strong> ({sellerRegion})
              </p>
            </div>
          </div>

          {!selectedInvestment ? (
            <p className="text-xs text-slate-500">
              Vous ne détenez actuellement aucune part cessible dans votre portefeuille.
            </p>
          ) : (
            <form onSubmit={handleCreateListing} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-5">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Ligne du Portefeuille *
                </label>
                <select
                  value={selectedInvestment.id}
                  onChange={(e) => setSelectedInvId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl"
                >
                  {myInvestments.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.projectName.slice(0, 38)} ({inv.shares} part{inv.shares > 1 ? 's' : ''})
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Parts (max {selectedInvestment.shares})
                </label>
                <input
                  type="number"
                  min={1}
                  max={selectedInvestment.shares}
                  value={sharesToSell}
                  onChange={(e) =>
                    setSharesToSell(Math.max(1, Math.min(selectedInvestment.shares, Number(e.target.value) || 1)))
                  }
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-xl"
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Prix demandé / part (XOF)
                </label>
                <input
                  type="number"
                  min={5000}
                  step={500}
                  value={askingPrice}
                  onChange={(e) => setAskingPrice(Math.max(5000, Number(e.target.value) || 5000))}
                  className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-xl"
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  Publier l&apos;offre
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="flex justify-start">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Retour
          </button>
        </div>
      </div>
    </div>
  );
};
