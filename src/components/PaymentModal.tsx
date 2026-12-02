import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  X, CheckCircle2, ShieldCheck, Smartphone, CreditCard,
  ArrowRight, AlertCircle, Sparkles, Lock
} from 'lucide-react';
import { formatMalianPhone, calculateDiasporaSavings } from '../utils/paymentAndImpact';

export type PaymentMethod = 'orange_money' | 'wave' | 'moov' | 'card_sepa';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectName: string;
  projectId: string;
  shares: number;
  sharePrice: number;
  currency: 'XOF' | 'EUR' | 'USD';
  formatCurrency: (amount: number) => string;
  onPaymentSuccess: (transactionDetails: {
    projectId: string;
    shares: number;
    amount: number;
    method: PaymentMethod;
    txId: string;
  }) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  projectName,
  projectId,
  shares,
  sharePrice,
  currency: _currency,
  formatCurrency,
  onPaymentSuccess
}) => {
  const [method, setMethod] = useState<PaymentMethod>('orange_money');
  const [phoneNumber, setPhoneNumber] = useState('76 54 32 10');
  const [cardHolder, setCardHolder] = useState('Mamadou Coulibaly');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [validationError, setValidationError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<'input' | 'push_sim' | 'success'>('input');
  const [countdown, setCountdown] = useState(3);
  const [txId, setTxId] = useState('');
  const [confirmedPhone, setConfirmedPhone] = useState('+223 76 54 32 10');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) {
        setStep('input');
        setValidationError('');
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isProcessing, onClose]);

  if (!isOpen) return null;

  const totalAmount = shares * sharePrice;
  const savings = calculateDiasporaSavings(totalAmount);

  const handleInitiatePayment = () => {
    setValidationError('');

    if (method !== 'card_sepa') {
      const check = formatMalianPhone(phoneNumber);
      if (!check.isValid) {
        setValidationError(
          'Numéro Mobile Money malien invalide. Saisissez 8 chiffres commençant par 5, 6, 7, 8 ou 9 (ex: 76 54 32 10).'
        );
        return;
      }
      setConfirmedPhone(check.formatted);
    } else {
      if (cardHolder.trim().length < 3 || cardNumber.replace(/[^0-9•*]/g, '').length < 8) {
        setValidationError('Veuillez renseigner un titulaire valide et un numéro de carte conforme.');
        return;
      }
    }

    setIsProcessing(true);
    setStep('push_sim');

    const generatedTxId = `TXN-ML-${Math.floor(100000 + Math.random() * 900000)}`;
    setTxId(generatedTxId);

    let currentCount = 3;
    setCountdown(currentCount);

    const interval = setInterval(() => {
      currentCount -= 1;
      setCountdown(currentCount);
      if (currentCount <= 0) {
        clearInterval(interval);
        setIsProcessing(false);
        setStep('success');
        try {
          confetti({
            particleCount: 65,
            spread: 60,
            origin: { y: 0.6 },
          });
        } catch {
          // Ignore confetti errors in headless test environments
        }
        onPaymentSuccess({
          projectId,
          shares,
          amount: totalAmount,
          method,
          txId: generatedTxId,
        });
      }
    }, 1000);
  };

  const handleResetAndClose = () => {
    if (isProcessing) return;
    setStep('input');
    setValidationError('');
    setIsProcessing(false);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn"
    >
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* En-tête */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-900 text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 font-bold">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 id="payment-modal-title" className="font-extrabold text-sm sm:text-base leading-tight">
                Séquestre Notarié & Paiement Sécurisé
              </h3>
              <p className="text-[11px] text-emerald-300">Conforme UEMOA & Garantie Bilatérale</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Fermer la passerelle de paiement"
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corps */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {step === 'input' && (
            <>
              {/* Résumé du projet et montant */}
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Souscription à l&apos;actif :</span>
                    <h4 className="font-extrabold text-sm text-slate-900 line-clamp-1">{projectName}</h4>
                  </div>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {shares} part{shares > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
                  <span className="text-xs text-slate-600 font-medium">Montant total à régler :</span>
                  <div className="text-right">
                    <span className="font-mono font-black text-lg text-emerald-700 block leading-tight">
                      {formatCurrency(totalAmount)}
                    </span>
                    <span className="text-[10px] text-slate-400">0 frais de plateforme</span>
                  </div>
                </div>
              </div>

              {/* Sélection du Mode de Paiement */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 block">
                  Sélectionnez votre moyen de paiement :
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMethod('orange_money');
                      setValidationError('');
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                      method === 'orange_money'
                        ? 'border-orange-500 bg-orange-50/50 ring-2 ring-orange-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-7 h-7 rounded-lg bg-[#FF6600] text-white flex items-center justify-center font-black text-[10px]">
                        OM
                      </span>
                      {method === 'orange_money' && <CheckCircle2 className="w-4 h-4 text-orange-600" />}
                    </div>
                    <div className="mt-2">
                      <span className="font-bold text-xs text-slate-900 block leading-tight">Orange Money Mali</span>
                      <span className="text-[10px] text-slate-500">Push USSD instantané</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMethod('wave');
                      setValidationError('');
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                      method === 'wave'
                        ? 'border-sky-500 bg-sky-50/50 ring-2 ring-sky-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-7 h-7 rounded-lg bg-[#1EA1F3] text-white flex items-center justify-center font-black text-xs">
                        🌊
                      </span>
                      {method === 'wave' && <CheckCircle2 className="w-4 h-4 text-sky-600" />}
                    </div>
                    <div className="mt-2">
                      <span className="font-bold text-xs text-slate-900 block leading-tight">Wave Mali</span>
                      <span className="text-[10px] text-slate-500">Scan QR & 0% frais</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMethod('moov');
                      setValidationError('');
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                      method === 'moov'
                        ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-7 h-7 rounded-lg bg-[#005BAA] text-white flex items-center justify-center font-black text-[10px]">
                        MOOV
                      </span>
                      {method === 'moov' && <CheckCircle2 className="w-4 h-4 text-blue-600" />}
                    </div>
                    <div className="mt-2">
                      <span className="font-bold text-xs text-slate-900 block leading-tight">Moov Money</span>
                      <span className="text-[10px] text-slate-500">Malitel Mobile</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMethod('card_sepa');
                      setValidationError('');
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                      method === 'card_sepa'
                        ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-600/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-7 h-7 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-black text-xs">
                        <CreditCard className="w-4 h-4" />
                      </span>
                      {method === 'card_sepa' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                    </div>
                    <div className="mt-2">
                      <span className="font-bold text-xs text-slate-900 block leading-tight">Diaspora CB / SEPA</span>
                      <span className="text-[10px] text-slate-500">EUR & USD directs</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Formulaire selon méthode */}
              {method !== 'card_sepa' ? (
                <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <label htmlFor="momo-phone" className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-emerald-600" />
                    Numéro Mobile Money (Mali) :
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs font-mono font-bold text-slate-500">
                      🇲🇱 +223
                    </span>
                    <input
                      id="momo-phone"
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => {
                        setPhoneNumber(e.target.value);
                        if (validationError) setValidationError('');
                      }}
                      placeholder="76 54 32 10"
                      className="w-full pl-20 pr-4 py-2 bg-white rounded-xl border border-slate-300 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Un message USSD push apparaîtra instantanément sur votre téléphone pour confirmer la transaction avec votre code secret.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-800">Titulaire de la Carte :</label>
                    <input
                      type="text"
                      value={cardHolder}
                      onChange={(e) => {
                        setCardHolder(e.target.value);
                        if (validationError) setValidationError('');
                      }}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-800">Numéro de carte Visa / Mastercard :</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => {
                        setCardNumber(e.target.value);
                        if (validationError) setValidationError('');
                      }}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-mono font-bold"
                    />
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-emerald-300 text-[11px] text-emerald-900 space-y-1">
                    <span className="font-bold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Avantage Diaspora direct :
                    </span>
                    <p className="text-[10px] text-slate-600">
                      Vous économisez environ <strong>{savings.netSavedEur} €</strong> de frais de transfert par rapport aux agences de transfert traditionnelles.
                    </p>
                  </div>
                </div>
              )}

              {validationError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{validationError}</span>
                </div>
              )}

              {/* Bouton d'action principal */}
              <button
                type="button"
                onClick={handleInitiatePayment}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Confirmer & Payer {formatCurrency(totalAmount)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Étape Simulation USSD Push */}
          {step === 'push_sim' && (
            <div className="py-8 text-center space-y-5 animate-fadeIn">
              <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin" />
                <Smartphone className="w-8 h-8 text-emerald-700 animate-pulse" />
              </div>

              <div className="space-y-2 max-w-sm mx-auto">
                <h4 className="font-black text-base text-slate-900">
                  {method === 'card_sepa' ? 'Traitement Bancaire 3D Secure...' : 'Notification USSD Push envoyée !'}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {method === 'card_sepa'
                    ? 'Authentification de la carte via protocole sécurisé 3D-Secure UEMOA.'
                    : `Veuillez saisir votre code PIN secret sur votre téléphone (${confirmedPhone}) pour valider le débit de ${formatCurrency(totalAmount)}.`}
                </p>
                <div className="inline-block bg-slate-100 text-slate-700 font-mono text-xs px-3 py-1 rounded-full font-bold">
                  Validation dans {countdown}s...
                </div>
              </div>
            </div>
          )}

          {/* Étape Succès */}
          {step === 'success' && (
            <div className="py-6 text-center space-y-5 animate-fadeIn">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-2">
                <h4 className="font-black text-lg text-slate-900">Souscription Enregistrée avec Succès !</h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Votre versement de <strong>{formatCurrency(totalAmount)}</strong> a été placé sous séquestre notarié. Vos parts ont été automatiquement ajoutées à votre portefeuille.
                </p>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-left font-mono text-xs space-y-1.5 max-w-xs mx-auto">
                <div className="flex justify-between text-slate-500 text-[10px]">
                  <span>RÉFÉRENCE :</span>
                  <span className="font-bold text-slate-800">{txId}</span>
                </div>
                <div className="flex justify-between text-slate-500 text-[10px]">
                  <span>SÉQUESTRE :</span>
                  <span className="font-bold text-emerald-700">NOTARIÉ UEMOA ✓</span>
                </div>
                <div className="flex justify-between text-slate-500 text-[10px]">
                  <span>PARTS ACQUISES :</span>
                  <span className="font-bold text-slate-900">{shares} part(s)</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-2xl transition-all shadow-md cursor-pointer"
              >
                Fermer & Voir Mon Portefeuille
              </button>
            </div>
          )}
        </div>

        {/* Pied de page informatif */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 text-center text-[10px] text-slate-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>Fonds séquestrés sous contrôle notarié jusqu&apos;à la validation du premier jalon cultural.</span>
        </div>
      </div>
    </div>
  );
};
