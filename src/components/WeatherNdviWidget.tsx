import React, { useState } from 'react';
import { 
  CloudSun, Droplets, Wind, Sun, Sprout, 
  Activity, ShieldCheck, AlertCircle, Info, RefreshCw 
} from 'lucide-react';
import { CADASTRE_DATA } from '../data/cadastreData';

interface WeatherNdviWidgetProps {
  projectId: string;
  compact?: boolean;
}

export const WeatherNdviWidget: React.FC<WeatherNdviWidgetProps> = ({
  projectId,
  compact = false
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'weather' | 'ndvi'>('weather');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const parcel = CADASTRE_DATA[projectId] || CADASTRE_DATA['proj-1'];
  const { weather } = parcel;

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const getNdviColor = (score: number) => {
    if (score >= 0.8) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 0.7) return 'text-lime-600 bg-lime-50 border-lime-200';
    if (score >= 0.5) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden transition-all">
      {/* Header */}
      <div className="p-3 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CloudSun className="w-4 h-4 text-emerald-400 shrink-0" />
          <div>
            <span className="text-xs font-bold block leading-tight">Agro-Météo & NDVI Satellite</span>
            <span className="text-[10px] text-emerald-300 font-mono">Cadastre : {parcel.cadastralRef}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="bg-white/10 p-0.5 rounded-lg flex text-[10px] font-bold">
            <button
              onClick={() => setActiveSubTab('weather')}
              className={`px-2 py-0.5 rounded-md transition-all ${
                activeSubTab === 'weather' ? 'bg-emerald-500 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Météo
            </button>
            <button
              onClick={() => setActiveSubTab('ndvi')}
              className={`px-2 py-0.5 rounded-md transition-all ${
                activeSubTab === 'ndvi' ? 'bg-emerald-500 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              NDVI Végétal
            </button>
          </div>

          <button
            onClick={handleRefresh}
            title="Actualiser les télédétections satellitaires"
            className="p-1 text-slate-300 hover:text-white transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div className="p-3.5 space-y-3">
        {activeSubTab === 'weather' ? (
          <>
            {/* Quick Summary Row */}
            <div className="flex items-center justify-between bg-slate-50 rounded-xl p-2.5 border border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{weather.conditionIcon}</span>
                <div>
                  <div className="text-sm font-extrabold text-slate-900">{weather.temperature}°C</div>
                  <div className="text-[10px] text-slate-500 font-medium">{weather.condition}</div>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Superficie</span>
                <span className="text-xs font-black text-emerald-700 font-mono">{parcel.areaHectares} Hectares</span>
              </div>
            </div>

            {/* Weather Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="p-2 bg-slate-50/80 rounded-xl border border-slate-100">
                <div className="flex items-center justify-center gap-1 text-slate-400 text-[10px] font-bold mb-0.5">
                  <Droplets className="w-3 h-3 text-sky-500" /> Humidité
                </div>
                <div className="text-xs font-black text-slate-800">{weather.humidity}%</div>
              </div>

              <div className="p-2 bg-slate-50/80 rounded-xl border border-slate-100">
                <div className="flex items-center justify-center gap-1 text-slate-400 text-[10px] font-bold mb-0.5">
                  <Droplets className="w-3 h-3 text-emerald-500" /> Pluie (7j)
                </div>
                <div className="text-xs font-black text-slate-800">{weather.rainfallMm} mm</div>
              </div>

              <div className="p-2 bg-slate-50/80 rounded-xl border border-slate-100">
                <div className="flex items-center justify-center gap-1 text-slate-400 text-[10px] font-bold mb-0.5">
                  <Wind className="w-3 h-3 text-indigo-400" /> Vent
                </div>
                <div className="text-xs font-black text-slate-800">{weather.windKmH} km/h</div>
              </div>

              <div className="p-2 bg-slate-50/80 rounded-xl border border-slate-100">
                <div className="flex items-center justify-center gap-1 text-slate-400 text-[10px] font-bold mb-0.5">
                  <Sun className="w-3 h-3 text-amber-500" /> Rayonnement
                </div>
                <div className="text-xs font-black text-slate-800">{weather.solarRadiation.split(' ')[0]}</div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* NDVI Satellite Section */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Indice de Végétation NDVI</span>
                  <div className="text-base font-black text-slate-900 flex items-center gap-2">
                    <span>{weather.ndviScore.toFixed(2)} / 1.00</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${getNdviColor(weather.ndviScore)}`}>
                      Santé : {weather.ndviStatus}
                    </span>
                  </div>
                </div>
                <Activity className="w-7 h-7 text-emerald-600 shrink-0" />
              </div>

              {/* NDVI Color Gauge Bar */}
              <div className="space-y-1">
                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
                  <div className="h-full bg-rose-500 w-1/5" title="0.0 - 0.2: Végétation nulle" />
                  <div className="h-full bg-amber-400 w-1/5" title="0.2 - 0.4: Végétation clairsemée" />
                  <div className="h-full bg-yellow-400 w-1/5" title="0.4 - 0.6: Végétation modérée" />
                  <div className="h-full bg-lime-500 w-1/5" title="0.6 - 0.8: Végétation vigoureuse" />
                  <div className="h-full bg-emerald-600 w-1/5" title="0.8 - 1.0: Végétation dense optimale" />
                </div>
                <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                  <span>Sol nu (0.0)</span>
                  <span className="font-bold text-emerald-700">Votre Parcelle ({weather.ndviScore})</span>
                  <span>Canopée dense (1.0)</span>
                </div>
              </div>

              <div className="p-2.5 bg-emerald-50/70 border border-emerald-200/60 rounded-xl text-[11px] text-emerald-900 flex items-start gap-2">
                <Sprout className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                <span>
                  <strong>Analyse satellitaire Sentinel-2 :</strong> Chlorophylle active et photosynthèse optimale. 
                  Biomasse végétale en avance de 12% sur les moyennes régionales.
                </span>
              </div>
            </div>
          </>
        )}

        {/* Agronomic Field Advice */}
        <div className="p-2.5 bg-amber-50/70 border border-amber-200/70 rounded-xl text-[11px] text-amber-950 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="font-bold">Conseil Agronome de Terrain :</strong> {weather.agriAdvice}
          </div>
        </div>

        {/* Soil & Irrigation Info */}
        <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-500 flex flex-col sm:flex-row justify-between gap-1">
          <span>💧 <strong>Irrigation :</strong> {parcel.irrigationSource}</span>
          <span>🌱 <strong>Sol :</strong> {parcel.soilType.slice(0, 32)}...</span>
        </div>
      </div>
    </div>
  );
};
