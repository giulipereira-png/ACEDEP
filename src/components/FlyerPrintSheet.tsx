import React from 'react';
import {
  Trophy,
  MapPin,
  Phone,
  Mail,
  Instagram,
  Globe,
  ShieldCheck,
  Award,
  Clock,
  Users,
  CheckCircle2,
  Waves,
  Scissors,
} from 'lucide-react';
import { QrCodeSvg } from './QrCodeSvg';
import { usePhotos } from '../context/PhotosContext';

export type FlyerModel = 'institutional' | 'half_page' | 'sponsor';
export type FlyerTheme = 'navy' | 'light';

export const DEFAULT_CONTACT_PHONE = '(11) 98104-7553 • (11) 98823-1504';
export const DEFAULT_CONTACT_EMAIL = 'acedep@hotmail.com';
export const DEFAULT_WEBSITE_URL = 'acedep.org.br';

interface FlyerPrintSheetProps {
  model: FlyerModel;
  theme: FlyerTheme;
  customMessage?: string;
  contactPhone?: string;
  contactEmail?: string;
  websiteUrl?: string;
}

function getWhatsAppUrlFromPhone(phone: string): string {
  const firstSegment = phone.split(/[•|/,;]/)[0] || phone;
  const digits = firstSegment.replace(/\D/g, '');
  if (!digits) return 'https://wa.me/5511981047553';
  const normalized = digits.startsWith('55') ? digits : `55${digits}`;
  return `https://wa.me/${normalized}`;
}

function getFullWebsiteUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'https://acedep.org.br';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export const FlyerPrintSheet: React.FC<FlyerPrintSheetProps> = ({
  model,
  theme,
  customMessage = '',
  contactPhone = DEFAULT_CONTACT_PHONE,
  contactEmail = DEFAULT_CONTACT_EMAIL,
  websiteUrl = DEFAULT_WEBSITE_URL,
}) => {
  const { photos } = usePhotos();
  const teamPhotoUrl = photos?.about_team || '/IMG_4378.jpeg';

  const isNavy = theme === 'navy';
  const displayWebsite = websiteUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '') || DEFAULT_WEBSITE_URL;
  const fullWebsiteUrl = getFullWebsiteUrl(websiteUrl);
  const whatsappUrl = getWhatsAppUrlFromPhone(contactPhone);

  // Shared color tokens based on theme
  const bgClasses = isNavy
    ? 'bg-[#060e1c] text-white border-[#1e3a5f]'
    : 'bg-white text-slate-900 border-slate-300';

  const cardBgClasses = isNavy
    ? 'bg-[#0a192f]/90 border-[#1e3a5f]/80'
    : 'bg-slate-50 border-slate-200';

  const headerBgClasses = isNavy
    ? 'bg-gradient-to-r from-[#0a192f] via-[#0f284a] to-[#0a192f] border-[#d4af37]/40 text-white'
    : 'bg-gradient-to-r from-slate-900 via-[#0a192f] to-[#0f284a] border-[#d4af37] text-white';

  const primaryText = isNavy ? 'text-white' : 'text-slate-900';
  const bodyText = isNavy ? 'text-slate-300' : 'text-slate-700';
  const mutedText = isNavy ? 'text-slate-400' : 'text-slate-600';
  const goldAccent = isNavy ? 'text-[#d4af37]' : 'text-[#9a7611]';
  const dividerBorder = isNavy ? 'border-slate-700/60' : 'border-slate-300';

  // Sub-component for a single A5 flyer (used twice in half_page mode)
  const HalfPageFlyer = ({ copyNumber }: { copyNumber: number }) => (
    <div
      key={copyNumber}
      className={`p-5 flex flex-col justify-between h-[138mm] box-border relative ${
        isNavy ? 'bg-[#060e1c] text-white' : 'bg-white text-slate-900'
      }`}
    >
      {/* Top Banner */}
      <div>
        <div className="flex items-center justify-between gap-3 border-b pb-2.5 mb-2.5 border-[#d4af37]/40">
          <div className="flex items-center gap-2.5">
            <img
              src="/IMG_3289.png"
              alt="ACEDEP Natação"
              className="h-10 w-auto object-contain shrink-0"
            />
            <div>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${goldAccent} block leading-tight`}>
                Desde 1990 • Tradição Paradesportiva
              </span>
              <h1 className={`text-sm font-extrabold tracking-tight leading-tight ${primaryText}`}>
                ACEDEP Natação Paralímpica
              </h1>
              <p className={`text-[9px] ${mutedText}`}>
                Pessoas com Deficiência Intelectual (Autismo, DI e Síndrome de Down)
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded border border-[#d4af37]/60 ${goldAccent} bg-[#d4af37]/10 block`}>
              Polo CPB
            </span>
          </div>
        </div>

        {/* Headline */}
        <div className="text-center my-2">
          <h2 className={`text-xs font-black uppercase tracking-wide ${goldAccent}`}>
            Vagas Abertas para Novas Avaliações
          </h2>
          <p className={`text-[10px] font-medium leading-snug mt-0.5 ${primaryText}`}>
            Treinos no Centro Paralímpico Brasileiro com Equipe Especializada!
          </p>
        </div>

        {/* 2 Modalities side by side */}
        <div className="grid grid-cols-2 gap-2 my-2 text-[9px]">
          <div className={`p-2 rounded-lg border ${cardBgClasses}`}>
            <div className={`flex items-center gap-1 font-bold ${goldAccent} mb-1`}>
              <Waves className="w-3 h-3" />
              <span>Iniciação Esportiva</span>
            </div>
            <p className={bodyText}>
              A partir de 12 anos com noção aquática básica. Aperfeiçoamento dos 4 estilos e autonomia.
            </p>
          </div>
          <div className={`p-2 rounded-lg border ${cardBgClasses}`}>
            <div className={`flex items-center gap-1 font-bold ${goldAccent} mb-1`}>
              <Trophy className="w-3 h-3" />
              <span>Alto Rendimento</span>
            </div>
            <p className={bodyText}>
              Classes S14 e S21. Treinamento de alta intensidade e participação em campeonatos oficiais.
            </p>
          </div>
        </div>

        {/* Location & Highlights */}
        <div className={`p-2 rounded-lg border flex items-center justify-between text-[9px] mb-2 ${cardBgClasses}`}>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
            <div>
              <span className={`font-bold block ${primaryText}`}>Centro Paralímpico Brasileiro</span>
              <span className={mutedText}>Rod. dos Imigrantes, km 11,5 - São Paulo</span>
            </div>
          </div>
          <div className={`text-right pl-2 border-l ${dividerBorder}`}>
            <span className={`font-bold ${goldAccent} block`}>Turmas Tarde & Noite</span>
            <span className={mutedText}>Piscinas Aquecidas</span>
          </div>
        </div>
      </div>

      {/* Bottom Contact & QR Code */}
      <div className="pt-2 border-t border-[#d4af37]/40 flex items-center justify-between gap-3">
        <div className="space-y-1 text-[9px]">
          <div className={`font-bold ${goldAccent} text-[10px]`}>
            Agende uma avaliação sem compromisso:
          </div>
          <div className={`flex items-center gap-1 font-bold ${primaryText}`}>
            <Phone className="w-3 h-3 text-[#d4af37] shrink-0" />
            <span>WhatsApp: {contactPhone}</span>
          </div>
          <div className={`flex items-center gap-1 ${bodyText}`}>
            <Mail className="w-3 h-3 text-[#d4af37] shrink-0" />
            <span>E-mail: {contactEmail}</span>
          </div>
          <div className={`flex items-center gap-3 ${mutedText}`}>
            <span className="flex items-center gap-1">
              <Globe className="w-3 h-3 text-[#d4af37]" />
              <strong>{displayWebsite}</strong>
            </span>
            <span className="flex items-center gap-1">
              <Instagram className="w-3 h-3 text-[#d4af37]" />
              <span>@acedepnatacao</span>
            </span>
          </div>
        </div>

        <div className="text-center shrink-0">
          <QrCodeSvg
            type="website"
            value={fullWebsiteUrl}
            size={68}
            darkColor="#060e1c"
            lightColor="#ffffff"
            withCenterLogo={false}
          />
          <span className={`text-[7px] ${mutedText} block mt-0.5 font-bold`}>
            Aponte a Câmera
          </span>
        </div>
      </div>
    </div>
  );

  // Render Half Page Mode (2 leaflets per A4 page with cutting guide)
  if (model === 'half_page') {
    return (
      <div
        id="acedep-printable-flyer"
        className={`print-sheet w-full max-w-[210mm] mx-auto border shadow-2xl rounded-sm overflow-hidden ${bgClasses}`}
        style={{ minHeight: '295mm' }}
      >
        <HalfPageFlyer copyNumber={1} />

        {/* Perforation / Scissor Cut Divider */}
        <div className="relative py-1.5 flex items-center justify-center bg-slate-800 text-slate-200 border-y border-dashed border-slate-500 text-[10px] font-mono tracking-widest uppercase">
          <Scissors className="w-3.5 h-3.5 mr-2 text-[#d4af37]" />
          <span>Linha de Corte — Destaque e Obtenha 2 Panfletos em 1 Folha A4</span>
          <Scissors className="w-3.5 h-3.5 ml-2 text-[#d4af37]" />
        </div>

        <HalfPageFlyer copyNumber={2} />
      </div>
    );
  }

  // Render Sponsor / Partnership Flyer Mode
  if (model === 'sponsor') {
    return (
      <div
        id="acedep-printable-flyer"
        className={`print-sheet w-full max-w-[210mm] mx-auto border shadow-2xl rounded-sm overflow-hidden p-8 flex flex-col justify-between ${bgClasses}`}
        style={{ minHeight: '295mm' }}
      >
        {/* Header */}
        <div>
          <div className="flex items-center justify-between border-b-2 border-[#d4af37] pb-4 mb-5">
            <div className="flex items-center gap-4">
              <img
                src="/IMG_3289.png"
                alt="ACEDEP Natação"
                className="h-16 w-auto object-contain"
              />
              <div>
                <span className={`text-xs uppercase tracking-widest ${goldAccent} font-bold block`}>
                  Proposta de Apoio & Parceria Paradesportiva
                </span>
                <h1 className={`text-xl font-black tracking-tight leading-tight ${primaryText}`}>
                  ACEDEP - Associação Cultural Especial Paradesportiva Paulista
                </h1>
                <p className={`text-xs ${mutedText}`}>
                  Entidade Sem Fins Lucrativos Fundada em 1990 • Mais de 35 Anos de Inclusão e Cidadania
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className={`text-[11px] font-bold px-3 py-1 rounded bg-[#d4af37]/20 border border-[#d4af37] ${goldAccent} block`}>
                Polo CPB
              </span>
            </div>
          </div>

          {/* Slogan */}
          <div className="text-center mb-6">
            <h2 className={`text-lg font-black ${goldAccent} uppercase tracking-wide`}>
              Invista no Sonho de Campeões da Natação Paralímpica
            </h2>
            <p className={`text-xs ${bodyText} max-w-xl mx-auto mt-1`}>
              Conecte a marca da sua empresa ao esporte de alto impacto social, transformação de vidas e superação de limites nas piscinas do Centro Paralímpico Brasileiro.
            </p>
          </div>

          {/* Numbers / Impact */}
          <div className="grid grid-cols-4 gap-3 mb-6 text-center">
            <div className={`p-3 rounded-xl border ${cardBgClasses}`}>
              <span className={`text-2xl font-black ${goldAccent} block`}>35+</span>
              <span className={`text-[10px] font-bold uppercase tracking-wider block ${primaryText}`}>Anos de História</span>
              <span className={`text-[9px] ${mutedText}`}>Pioneirismo em SP</span>
            </div>
            <div className={`p-3 rounded-xl border ${cardBgClasses}`}>
              <span className={`text-2xl font-black ${goldAccent} block`}>35</span>
              <span className={`text-[10px] font-bold uppercase tracking-wider block ${primaryText}`}>Atletas Ativos</span>
              <span className={`text-[9px] ${mutedText}`}>Iniciação & Alto Rendimento</span>
            </div>
            <div className={`p-3 rounded-xl border ${cardBgClasses}`}>
              <span className={`text-2xl font-black ${goldAccent} block`}>100%</span>
              <span className={`text-[10px] font-bold uppercase tracking-wider block ${primaryText}`}>Dedicação</span>
              <span className={`text-[9px] ${mutedText}`}>Deficiência Intelectual</span>
            </div>
            <div className={`p-3 rounded-xl border ${cardBgClasses}`}>
              <span className={`text-2xl font-black ${goldAccent} block`}>CPB</span>
              <span className={`text-[10px] font-bold uppercase tracking-wider block ${primaryText}`}>Estrutura Top</span>
              <span className={`text-[9px] ${mutedText}`}>Piscinas Internacionais</span>
            </div>
          </div>

          {/* Benefits to Sponsor */}
          <div className="mb-6">
            <h3 className={`text-xs font-black uppercase tracking-wider ${goldAccent} mb-2.5 flex items-center gap-1.5`}>
              <Award className="w-4 h-4 text-[#d4af37]" />
              <span>Contrapartidas & Vantagens para Sua Empresa</span>
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className={`p-3 rounded-xl border ${cardBgClasses} space-y-1`}>
                <div className={`flex items-center gap-2 font-bold ${goldAccent}`}>
                  <CheckCircle2 className="w-4 h-4 text-[#d4af37]" />
                  <span>Visibilidade em Uniformes & Banners</span>
                </div>
                <p className={`text-[11px] ${mutedText}`}>
                  Logo da empresa estampado nos uniformes oficiais de treino e pódios nos Campeonatos Brasileiros e Regionais.
                </p>
              </div>

              <div className={`p-3 rounded-xl border ${cardBgClasses} space-y-1`}>
                <div className={`flex items-center gap-2 font-bold ${goldAccent}`}>
                  <CheckCircle2 className="w-4 h-4 text-[#d4af37]" />
                  <span>ESG & Responsabilidade Social Real</span>
                </div>
                <p className={`text-[11px] ${mutedText}`}>
                  Ações genuínas de Diversidade, Equidade e Inclusão (DEI), com relatórios e fotos para os canais institucionais da sua marca.
                </p>
              </div>

              <div className={`p-3 rounded-xl border ${cardBgClasses} space-y-1`}>
                <div className={`flex items-center gap-2 font-bold ${goldAccent}`}>
                  <CheckCircle2 className="w-4 h-4 text-[#d4af37]" />
                  <span>Presença Digital & Redes Sociais</span>
                </div>
                <p className={`text-[11px] ${mutedText}`}>
                  Destaque no site oficial ({displayWebsite}), redes sociais, cobertura fotográfica de eventos e agradecimento especial à diretoria.
                </p>
              </div>

              <div className={`p-3 rounded-xl border ${cardBgClasses} space-y-1`}>
                <div className={`flex items-center gap-2 font-bold ${goldAccent}`}>
                  <CheckCircle2 className="w-4 h-4 text-[#d4af37]" />
                  <span>Apoio a Viagens & Equipamentos</span>
                </div>
                <p className={`text-[11px] ${mutedText}`}>
                  Viabilização de passagens, hospedagem e trajes de competição para atletas participarem de torneios nacionais.
                </p>
              </div>
            </div>
          </div>

          {/* Photo of Team */}
          <div className="mb-6 relative rounded-xl overflow-hidden border border-[#d4af37]/40 max-h-48">
            <img
              src={teamPhotoUrl}
              alt="Atletas e Equipe ACEDEP"
              className="w-full h-48 object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
              <span className="text-xs text-white font-bold">
                Atletas da ACEDEP em treinamento e preparação nas piscinas do Centro Paralímpico Brasileiro
              </span>
            </div>
          </div>
        </div>

        {/* Footer Sponsor Contact */}
        <div className="border-t-2 border-[#d4af37] pt-4 flex items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <span className={`font-bold ${goldAccent} block text-sm`}>
              Coordenação Geral & Relações Institucionais:
            </span>
            <div className={`flex items-center gap-2 font-semibold ${primaryText}`}>
              <Phone className="w-4 h-4 text-[#d4af37] shrink-0" />
              <span>Telefone / WhatsApp: {contactPhone}</span>
            </div>
            <div className={`flex items-center gap-2 ${bodyText}`}>
              <Mail className="w-4 h-4 text-[#d4af37] shrink-0" />
              <span>E-mail: {contactEmail}</span>
            </div>
            <div className={`flex items-center gap-4 ${bodyText}`}>
              <span className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#d4af37]" />
                <strong>{displayWebsite}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Instagram className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>@acedepnatacao</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-center shrink-0">
            <div className="text-right">
              <span className={`text-xs font-bold ${goldAccent} block`}>Acesse o Site</span>
              <span className={`text-[10px] ${mutedText}`}>Escaneie pelo celular</span>
            </div>
            <QrCodeSvg
              type="website"
              value={fullWebsiteUrl}
              size={85}
              darkColor="#060e1c"
              lightColor="#ffffff"
              withCenterLogo={true}
            />
          </div>
        </div>
      </div>
    );
  }

  // DEFAULT: Institutional Full A4 Flyer (Cartaz Oficial Completo de Divulgação da Associação)
  return (
    <div
      id="acedep-printable-flyer"
      className={`print-sheet w-full max-w-[210mm] mx-auto border shadow-2xl rounded-sm overflow-hidden flex flex-col justify-between ${bgClasses}`}
      style={{ minHeight: '295mm', padding: '10mm 12mm' }}
    >
      {/* 1. Header Nobre */}
      <div>
        <div className={`p-4 rounded-2xl border mb-4 flex items-center justify-between gap-4 ${headerBgClasses}`}>
          <div className="flex items-center gap-3.5">
            <div className="bg-white p-2 rounded-xl shadow-md shrink-0">
              <img
                src="/IMG_3289.png"
                alt="ACEDEP Natação"
                className="h-14 w-auto object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black uppercase tracking-widest text-[#d4af37] flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" />
                  Fundada em 1990 • Tradição & Inclusão
                </span>
              </div>
              <h1 className="text-lg md:text-xl font-black text-white tracking-tight leading-tight">
                ACEDEP Natação Paralímpica
              </h1>
              <p className="text-[11px] text-slate-300 font-medium">
                Associação Cultural Especial Paradesportiva Paulista
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="bg-[#d4af37]/20 border border-[#d4af37] px-3 py-1 rounded-xl text-center">
              <span className="text-[10px] uppercase font-bold text-[#f3e5ab] block">Polo Oficial</span>
              <span className="text-xs font-black text-white block">Centro Paralímpico (CPB)</span>
            </div>
          </div>
        </div>

        {/* 2. Headline & Chamada Principal */}
        <div className="text-center mb-4">
          <span className={`inline-block px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-1 bg-[#d4af37]/20 ${goldAccent} border border-[#d4af37]/40`}>
            Esporte • Saúde • Cidadania • Superação
          </span>
          <h2 className={`text-xl md:text-2xl font-black tracking-tight uppercase leading-tight ${primaryText}`}>
            Natação que <span className={goldAccent}>Transforma Vidas</span> e Constrói Campeões!
          </h2>
          <p className={`text-xs md:text-sm ${bodyText} font-medium mt-1 max-w-xl mx-auto`}>
            Treinamento especializado para pessoas com deficiência intelectual, unindo acolhimento pedagógico, autonomia e alto rendimento.
          </p>
        </div>

        {/* 3. Foto Oficial da Equipe */}
        <div className="relative rounded-2xl overflow-hidden border border-[#d4af37]/40 mb-4 shadow-lg group">
          <img
            src={teamPhotoUrl}
            alt="Equipe de Atletas ACEDEP"
            className="w-full h-44 object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex items-end justify-between p-3.5">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#d4af37] block">
                Nossa Família • Equipe de Atletas
              </span>
              <p className="text-xs text-white font-bold">
                Mais de 35 nadadores federados e em formação nas piscinas do CPB
              </p>
            </div>
            <div className="bg-[#d4af37] text-[#060e1c] font-black text-[10px] uppercase px-2.5 py-1 rounded-lg shadow shrink-0">
              Classes S14 & S21
            </div>
          </div>
        </div>

        {/* 4. A Quem Se Destina (Público-Alvo) */}
        <div className={`p-3.5 rounded-xl border mb-4 ${cardBgClasses}`}>
          <div className="flex items-center gap-2 mb-1.5">
            <Users className="w-4 h-4 text-[#d4af37]" />
            <h3 className={`text-xs font-black uppercase tracking-wider ${goldAccent}`}>
              Público-Alvo e Requisitos de Ingresso
            </h3>
          </div>
          <p className={`text-xs ${bodyText} leading-relaxed`}>
            Atendemos <strong className={primaryText}>pessoas a partir de 12 anos com Deficiência Intelectual</strong> (incluindo Transtorno do Espectro Autista / TEA, Síndrome de Down e DI Geral), que já possuam experiência prévia básica no ambiente aquático e buscam aperfeiçoamento motor ou carreira competitiva.
          </p>
        </div>

        {/* 5. As Duas Frentes de Atuação */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {/* Modalidade 1 */}
          <div className={`p-3 rounded-xl border flex flex-col justify-between ${cardBgClasses}`}>
            <div>
              <div className={`flex items-center gap-1.5 mb-1 ${goldAccent} font-black text-xs uppercase`}>
                <Waves className="w-4 h-4" />
                <span>1. Iniciação Esportiva</span>
              </div>
              <p className={`text-[11px] ${bodyText} leading-snug`}>
                Foco no aprimoramento técnico dos 4 estilos (Crawl, Costas, Peito e Borboleta), melhora da capacidade cardiorrespiratória, postura e desenvolvimento socioafetivo.
              </p>
            </div>
            <ul className={`mt-2 space-y-1 text-[10px] ${bodyText} border-t ${dividerBorder} pt-2`}>
              <li className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#d4af37] shrink-0" />
                <span>Turmas adaptadas e acolhedoras</span>
              </li>
              <li className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#d4af37] shrink-0" />
                <span>Ponte direta para o alto rendimento</span>
              </li>
            </ul>
          </div>

          {/* Modalidade 2 */}
          <div className={`p-3 rounded-xl border flex flex-col justify-between ${cardBgClasses}`}>
            <div>
              <div className={`flex items-center gap-1.5 mb-1 ${goldAccent} font-black text-xs uppercase`}>
                <Trophy className="w-4 h-4" />
                <span>2. Alto Rendimento</span>
              </div>
              <p className={`text-[11px] ${bodyText} leading-snug`}>
                Treinamento intensivo para atletas federados das classes funcionais <strong className={primaryText}>S14 e S21</strong>, com foco em obtenção de índices para competições oficiais estaduais e nacionais.
              </p>
            </div>
            <ul className={`mt-2 space-y-1 text-[10px] ${bodyText} border-t ${dividerBorder} pt-2`}>
              <li className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#d4af37] shrink-0" />
                <span>Circuito Caixa & Brasileiros CBDI</span>
              </li>
              <li className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#d4af37] shrink-0" />
                <span>Paralimpíadas Escolares e FAP</span>
              </li>
            </ul>
          </div>
        </div>

        {/* 6. Local & Horários */}
        <div className={`p-3 rounded-xl border mb-4 flex items-center justify-between gap-3 ${cardBgClasses}`}>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#d4af37]/20 text-[#d4af37]">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <span className={`text-[10px] uppercase font-bold ${goldAccent} block`}>
                Local dos Treinamentos (Estrutura Internacional)
              </span>
              <h4 className={`text-xs font-bold ${primaryText}`}>
                Centro de Treinamento Paralímpico Brasileiro (CPB)
              </h4>
              <p className={`text-[10px] ${mutedText}`}>
                Rodovia dos Imigrantes, km 11,5 - Vila Guarani, São Paulo - SP
              </p>
            </div>
          </div>
          <div className={`text-right border-l ${dividerBorder} pl-3 shrink-0`}>
            <span className={`text-[10px] uppercase font-bold ${goldAccent} flex items-center gap-1 justify-end`}>
              <Clock className="w-3 h-3" />
              Horários dos Treinos
            </span>
            <span className={`text-[10px] ${primaryText} block font-semibold`}>Seg / Qua / Sex: 18h00 às 19h30</span>
            <span className={`text-[10px] ${mutedText} block`}>Ter / Qui: 15h00 às 16h30</span>
          </div>
        </div>

        {/* 7. Como Ingressar - 3 Passos */}
        <div className="mb-4">
          <h3 className={`text-center text-[11px] font-black uppercase tracking-widest ${goldAccent} mb-2`}>
            Como Fazer Parte da ACEDEP em 3 Passos:
          </h3>
          <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
            <div className={`p-2 rounded-xl border ${cardBgClasses}`}>
              <div className="w-5 h-5 rounded-full bg-[#d4af37] text-[#060e1c] font-black mx-auto mb-1 flex items-center justify-center text-[11px]">
                1
              </div>
              <span className={`font-bold block ${primaryText}`}>Contato Inicial</span>
              <span className={mutedText}>Envie mensagem pelo WhatsApp da coordenação</span>
            </div>
            <div className={`p-2 rounded-xl border ${cardBgClasses}`}>
              <div className="w-5 h-5 rounded-full bg-[#d4af37] text-[#060e1c] font-black mx-auto mb-1 flex items-center justify-center text-[11px]">
                2
              </div>
              <span className={`font-bold block ${primaryText}`}>Avaliação na Piscina</span>
              <span className={mutedText}>Teste pedagógico e aquático com os técnicos</span>
            </div>
            <div className={`p-2 rounded-xl border ${cardBgClasses}`}>
              <div className="w-5 h-5 rounded-full bg-[#d4af37] text-[#060e1c] font-black mx-auto mb-1 flex items-center justify-center text-[11px]">
                3
              </div>
              <span className={`font-bold block ${primaryText}`}>Início dos Treinos</span>
              <span className={mutedText}>Entrega do laudo médico e integração com o time</span>
            </div>
          </div>
        </div>

        {customMessage && (
          <div
            className={`p-2.5 rounded-xl border mb-3 text-center text-xs font-semibold ${
              isNavy
                ? 'bg-[#d4af37]/15 border-[#d4af37]/40 text-[#f3e5ab]'
                : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}
          >
            {customMessage}
          </div>
        )}
      </div>

      {/* 8. Rodapé de Contatos com QR Code Oficial */}
      <div className="pt-3 border-t-2 border-[#d4af37] flex items-center justify-between gap-4 mt-auto">
        <div className="space-y-1.5 text-xs">
          <span className={`font-black text-sm ${goldAccent} block leading-tight`}>
            Fale com a Coordenação e Garanta Sua Vaga:
          </span>
          <div className={`flex items-center gap-2 font-bold ${primaryText} text-xs`}>
            <Phone className="w-4 h-4 text-[#d4af37] shrink-0" />
            <span>WhatsApp / Telefone: <strong>{contactPhone}</strong></span>
          </div>
          <div className={`flex items-center gap-2 ${bodyText} text-[11px]`}>
            <Mail className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
            <span>E-mail: <strong>{contactEmail}</strong></span>
          </div>
          <div className={`flex items-center gap-4 text-[11px] ${bodyText}`}>
            <span className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#d4af37]" />
              <strong>{displayWebsite}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <Instagram className="w-3.5 h-3.5 text-[#d4af37]" />
              <strong>@acedepnatacao</strong>
            </span>
          </div>
        </div>

        {/* QR Codes (Site & WhatsApp) */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-center">
            <QrCodeSvg
              type="website"
              value={fullWebsiteUrl}
              size={85}
              darkColor="#060e1c"
              lightColor="#ffffff"
              withCenterLogo={true}
            />
            <span className={`text-[8px] font-bold ${mutedText} block mt-1 uppercase`}>
              Acesse o Site
            </span>
          </div>

          <div className="text-center">
            <QrCodeSvg
              type="whatsapp"
              value={whatsappUrl}
              size={85}
              darkColor="#060e1c"
              lightColor="#ffffff"
              withCenterLogo={false}
            />
            <span className={`text-[8px] font-bold ${goldAccent} block mt-1 uppercase`}>
              Chamar WhatsApp
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
