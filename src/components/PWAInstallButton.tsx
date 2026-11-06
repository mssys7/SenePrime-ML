import React, { useState } from 'react';
import { Download, Smartphone, CheckCircle, X, Share2, PlusSquare } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showDesktopGuide, setShowDesktopGuide] = useState(false);

  // If already installed and running standalone, suppress
  if (isInstalled) {
    return null;
  }

  // Native beforeinstallprompt triggered (Android Chrome, Chromium browsers, Edge)
  if (isInstallable) {
    return (
      <button
        onClick={install}
        className={`bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs transition-all flex items-center justify-center gap-1.5 ${
          compact ? 'p-1.5 sm:px-2.5 sm:py-1.5' : 'px-3.5 py-2'
        }`}
        title="Installer l'application SenePrime ML sur votre écran d'accueil"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className={compact ? 'hidden sm:inline whitespace-nowrap' : 'whitespace-nowrap'}>Installer l'App</span>
      </button>
    );
  }

  // iOS Safari flow
  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className={`bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            compact ? 'p-1.5 sm:px-2 sm:py-1.5' : 'px-3 py-2'
          }`}
          title="Installer sur iPhone ou iPad"
        >
          <Smartphone className="w-3.5 h-3.5 shrink-0 text-emerald-700" />
          <span className={compact ? 'hidden sm:inline whitespace-nowrap' : 'whitespace-nowrap'}>Installer sur iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl overflow-hidden bg-white border shadow-xs p-0.5">
                    <img src="/logo.jfif" alt="SenePrime ML" className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Installer SenePrime ML</h3>
                    <p className="text-[11px] text-slate-500">Ajouter à l'écran d'accueil iOS</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-xs"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border space-y-3 text-xs text-slate-700">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">1</span>
                  <span>Appuyez sur le bouton <strong>Partager</strong> <Share2 className="w-3.5 h-3.5 inline mx-1 text-blue-600" /> dans la barre Safari.</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">2</span>
                  <span>Faites défiler vers le bas et sélectionnez <strong>« Sur l'écran d'accueil »</strong> <PlusSquare className="w-3.5 h-3.5 inline mx-1 text-emerald-600" />.</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">3</span>
                  <span>Confirmez en touchant <strong>Ajouter</strong> en haut à droite.</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-emerald-800 font-semibold bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Profitez d'une expérience plein écran native et d'un accès hors-ligne sécurisé.</span>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
              >
                Fermer
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Ambient / Fallback prompt for desktop browsers or dev preview when beforeinstallprompt is pending
  return (
    <>
      <button
        onClick={() => setShowDesktopGuide(true)}
        className={`bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 ${
          compact ? 'p-1.5 sm:px-2.5 sm:py-1.5' : 'px-3 py-2'
        }`}
        title="Installer l'application SenePrime ML"
      >
        <Download className="w-3.5 h-3.5 shrink-0 text-emerald-700" />
        <span className={compact ? 'hidden sm:inline whitespace-nowrap' : 'whitespace-nowrap'}>Installer</span>
      </button>

      {showDesktopGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden bg-white border shadow-xs p-0.5">
                  <img src="/logo.jfif" alt="SenePrime ML" className="w-full h-full object-cover rounded-lg" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Installer SenePrime ML</h3>
                  <p className="text-[11px] text-slate-500">Progressive Web App (PWA)</p>
                </div>
              </div>
              <button
                onClick={() => setShowDesktopGuide(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-xs"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border space-y-2.5 text-xs text-slate-700">
              <p className="leading-relaxed">
                Vous pouvez installer SenePrime ML directement sur votre ordinateur ou smartphone sans passer par les stores d'applications :
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-600">
                <li>Sur <strong>Chrome / Edge</strong> : Cliquez sur l'icône d'installation <strong>(⊕)</strong> dans la barre d'adresse.</li>
                <li>Sur <strong>Android</strong> : Appuyez sur le menu ⋮ puis <strong>« Installer l'application »</strong>.</li>
                <li>Sur <strong>iPhone / Safari</strong> : Touchez Partager puis <strong>« Sur l'écran d'accueil »</strong>.</li>
              </ul>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-emerald-800 font-semibold bg-emerald-50 p-3 rounded-xl border border-emerald-100">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Accès instantané, mode hors-ligne et notifications de dividendes.</span>
            </div>

            <button
              onClick={() => setShowDesktopGuide(false)}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
};
