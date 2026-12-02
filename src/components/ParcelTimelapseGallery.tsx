import React, { useState } from 'react';
import { 
  Camera, CheckCircle2, Calendar, MapPin, ZoomIn, 
  X, ChevronLeft, ChevronRight, Award, Compass 
} from 'lucide-react';
import { CADASTRE_DATA } from '../data/cadastreData';

interface ParcelTimelapseGalleryProps {
  projectId: string;
}

export const ParcelTimelapseGallery: React.FC<ParcelTimelapseGalleryProps> = ({
  projectId
}) => {
  const parcel = CADASTRE_DATA[projectId] || CADASTRE_DATA['proj-1'];
  const phases = parcel.timelapsePhases;
  const [selectedPhaseIdx, setSelectedPhaseIdx] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const currentPhase = phases[selectedPhaseIdx] || phases[0];

  const handleNext = () => {
    setSelectedPhaseIdx((prev) => (prev + 1) % phases.length);
  };

  const handlePrev = () => {
    setSelectedPhaseIdx((prev) => (prev - 1 + phases.length) % phases.length);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-3.5 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-emerald-400" />
          <h4 className="text-xs font-bold uppercase tracking-wider">
            Timelapse & Visites Drones par Jalon
          </h4>
        </div>
        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-400/30 font-mono">
          {phases.length} étapes certifiées
        </span>
      </div>

      <div className="p-4 space-y-4">
        {/* Timeline Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {phases.map((phase, idx) => (
            <button
              key={phase.id}
              onClick={() => setSelectedPhaseIdx(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                selectedPhaseIdx === idx
                  ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-500/40'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <CheckCircle2 className={`w-3.5 h-3.5 ${selectedPhaseIdx === idx ? 'text-amber-300' : 'text-emerald-600'}`} />
              <span>{phase.phaseTitle.split(':')[0]}</span>
            </button>
          ))}
        </div>

        {/* Active Phase Card */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 group">
          <div className="relative h-56 sm:h-64 w-full overflow-hidden">
            <img
              src={currentPhase.photoUrl}
              alt={currentPhase.phaseTitle}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />

            {/* Badges on top */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[11px]">
              <span className="bg-slate-900/80 backdrop-blur-md text-white font-mono px-2.5 py-1 rounded-full border border-white/20 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-emerald-400" /> {currentPhase.date}
              </span>
              <span className="bg-emerald-500/90 backdrop-blur-md text-white font-bold px-2.5 py-1 rounded-full border border-white/20 flex items-center gap-1 shadow-md">
                <Compass className="w-3 h-3 text-white" /> Drone {currentPhase.droneAltitude}
              </span>
            </div>

            {/* Bottom info */}
            <div className="absolute bottom-3 left-3 right-3 text-white space-y-1">
              <h5 className="font-extrabold text-sm sm:text-base leading-snug">
                {currentPhase.phaseTitle}
              </h5>
              <p className="text-xs text-slate-200/90 leading-relaxed line-clamp-2">
                {currentPhase.agronomistNotes}
              </p>
            </div>

            {/* Fullscreen Button */}
            <button
              onClick={() => setIsModalOpen(true)}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-3 bg-white/90 hover:bg-white text-slate-900 rounded-full shadow-xl opacity-0 group-hover:opacity-100 transition-all transform scale-90 group-hover:scale-100 cursor-pointer"
              title="Agrandir la vue aérienne"
            >
              <ZoomIn className="w-5 h-5 text-emerald-700" />
            </button>
          </div>

          {/* Navigation Arrows */}
          <div className="p-2 bg-slate-900 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
            <button
              onClick={handlePrev}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Jalon précédent
            </button>

            <span className="text-[11px] font-mono text-emerald-400">
              Jalon {selectedPhaseIdx + 1} / {phases.length}
            </span>

            <button
              onClick={handleNext}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              Jalon suivant <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Agronomist Stamp Footer */}
        <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between text-xs text-emerald-950">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="font-semibold text-[11px]">
              Audit par drone géoréférencé certifié par l'Ordre des Agronomes du Mali
            </span>
          </div>
          <span className="text-[10px] font-bold bg-white text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-300 shadow-2xs">
            Conforme 100%
          </span>
        </div>
      </div>

      {/* Fullscreen Photo Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={currentPhase.phaseTitle}
          className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-4"
        >
          <div className="relative max-w-4xl w-full bg-slate-900 rounded-3xl overflow-hidden border border-white/20 shadow-2xl">
            <div className="p-4 bg-slate-950 flex items-center justify-between text-white border-b border-white/10">
              <div>
                <h4 className="font-extrabold text-sm">{currentPhase.phaseTitle}</h4>
                <p className="text-xs text-slate-400 font-mono">
                  {currentPhase.date} · Altitude : {currentPhase.droneAltitude} · Cadastre : {parcel.cadastralRef}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Fermer l'image plein écran"
                className="p-2 text-slate-400 hover:text-white rounded-xl bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative max-h-[70vh] overflow-hidden bg-black flex items-center justify-center">
              <img
                src={currentPhase.photoUrl}
                alt={currentPhase.phaseTitle}
                className="w-full h-auto max-h-[70vh] object-contain"
              />
            </div>

            <div className="p-4 bg-slate-950 text-white flex items-center justify-between text-xs border-t border-white/10">
              <p className="text-slate-300 max-w-xl text-xs">{currentPhase.agronomistNotes}</p>
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
