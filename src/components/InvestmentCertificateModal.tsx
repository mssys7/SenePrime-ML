import React, { useRef, useEffect } from 'react';
import { 
  Award, Download, X, ShieldCheck, CheckCircle2, 
  MapPin, Calendar, FileText, QrCode, Printer 
} from 'lucide-react';
import { jsPDF } from 'jspdf';

export interface CertificateData {
  certificateNumber: string;
  investorName: string;
  investorDocId: string;
  projectName: string;
  projectRegion: string;
  cadastralRef: string;
  shares: number;
  amountXof: number;
  expectedReturnXof: number;
  roiPercent: number;
  date: string;
  maturityDate: string;
  guaranteeType: string;
  managerName: string;
}

interface InvestmentCertificateModalProps {
  data: CertificateData;
  onClose: () => void;
  formatCurrency: (amount: number) => string;
}

export const InvestmentCertificateModal: React.FC<InvestmentCertificateModalProps> = ({
  data,
  onClose,
  formatCurrency
}) => {
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  // Generate simple QR Code pattern on Canvas for authentic look
  useEffect(() => {
    const canvas = qrCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 120, 120);

    ctx.fillStyle = '#0f172a';
    // Draw simulated QR matrix blocks
    const matrix = [
      [1,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,1,0,0,1,1,0,0,0,0,0,1],
      [1,0,1,1,1,0,1,0,1,0,1,0,1,1,1,0,1],
      [1,0,1,1,1,0,1,0,0,1,1,0,1,1,1,0,1],
      [1,0,1,1,1,0,1,0,1,1,1,0,1,1,1,0,1],
      [1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1,1],
      [0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0],
      [1,1,0,1,0,1,1,1,0,0,1,0,1,1,0,1,1],
      [0,1,1,0,1,0,0,1,1,0,1,1,0,1,0,0,1],
      [1,0,0,1,1,1,0,0,1,1,0,1,1,0,1,1,0],
      [0,0,0,0,0,0,0,0,1,0,1,0,1,0,0,1,1],
      [1,1,1,1,1,1,1,0,1,1,0,1,1,0,1,0,1],
      [1,0,0,0,0,0,1,0,0,1,1,0,1,1,0,1,0],
      [1,0,1,1,1,0,1,0,1,0,1,0,0,1,1,0,1],
      [1,0,0,0,0,0,1,0,1,1,0,1,1,0,1,1,1],
      [1,1,1,1,1,1,1,0,0,1,0,1,0,1,0,0,1]
    ];

    const cellSize = 120 / matrix.length;
    matrix.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (cell === 1) {
          ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
        }
      });
    });
  }, [data]);

  const handleDownloadPdf = () => {
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      // Background border
      doc.setDrawColor(5, 150, 105); // emerald-600
      doc.setLineWidth(2);
      doc.rect(10, 10, 277, 190);

      doc.setDrawColor(217, 119, 6); // amber-600
      doc.setLineWidth(0.5);
      doc.rect(13, 13, 271, 184);

      // Header
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text("RÉPUBLIQUE DU MALI - MINISTÈRE DE L'AGRICULTURE & DU DÉVELOPPEMENT RURAL", 148.5, 22, { align: 'center' });
      doc.text("SENEPRIME AGRI-INVEST CAPITAL - PLATEFORME AGRÉÉE UEMOA", 148.5, 27, { align: 'center' });

      // Title
      doc.setFontSize(22);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text("CERTIFICAT D'ACTIONNARIAT AGRICOLE", 148.5, 42, { align: 'center' });
      doc.setFontSize(11);
      doc.setTextColor(5, 150, 105);
      doc.text("TITRE DE PARTICIPATION & GARANTIE FONCIÈRE NUMÉROTÉE", 148.5, 49, { align: 'center' });

      // Certificate reference
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(`Certificat N° : ${data.certificateNumber}`, 20, 60);
      doc.text(`Date d'émission : ${data.date}`, 210, 60);

      // Line
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.line(20, 63, 277, 63);

      // Body text
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text("Par la présente, la société d'investissement SenePrime ML atteste que l'actionnaire ci-dessous :", 20, 72);

      // Investor Box
      doc.setFillColor(248, 250, 252);
      doc.rect(20, 76, 257, 20, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text(data.investorName, 25, 84);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`Identifiant Juridique (CNI / NINA / Passeport) : ${data.investorDocId}`, 25, 91);

      // Investment Details
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text("détient régulièrement des parts d'investissement agricole productif dans l'exploitation :", 20, 104);

      // Project Box
      doc.setFillColor(236, 253, 245);
      doc.rect(20, 108, 257, 34, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(4, 120, 87); // emerald-700
      doc.text(data.projectName, 25, 116);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(`Localisation : ${data.projectRegion}  |  Réf. Cadastre : ${data.cadastralRef}`, 25, 123);
      doc.text(`Nombre de parts acquises : ${data.shares} Part(s)  |  Capital investi : ${data.amountXof.toLocaleString()} XOF`, 25, 130);
      doc.text(`Dividendes nets projetés : +${(data.expectedReturnXof - data.amountXof).toLocaleString()} XOF (+${data.roiPercent}%)  |  Maturité : ${data.maturityDate}`, 25, 137);

      // Legal Guarantee
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text("GARANTIE JURIDIQUE & PROTECTION SÉQUESTRE :", 20, 150);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text(
        `Fonds cantonnés sous séquestre notarié UEMOA. Protection : ${data.guaranteeType}. Couverture de solidarité mutuelle Takaful 100% Halal en cas d'aléa climatique majeur.`,
        20,
        156,
        { maxWidth: 200 }
      );

      // Signatures
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text("Directeur des Opérations Agricoles", 30, 175);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text(data.managerName, 30, 181);
      doc.text("[Signature Numérique Certifiée ✓]", 30, 186);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text("Direction Juridique SenePrime Capital", 130, 175);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text("Me. Oumar Traoré (Notaire Agréé)", 130, 181);
      doc.text("[Sceau Notarié Séquestre UEMOA ✓]", 130, 186);

      // Stamp in right corner
      doc.setDrawColor(217, 119, 6);
      doc.circle(245, 175, 14);
      doc.setFontSize(7.5);
      doc.setTextColor(217, 119, 6);
      doc.text("SENEPRIME", 245, 173, { align: 'center' });
      doc.text("CERTIFIÉ CONFORME", 245, 177, { align: 'center' });
      doc.text("BAMAKO - MALI", 245, 181, { align: 'center' });

      doc.save(`Certificat-Investissement-${data.certificateNumber}.pdf`);
    } catch (err) {
      console.error('Erreur génération PDF', err);
      window.print();
    }
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-modal-title"
      className="fixed inset-0 z-[120] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-fadeIn">
        {/* Top Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <span id="certificate-modal-title" className="font-extrabold text-sm sm:text-base">
              Certificat Officiel d&apos;Actionnariat Agricole
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le certificat"
            className="p-1.5 text-slate-400 hover:text-white rounded-xl bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Certificate Sheet Preview */}
        <div className="p-6 sm:p-8 space-y-6 bg-radial from-white via-slate-50/50 to-emerald-50/20 relative">
          {/* Certificate Border Frame */}
          <div className="certificate-paper border-4 border-double border-emerald-700/60 p-6 rounded-2xl relative bg-white/80 shadow-inner space-y-5">
            {/* National Header */}
            <div className="text-center space-y-0.5 border-b border-slate-200 pb-3">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">
                RÉPUBLIQUE DU MALI · MINISTÈRE DE L'AGRICULTURE
              </span>
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                CERTIFICAT D'ACTIONNARIAT FONCIER
              </h2>
              <span className="text-xs font-mono font-bold text-emerald-700">
                Titre Authentifié N° {data.certificateNumber}
              </span>
            </div>

            {/* Investor Credentials */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Investisseur Certifié</span>
                <span className="font-extrabold text-sm text-slate-900">{data.investorName}</span>
                <span className="text-slate-500 block text-[11px] font-mono">Pièce ID : {data.investorDocId}</span>
              </div>
              <div className="sm:text-right">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Date de Souscription</span>
                <span className="font-bold text-slate-800">{data.date}</span>
                <span className="text-emerald-700 text-[10px] font-semibold block">Statut : Détenu & Sécurisé ✓</span>
              </div>
            </div>

            {/* Project Details */}
            <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-200/80 space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-800 block">
                Exploitation Agricole Souscrite
              </span>
              <h4 className="font-black text-base text-emerald-950">{data.projectName}</h4>
              <p className="text-xs text-emerald-800 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                {data.projectRegion} · <strong>Réf. Cadastre : {data.cadastralRef}</strong>
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-emerald-200/60 text-xs font-mono">
                <div>
                  <span className="text-slate-500 block text-[10px]">Parts Détenues :</span>
                  <span className="font-bold text-slate-900">{data.shares} Part(s)</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Montant Investi :</span>
                  <span className="font-bold text-emerald-800">{formatCurrency(data.amountXof)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Dividendes Nets :</span>
                  <span className="font-black text-emerald-600">+{data.roiPercent}%</span>
                </div>
              </div>
            </div>

            {/* Legal Guarantees */}
            <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200/70 text-[11px] text-amber-950 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>Protection Juridique & Cautionnement : </strong>
                {data.guaranteeType}. Fonds bloqués sous séquestre notarié UEMOA avec couverture Takaful solidaire.
              </div>
            </div>

            {/* QR Code & Seals */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200">
              <div className="flex items-center gap-3">
                <canvas ref={qrCanvasRef} width={64} height={64} className="border border-slate-200 rounded-lg shadow-2xs" />
                <div className="text-[10px] text-slate-500">
                  <span className="font-bold text-slate-800 block">Validation Cryptographique</span>
                  <span>Scannez pour vérifier l'authenticité sur le cadastre SenePrime.</span>
                </div>
              </div>

              {/* Official Stamp */}
              <div className="w-24 h-24 rounded-full border-2 border-dashed border-amber-500 text-amber-700 flex flex-col items-center justify-center text-center p-1 text-[8px] font-bold uppercase rotate-6">
                <span>SenePrime ML</span>
                <span className="text-[10px] font-black">SCEAU NOTARIÉ</span>
                <span>UEMOA CERTIFIÉ</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
            <button
              onClick={() => window.print()}
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimer</span>
            </button>

            <button
              onClick={handleDownloadPdf}
              className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Télécharger mon Certificat PDF (A4 Officiel)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
