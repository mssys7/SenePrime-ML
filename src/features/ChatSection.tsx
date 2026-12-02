import React, { useRef, useEffect } from 'react';
import { ArrowLeft, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import { Project } from '../data/types';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

interface ChatSectionProps {
  projects: Project[];
  chatProject: Project;
  onSelectChatProject: (proj: Project) => void;
  chatMessages: ChatMessage[];
  chatInput: string;
  setChatInput: (val: string) => void;
  chatLoading: boolean;
  onSendMessage: (customText?: string) => void;
  onBack: () => void;
}

const QUICK_PROMPTS = [
  'Quelles garanties foncières protègent cette campagne ?',
  'Quand auront lieu les prochains jalons et versements ?',
  'Comment fonctionne la couverture Takaful sur ce projet ?',
];

export const ChatSection: React.FC<ChatSectionProps> = ({
  projects,
  chatProject,
  onSelectChatProject,
  chatMessages,
  chatInput,
  setChatInput,
  chatLoading,
  onSendMessage,
  onBack,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;
    onSendMessage();
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Chat en Direct avec les Chefs de Projet</h2>
          <p className="text-sm text-slate-600">
            Posez vos questions sur les garanties, l&apos;irrigation ou l&apos;avancement des travaux.
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Retour
        </button>
      </div>

      {/* Sélecteur d'interlocuteur / projet */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs">
          <span className="font-bold text-slate-800 block">Projet &amp; Chef de Site :</span>
          <span className="text-slate-500">Sélectionnez l&apos;exploitation à interroger</span>
        </div>
        <select
          aria-label="Choisir le chef de projet"
          value={chatProject.id}
          onChange={(e) => {
            const match = projects.find((p) => p.id === e.target.value);
            if (match) onSelectChatProject(match);
          }}
          className="px-3.5 py-2 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl text-slate-900 max-w-full sm:max-w-sm"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.manager.name} — {p.name} ({p.region})
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[520px] overflow-hidden">
        {/* En-tête dynamique */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
              {chatProject.manager.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <div className="font-bold text-xs text-slate-900 truncate">
                Discussion en direct avec {chatProject.manager.name} ({chatProject.region})
              </div>
              <div className="text-[11px] text-emerald-700 truncate flex items-center gap-1">
                <MessageSquare className="w-3 h-3 shrink-0" />
                <span>{chatProject.name}</span>
              </div>
            </div>
          </div>
          <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full shrink-0 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> En ligne
          </span>
        </div>

        {/* Messages */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/50">
          {chatMessages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-lg p-3.5 rounded-2xl text-xs md:text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-800 border border-slate-200 shadow-2xs'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {chatLoading && (
            <div className="flex justify-start">
              <div className="bg-white text-slate-500 border border-slate-200 px-4 py-2.5 rounded-2xl text-xs italic flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>{chatProject.manager.name} rédige une réponse...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions rapides */}
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={chatLoading}
              onClick={() => onSendMessage(q)}
              className="px-2.5 py-1 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 border border-slate-200 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Formulaire avec Enter */}
        <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200 bg-white flex gap-2">
          <input
            type="text"
            placeholder={`Écrire un message à ${chatProject.manager.name}...`}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            className="flex-1 px-4 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={chatLoading || !chatInput.trim()}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Envoyer</span>
          </button>
        </form>
      </div>
    </div>
  );
};
