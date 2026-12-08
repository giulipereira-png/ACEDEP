import React, { useMemo } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  type?: 'website' | 'whatsapp';
  value?: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
  className?: string;
  withCenterLogo?: boolean;
}

const DEFAULT_WEBSITE_URL = 'https://acedep.org.br';
const DEFAULT_WHATSAPP_URL = 'https://wa.me/5511981047553';

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  type = 'website',
  value,
  size = 120,
  darkColor = '#060e1c',
  lightColor = '#ffffff',
  className = '',
  withCenterLogo = true,
}) => {
  const targetUrl = value || (type === 'whatsapp' ? DEFAULT_WHATSAPP_URL : DEFAULT_WEBSITE_URL);

  const { modules, moduleCount } = useMemo(() => {
    const qr = QRCode.create(targetUrl, {
      errorCorrectionLevel: withCenterLogo ? 'H' : 'M',
    });
    const count = qr.modules.size;
    const data: boolean[][] = [];
    for (let r = 0; r < count; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < count; c++) {
        row.push(Boolean(qr.modules.get(r, c)));
      }
      data.push(row);
    }
    return { modules: data, moduleCount: count };
  }, [targetUrl, withCenterLogo]);

  const quietZone = 2;
  const totalUnits = moduleCount + quietZone * 2;
  const centerStart = Math.floor(moduleCount * 0.38);
  const centerEnd = Math.ceil(moduleCount * 0.62);

  return (
    <div
      className={`inline-block relative p-1.5 rounded-xl border ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: lightColor,
        borderColor: darkColor === '#ffffff' ? '#1e3a5f' : 'rgba(212, 175, 55, 0.45)',
      }}
      title={targetUrl}
    >
      <svg
        viewBox={`0 0 ${totalUnits} ${totalUnits}`}
        width="100%"
        height="100%"
        className="w-full h-full block"
        shapeRendering="crispEdges"
      >
        <rect width={totalUnits} height={totalUnits} fill={lightColor} />

        {modules.map((row, rIdx) =>
          row.map((isDark, cIdx) => {
            if (!isDark) return null;
            if (
              withCenterLogo &&
              rIdx >= centerStart &&
              rIdx <= centerEnd &&
              cIdx >= centerStart &&
              cIdx <= centerEnd
            ) {
              return null;
            }
            return (
              <rect
                key={`${rIdx}-${cIdx}`}
                x={cIdx + quietZone}
                y={rIdx + quietZone}
                width={1.04}
                height={1.04}
                fill={darkColor}
              />
            );
          })
        )}

        {withCenterLogo && (
          <g
            transform={`translate(${totalUnits * 0.38}, ${totalUnits * 0.38}) scale(${(totalUnits * 0.24) / 24})`}
          >
            <rect
              width="24"
              height="24"
              rx="4"
              fill={lightColor}
              stroke={darkColor}
              strokeWidth="1.5"
            />
            <circle cx="12" cy="7.5" r="2.2" fill="#d4af37" />
            <path
              d="M6 14 C 9 11, 15 11, 18 14"
              stroke="#d4af37"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M7 18 C 10 15, 14 15, 17 18"
              stroke={darkColor}
              strokeWidth="1.4"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        )}
      </svg>
    </div>
  );
};
