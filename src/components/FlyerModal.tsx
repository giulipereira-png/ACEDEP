import React, { useState } from 'react';
import {
  X,
  Printer,
  Maximize2,
  Download,
  Share2,
  Check,
  Sun,
  Moon,
  Loader2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  FlyerPrintSheet,
  FlyerModel,
  FlyerTheme,
  DEFAULT_CONTACT_PHONE,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_WEBSITE_URL,
} from './FlyerPrintSheet';
import { usePhotos } from '../context/PhotosContext';
import { generateFlyerPdf, printFlyerClean } from '../utils/flyerPdfGenerator';

interface FlyerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenFullPage?: () => void;
}

export const FlyerModal: React.FC<FlyerModalProps> = ({
  isOpen,
  onClose,
  onOpenFullPage,
}) => {
  const { photos } = usePhotos();
  const [model, setModel] = useState<FlyerModel>('institutional');
  const [theme, setTheme] = useState<FlyerTheme>('navy');
  const [customMessage, setCustomMessage] = useState('Vagas abertas para novas avaliações nas piscinas do CPB!');
  const [contactPhone, setContactPhone] = useState(DEFAULT_CONTACT_PHONE);
  const [contactEmail, setContactEmail] = useState(DEFAULT_CONTACT_EMAIL);
  const [websiteUrl, setWebsiteUrl] = useState(DEFAULT_WEBSITE_URL);
  const [showCustomize, setShowCustomize] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfSuccess, setPdfSuccess] = useState(false);

  if (!isOpen) return null;

  const teamPhotoUrl = photos?.about_team || '/IMG_4378.jpeg';

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    setPdfSuccess(false);
    try {
      await generateFlyerPdf({
        model,
        theme,
        customMessage,
        contactPhone,
        contactEmail,
        websiteUrl,
        teamPhotoUrl,
      });
      setPdfSuccess(true);
      setTimeout(() => setPdfSuccess(false), 3000);
    } catch (err) {
      console.error('Erro ao gerar PDF do folheto:', err);
      printFlyerClean();
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handlePrint = () => {
    printFlyerClean();
  };

  const handleCopyLink = () => {
    const url = window.location.origin + window.location.pathname + '#folheto';
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div
      className="flyer-modal-overlay fixed inset-0 z-[80] overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-6 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flyer-modal-card relative w-full max-w-5xl bg-[#0a192f] border border-[#1e3a5f] rounded-2xl shadow-2xl flex flex-col max-h-[94vh] overflow-hidden">
        {/* Modal Header */}
        <div className="no-print p-3.5 sm:p-5 border-b border-[#1e3a5f] bg-[#060e1c] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#d4af37]/20 text-[#d4af37] shrink-0">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-lg font-black text-white leading-tight">
                Folheto de Divulgação da ACEDEP (A4 & PDF)
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400">
                Baixe o arquivo PDF pronto ou imprima diretamente em folha A4
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {onOpenFullPage && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullPage();
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs font-semibold cursor-pointer"
                title="Abrir em página cheia"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Página Completa</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8952b] text-[#060e1c] text-xs font-black hover:brightness-110 shadow-lg cursor-pointer transition-all disabled:opacity-70"
            >
              {downloadingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Gerando PDF...</span>
                </>
              ) : pdfSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>PDF Baixado!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Baixar PDF (A4)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0f284a] hover:bg-[#163866] text-[#f3e5ab] border border-[#d4af37]/40 text-xs font-bold cursor-pointer transition-all"
            >
              <Printer className="w-4 h-4 text-[#d4af37]" />
              <span>Imprimir</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Fechar janela do folheto"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Controls Bar */}
        <div className="no-print px-4 py-3 bg-[#0a192f] border-b border-[#1e3a5f] space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Format Selector */}
            <div className="flex flex-wrap items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
              <button
                type="button"
                onClick={() => setModel('institutional')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  model === 'institutional'
                    ? 'bg-[#d4af37] text-[#060e1c] shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Cartaz A4 (Completo)
              </button>
              <button
                type="button"
                onClick={() => setModel('half_page')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  model === 'half_page'
                    ? 'bg-[#d4af37] text-[#060e1c] shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Panfleto (2 Vias)
              </button>
              <button
                type="button"
                onClick={() => setModel('sponsor')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  model === 'sponsor'
                    ? 'bg-[#d4af37] text-[#060e1c] shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Proposta Patrocínio
              </button>
            </div>

            <div className="flex items-center gap-2">
              {/* Color Mode Selector */}
              <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
                <button
                  type="button"
                  onClick={() => setTheme('navy')}
                  className={`px-2.5 py-1.5 rounded-lg font-medium flex items-center gap-1.5 cursor-pointer ${
                    theme === 'navy'
                      ? 'bg-[#1e3a5f] text-white font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Design Idêntico ao Site (Azul Marinho & Ouro)"
                >
                  <Moon className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>Azul Oficial</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`px-2.5 py-1.5 rounded-lg font-medium flex items-center gap-1.5 cursor-pointer ${
                    theme === 'light'
                      ? 'bg-amber-400/20 text-[#f3e5ab] font-bold border border-amber-400/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Fundo Branco para Economizar Tinta na Impressora"
                >
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Econômico (Branco)</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowCustomize((prev) => !prev)}
                className={`px-2.5 py-1.5 rounded-xl border font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  showCustomize
                    ? 'bg-[#d4af37]/20 border-[#d4af37] text-[#f3e5ab]'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#d4af37]" />
                <span className="hidden sm:inline">Editar Textos</span>
              </button>
            </div>
          </div>

          {showCustomize && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-white/10">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Telefones / WhatsApp:</label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-[#1e3a5f] text-white text-xs focus:outline-none focus:border-[#d4af37]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">E-mail:</label>
                <input
                  type="text"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-[#1e3a5f] text-white text-xs focus:outline-none focus:border-[#d4af37]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Site:</label>
                <input
                  type="text"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-[#1e3a5f] text-white text-xs focus:outline-none focus:border-[#d4af37]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Aviso em destaque:</label>
                <input
                  type="text"
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-[#1e3a5f] text-white text-xs focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Scrollable Body Preview */}
        <div className="flyer-modal-body p-4 sm:p-6 overflow-y-auto bg-black/40 flex justify-center">
          <div className="w-full max-w-[210mm]">
            <FlyerPrintSheet
              model={model}
              theme={theme}
              customMessage={customMessage}
              contactPhone={contactPhone}
              contactEmail={contactEmail}
              websiteUrl={websiteUrl}
            />
          </div>
        </div>

        {/* Modal Footer Quick Actions */}
        <div className="no-print p-3 sm:p-4 bg-[#060e1c] border-t border-[#1e3a5f] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="text-slate-400 text-[11px]">
            Use <strong>"Baixar PDF (A4)"</strong> para salvar o arquivo direto no celular ou computador, ou clique em <strong>"Imprimir"</strong>.
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs border border-white/10 cursor-pointer flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-[#d4af37]" />}
              <span>{copied ? 'Link Copiado!' : 'Copiar Link'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold border border-white/15 cursor-pointer flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4 text-[#d4af37]" />
              <span>Imprimir</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="px-5 py-2 rounded-xl bg-[#d4af37] text-[#060e1c] text-xs font-black hover:bg-[#e5c058] shadow-md cursor-pointer flex items-center gap-2 disabled:opacity-70"
            >
              {downloadingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Gerando PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Baixar PDF Agora</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
