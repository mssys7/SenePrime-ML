import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, ShoppingBag, Truck } from 'lucide-react';
import { ShopItem, ShopOrder } from '../data/types';

interface ShopSectionProps {
  shopItems: ShopItem[];
  shopOrders: ShopOrder[];
  formatCurrency: (amount: number) => string;
  onPlaceOrder: (item: ShopItem, quantity: number, deliveryMode: 'retrait_bamako' | 'livraison_proche') => void;
  onBack: () => void;
}

export const ShopSection: React.FC<ShopSectionProps> = ({
  shopItems,
  shopOrders,
  formatCurrency,
  onPlaceOrder,
  onBack,
}) => {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [deliveryMode, setDeliveryMode] = useState<'retrait_bamako' | 'livraison_proche'>('retrait_bamako');
  const [shopSuccessMsg, setShopSuccessMsg] = useState('');

  const getQty = (id: string) => quantities[id] || 1;

  const handleOrder = (item: ShopItem) => {
    const qty = getQty(item.id);
    onPlaceOrder(item, qty, deliveryMode);
    setShopSuccessMsg(
      `Pré-commande enregistrée : ${qty} × "${item.name}" (${formatCurrency(
        qty * item.price
      )}) · ${deliveryMode === 'retrait_bamako' ? 'Retrait Coopérative Bamako' : 'Livraison à un proche au Mali'}.`
    );
    setTimeout(() => setShopSuccessMsg(''), 5000);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-3 py-1 text-xs font-semibold">
              <ShoppingBag className="w-4 h-4 text-emerald-600" /> Circuit Court Agricole
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              Pré-commandes Directes « Du Producteur à l&apos;Assiette »
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Réservez en avant-première et à tarif préférentiel les récoltes fraîches issues directement des fermes et ateliers financés sur SenePrime ML.
            </p>
          </div>

          <div className="bg-slate-50 p-2 rounded-2xl border border-slate-200 text-xs shrink-0 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1 px-1">
              <Truck className="w-3.5 h-3.5 text-emerald-600" /> Mode de remise :
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setDeliveryMode('retrait_bamako')}
                className={`px-2.5 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer ${
                  deliveryMode === 'retrait_bamako' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700 border'
                }`}
              >
                Retrait Bamako
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMode('livraison_proche')}
                className={`px-2.5 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer ${
                  deliveryMode === 'livraison_proche' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700 border'
                }`}
              >
                Livraison Proche (Mali)
              </button>
            </div>
          </div>
        </div>

        {shopSuccessMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{shopSuccessMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {shopItems.map((item) => {
            const qty = getQty(item.id);
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div className="relative h-44 bg-slate-100">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  <span className="absolute top-3 right-3 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {item.unit}
                  </span>
                </div>
                <div className="p-5 space-y-3">
                  <span className="text-[10px] text-slate-500 font-medium block line-clamp-1">
                    Issu de : {item.projectName}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">{item.name}</h4>
                  <div className="flex items-center justify-between">
                    <div className="text-base font-mono font-bold text-emerald-700">
                      {formatCurrency(item.price * qty)}
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-lg border text-xs font-mono">
                      <button
                        type="button"
                        aria-label={`Diminuer quantité ${item.name}`}
                        onClick={() => setQuantities({ ...quantities, [item.id]: Math.max(1, qty - 1) })}
                        className="w-5 h-5 rounded bg-white text-slate-800 font-bold hover:bg-slate-200 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-5 text-center font-bold">{qty}</span>
                      <button
                        type="button"
                        aria-label={`Augmenter quantité ${item.name}`}
                        onClick={() => setQuantities({ ...quantities, [item.id]: Math.min(25, qty + 1) })}
                        className="w-5 h-5 rounded bg-white text-slate-800 font-bold hover:bg-slate-200 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
                <div className="p-5 pt-0">
                  <button
                    type="button"
                    onClick={() => handleOrder(item)}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-sm cursor-pointer"
                  >
                    Pré-commander ({qty})
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Historique des Pré-commandes */}
        {shopOrders.length > 0 && (
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Mes Pré-commandes Récentes ({shopOrders.length})
            </h3>
            <div className="space-y-2">
              {shopOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white p-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900">
                      {ord.quantity} × {ord.itemName}
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      {ord.date} ·{' '}
                      {ord.deliveryMode === 'retrait_bamako' ? 'Retrait Bamako' : 'Livraison Proche au Mali'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-emerald-700">{formatCurrency(ord.totalAmount)}</span>
                    <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-[10px] font-bold">
                      {ord.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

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
