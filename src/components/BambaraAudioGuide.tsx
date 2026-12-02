import React, { useState, useEffect, useRef } from 'react';
import { 
  Volume2, VolumeX, Play, Pause, RotateCcw, 
  Languages, Sparkles, MessageSquare, Headphones 
} from 'lucide-react';

interface AudioTrack {
  id: string;
  title: string;
  bambaraText: string;
  frenchTranslation: string;
  durationSec: number;
}

const AUDIO_TRACKS: AudioTrack[] = [
  {
    id: 'track-1',
    title: 'Présentation de SenePrime (Aw bismila)',
    bambaraText: 'Aw bismila SenePrime la. Nyin ye Mali sɛnɛkɛla ni jamanadenw ka jɛkulu ye. An b’a to i bɛ se ka wari don sɛnɛ la, ka sɔrɔ sɔrɔ, ka kɔlɔsili kɛ GPS kɔnɔ.',
    frenchTranslation: 'Bienvenue sur SenePrime. Ceci est la plateforme d\'investissement agricole du Mali. Vous pouvez investir dans nos fermes en toute sécurité et suivre leur croissance par satellite.',
    durationSec: 18
  },
  {
    id: 'track-2',
    title: 'Explication de la Tontine Halal (Tɔntini Sɛnɛ)',
    bambaraText: 'Tɔntini kɔnɔ, mɔgɔw bɛ jɛ ka wari bila kelen kelen kalo o kalo. Riba t’a la, an bɛ fɛɛrɛ di sɛnɛkɛlaw ma walasa u ka fura ni kisɛ sɔrɔ.',
    frenchTranslation: 'Dans notre tontine solidaire sans intérêt (Halal), les membres cotisent mensuellement pour acheter des semences et motopompes avec garantie notariée.',
    durationSec: 22
  },
  {
    id: 'track-3',
    title: 'Garanties Foncières & GPS (Dugukolo kalata)',
    bambaraText: 'Dugukolo bɛɛ sɛbɛnnen don dɔgɔtɔrɔ ni notɛri fɛ. I bɛ se k’i ka foroko lajɛ telefoni kɔnɔ satellite fɛ ni mɔgɔ bɛɛ bɛ a yɔrɔ dɔn.',
    frenchTranslation: 'Toutes les terres sont cadastrées et auditées sous hypothèque notariée. Vous pouvez géolocaliser votre parcelle en temps réel sur Google Maps.',
    durationSec: 20
  }
];

export const BambaraAudioGuide: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTrackIdx, setActiveTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState<'bambara' | 'french'>('bambara');

  const currentTrack = AUDIO_TRACKS[activeTrackIdx];
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 0;
          }
          return prev + (100 / (currentTrack.durationSec * 10));
        });
      }, 100);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isPlaying, currentTrack]);

  const togglePlay = () => {
    if (!isPlaying) {
      // If Web Speech API is supported and French selected, speak it
      if (selectedLanguage === 'french' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(currentTrack.frenchTranslation);
        utterance.lang = 'fr-FR';
        utterance.rate = 0.95;
        window.speechSynthesis.speak(utterance);
      }
      setIsPlaying(true);
    } else {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlaying(false);
    }
  };

  const handleReset = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setProgress(0);
  };

  const handleSelectTrack = (idx: number) => {
    handleReset();
    setActiveTrackIdx(idx);
  };

  return (
    <div className="fixed bottom-20 right-4 z-40 sm:bottom-6 sm:right-6">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-3.5 py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs rounded-full shadow-xl transition-all transform hover:scale-105 border-2 border-white ring-4 ring-amber-400/30 cursor-pointer animate-bounce-subtle"
          title="Guide Vocal en Bambara & Français"
        >
          <Headphones className="w-4 h-4 text-slate-950" />
          <span className="hidden sm:inline">🎙️ Guide Vocal Bambara (Bamanankan)</span>
          <span className="sm:hidden font-mono text-[10px]">🎙️ Bambara</span>
        </button>
      ) : (
        <div className="bg-slate-950 text-white rounded-3xl w-80 sm:w-96 shadow-2xl border border-white/15 overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="p-3.5 bg-slate-900 flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-2">
              <Headphones className="w-4 h-4 text-amber-400" />
              <div>
                <h5 className="font-extrabold text-xs">Guide Audio Bamanankan & Français</h5>
                <span className="text-[10px] text-amber-300 font-medium">Accessibilité pour tous les producteurs</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                handleReset();
                setIsOpen(false);
              }}
              aria-label="Fermer le guide audio"
              className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="p-4 space-y-3.5">
            {/* Language Switch */}
            <div className="flex bg-slate-900 p-1 rounded-xl text-xs font-bold border border-white/10">
              <button
                onClick={() => {
                  handleReset();
                  setSelectedLanguage('bambara');
                }}
                className={`flex-1 py-1 rounded-lg text-center transition-all ${
                  selectedLanguage === 'bambara' ? 'bg-amber-400 text-slate-950 shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                🇲🇱 Bamanankan (Bambara)
              </button>
              <button
                onClick={() => {
                  handleReset();
                  setSelectedLanguage('french');
                }}
                className={`flex-1 py-1 rounded-lg text-center transition-all ${
                  selectedLanguage === 'french' ? 'bg-amber-400 text-slate-950 shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                🇫🇷 Français
              </button>
            </div>

            {/* Track Selector */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {AUDIO_TRACKS.map((track, idx) => (
                <button
                  key={track.id}
                  onClick={() => handleSelectTrack(idx)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all ${
                    activeTrackIdx === idx
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-white/10 text-slate-300 hover:bg-white/20'
                  }`}
                >
                  Piste {idx + 1}
                </button>
              ))}
            </div>

            {/* Spoken Text Display */}
            <div className="p-3 bg-slate-900/90 rounded-2xl border border-white/10 space-y-1.5 text-xs">
              <div className="text-[10px] text-amber-300 font-bold uppercase tracking-wider">
                {currentTrack.title}
              </div>
              <p className="text-slate-200 leading-relaxed italic text-[11px]">
                "{selectedLanguage === 'bambara' ? currentTrack.bambaraText : currentTrack.frenchTranslation}"
              </p>
            </div>

            {/* Simulated Audio Waveform */}
            <div className="h-6 flex items-center justify-center gap-1">
              {[40, 70, 90, 60, 100, 45, 80, 95, 50, 75, 85, 40].map((h, i) => (
                <span
                  key={i}
                  className={`w-1 rounded-full transition-all duration-150 ${
                    isPlaying ? 'bg-amber-400' : 'bg-slate-700'
                  }`}
                  style={{
                    height: isPlaying ? `${Math.max(20, (h * (progress % 30)) / 15)}%` : '25%'
                  }}
                />
              ))}
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-amber-400 h-full transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Audio Controls */}
            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                onClick={handleReset}
                className="p-2 bg-white/10 hover:bg-white/20 text-slate-300 rounded-xl transition-colors cursor-pointer"
                title="Recommencer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={togglePlay}
                className="px-5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-slate-950" />}
                <span>{isPlaying ? 'Pause' : 'Écouter'}</span>
              </button>

              <span className="font-mono text-[10px] text-slate-400">
                {currentTrack.durationSec}s
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
