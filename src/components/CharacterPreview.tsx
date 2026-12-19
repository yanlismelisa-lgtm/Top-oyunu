import React, { useId } from 'react';
import { BALL_SKINS } from '../game/catalog';
import { AccessoryId, CharacterType, SkinId } from '../game/types';

interface CharacterPreviewProps {
  skinId: SkinId;
  charType: CharacterType;
  accessoryId: AccessoryId;
  size?: number;
  className?: string;
}

export const CharacterPreview: React.FC<CharacterPreviewProps> = ({
  skinId,
  charType,
  accessoryId,
  size = 112,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const skin = BALL_SKINS.find((s) => s.id === skinId) ?? BALL_SKINS[0];
  const gradId = `ball-grad-${uid}`;
  const rainbowId = `rainbow-grad-${uid}`;

  const renderEyes = () => {
    if (charType === 'robot') {
      return (
        <g>
          <rect x="33" y="47" width="38" height="14" rx="7" fill="#0f172a" stroke="#334155" strokeWidth="2" />
          <rect x="40" y="51" width="9" height="6" rx="2" fill="#22d3ee" />
          <rect x="55" y="51" width="9" height="6" rx="2" fill="#22d3ee" />
          {/* Antenna */}
          <line x1="50" y1="26" x2="50" y2="15" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="50" cy="13" r="3.5" fill="#22d3ee" />
        </g>
      );
    }

    if (charType === 'knight') {
      return (
        <g>
          {/* Steel visor plate */}
          <path
            d="M 28 46 Q 52 40 76 46 L 74 62 Q 52 67 30 62 Z"
            fill="#64748b"
            stroke="#334155"
            strokeWidth="2"
          />
          <rect x="36" y="51" width="32" height="5.5" rx="2.5" fill="#0f172a" />
          <circle cx="44" cy="53.8" r="2" fill="#f8fafc" />
          <circle cx="60" cy="53.8" r="2" fill="#f8fafc" />
          <circle cx="33" cy="50" r="1.5" fill="#cbd5e1" />
          <circle cx="71" cy="50" r="1.5" fill="#cbd5e1" />
        </g>
      );
    }

    if (charType === 'ninja') {
      return (
        <g>
          {/* Ninja cloth wrap */}
          <path d="M 24 46 Q 50 42 76 46 L 76 62 Q 50 66 24 62 Z" fill="#0f172a" />
          {/* Focused eyes slit */}
          <path d="M 34 49 L 47 52 L 45 58 L 34 57 Z" fill="#f8fafc" />
          <path d="M 68 49 L 55 52 L 57 58 L 68 57 Z" fill="#f8fafc" />
          <circle cx="42" cy="54" r="2" fill="#0f172a" />
          <circle cx="60" cy="54" r="2" fill="#0f172a" />
        </g>
      );
    }

    if (charType === 'slime') {
      return (
        <g>
          {/* Floating internal bubbles */}
          <circle cx="37" cy="65" r="3.5" fill="#ffffff" fillOpacity="0.35" />
          <circle cx="64" cy="68" r="2.2" fill="#ffffff" fillOpacity="0.4" />
          <circle cx="36" cy="41" r="2.5" fill="#ffffff" fillOpacity="0.45" />
          {/* Kawaii eyes */}
          <ellipse cx="43" cy="53" rx="4.2" ry="5.5" fill="#0f172a" />
          <ellipse cx="60" cy="53" rx="4.2" ry="5.5" fill="#0f172a" />
          <circle cx="41.5" cy="51" r="1.8" fill="#ffffff" />
          <circle cx="58.5" cy="51" r="1.8" fill="#ffffff" />
          <path d="M 48 61 Q 51.5 64 55 61" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    }

    // Classic Village Farmer
    return (
      <g>
        {/* Denim overalls clipped to ball lower half */}
        <path d="M 24 62 Q 50 67 76 62 A 27 27 0 0 1 24 62 Z" fill="#2563eb" />
        <rect x="36" y="48" width="5" height="17" rx="1.5" fill="#1d4ed8" />
        <rect x="59" y="48" width="5" height="17" rx="1.5" fill="#1d4ed8" />
        <rect x="38" y="61" width="24" height="12" rx="2" fill="#1d4ed8" />
        <circle cx="38.5" cy="63.5" r="2" fill="#fbbf24" />
        <circle cx="61.5" cy="63.5" r="2" fill="#fbbf24" />

        {/* Rosy villager cheeks */}
        <ellipse cx="35" cy="57" rx="3.5" ry="2" fill="#fb7185" fillOpacity="0.55" />
        <ellipse cx="66" cy="57" rx="3.5" ry="2" fill="#fb7185" fillOpacity="0.55" />

        {/* Eyes & Smile */}
        <ellipse cx="43" cy="49" rx="4.8" ry="5.8" fill="#ffffff" />
        <ellipse cx="59" cy="49" rx="4.8" ry="5.8" fill="#ffffff" />
        <circle cx="44.5" cy="49.5" r="2.4" fill="#0f172a" />
        <circle cx="60.5" cy="49.5" r="2.4" fill="#0f172a" />
        <circle cx="45.5" cy="48" r="0.9" fill="#ffffff" />
        <circle cx="61.5" cy="48" r="0.9" fill="#ffffff" />
        <path
          d="M 45 58 Q 51 62 57 58"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Farmer mouth straw stalk (saman dalı) */}
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="55.5" y1="59.2" x2="74" y2="63.6" stroke="#78350f" strokeWidth="3.2" />
          <line x1="71.5" y1="63" x2="77.2" y2="60.8" stroke="#78350f" strokeWidth="2.6" />
          <line x1="72.5" y1="63.3" x2="77.5" y2="66.2" stroke="#78350f" strokeWidth="2.6" />

          <line x1="55.5" y1="59.2" x2="74" y2="63.6" stroke="#fde047" strokeWidth="1.7" />
          <line x1="71.5" y1="63" x2="77.2" y2="60.8" stroke="#facc15" strokeWidth="1.3" />
          <line x1="72.5" y1="63.3" x2="77.5" y2="66.2" stroke="#facc15" strokeWidth="1.3" />
          <circle cx="64.8" cy="61.4" r="1.15" fill="#ca8a04" />
        </g>
      </g>
    );
  };

  const renderAccessory = () => {
    switch (accessoryId) {
      case 'straw_hat':
        return (
          <g>
            {/* Wide woven straw brim */}
            <ellipse cx="50" cy="31" rx="33" ry="7.5" fill="#eab308" stroke="#a16207" strokeWidth="1.8" />
            {/* Rounded straw crown */}
            <path
              d="M 33 30 Q 37 10 50 10 Q 63 10 67 30 Z"
              fill="#facc15"
              stroke="#a16207"
              strokeWidth="1.8"
            />
            {/* Red fabric hat ribbon */}
            <rect x="33.5" y="25" width="33" height="5" rx="1.2" fill="#dc2626" />
            {/* Subtle straw weave dashes */}
            <line x1="25" y1="30" x2="29" y2="33" stroke="#a16207" strokeOpacity="0.45" strokeWidth="1.2" />
            <line x1="38" y1="33" x2="42" y2="36" stroke="#a16207" strokeOpacity="0.45" strokeWidth="1.2" />
            <line x1="58" y1="33" x2="62" y2="36" stroke="#a16207" strokeOpacity="0.45" strokeWidth="1.2" />
            <line x1="71" y1="30" x2="75" y2="33" stroke="#a16207" strokeOpacity="0.45" strokeWidth="1.2" />
          </g>
        );
      case 'headphones':
        return (
          <g>
            <path
              d="M 21 53 C 21 20, 79 20, 79 53"
              fill="none"
              stroke="#1e293b"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <rect x="16" y="46" width="8" height="17" rx="4" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.8" />
            <rect x="76" y="46" width="8" height="17" rx="4" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.8" />
          </g>
        );
      case 'headband':
        return (
          <g>
            {/* Trailing tails */}
            <path d="M 23 39 L 9 34 L 13 43 Z" fill="#dc2626" />
            <path d="M 23 42 L 10 47 L 17 50 Z" fill="#ef4444" />
            {/* Forehead band */}
            <path d="M 24 41 Q 50 35 76 41 L 75 46 Q 50 40 25 46 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="1.2" />
            <rect x="44" y="37.5" width="12" height="5" rx="1.5" fill="#cbd5e1" />
          </g>
        );
      case 'sunglasses':
        return (
          <g>
            <rect x="33" y="46" width="16" height="10" rx="2.5" fill="#020617" stroke="#e2e8f0" strokeWidth="1.4" />
            <rect x="52" y="46" width="16" height="10" rx="2.5" fill="#020617" stroke="#e2e8f0" strokeWidth="1.4" />
            <line x1="49" y1="50" x2="52" y2="50" stroke="#e2e8f0" strokeWidth="1.8" />
            <line x1="36" y1="48" x2="40" y2="54" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.5" />
            <line x1="55" y1="48" x2="59" y2="54" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.5" />
          </g>
        );
      case 'wizard_hat':
        return (
          <g>
            <ellipse cx="50" cy="29" rx="27" ry="5.5" fill="#312e81" stroke="#1e1b4b" strokeWidth="1.8" />
            <path d="M 32 29 L 52 5 L 68 29 Z" fill="#4338ca" stroke="#1e1b4b" strokeWidth="1.8" />
            <path d="M 37 25 L 63 25 L 65 29 L 35 29 Z" fill="#facc15" />
            <polygon points="50,14 52,18 56,18 53,20.5 54,24 50,22 46,24 47,20.5 44,18 48,18" fill="#fef08a" />
          </g>
        );
      case 'crown':
        return (
          <g>
            <path
              d="M 34 29 L 32 14 L 43 22 L 50 10 L 57 22 L 68 14 L 66 29 Z"
              fill="#facc15"
              stroke="#b45309"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="50" cy="23" r="2.2" fill="#ef4444" />
            <circle cx="39" cy="24" r="1.8" fill="#38bdf8" />
            <circle cx="61" cy="24" r="1.8" fill="#38bdf8" />
          </g>
        );
      case 'horns':
        return (
          <g>
            <path
              d="M 33 34 C 24 27, 23 15, 31 11 C 29 19, 34 24, 40 29 Z"
              fill="#f97316"
              stroke="#7c2d12"
              strokeWidth="1.6"
            />
            <path
              d="M 67 34 C 76 27, 77 15, 69 11 C 71 19, 66 24, 60 29 Z"
              fill="#f97316"
              stroke="#7c2d12"
              strokeWidth="1.6"
            />
          </g>
        );
      case 'halo':
        return (
          <g>
            <ellipse
              cx="50"
              cy="14"
              rx="18"
              ry="4.8"
              fill="none"
              stroke="#fde047"
              strokeWidth="3.2"
            />
            <ellipse
              cx="50"
              cy="14"
              rx="18"
              ry="4.8"
              fill="none"
              stroke="#fef9c3"
              strokeWidth="1.2"
            />
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      aria-label={`${skin.name} karakter önizlemesi`}
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="32%" r="68%">
          <stop offset="0%" stopColor={skin.accentColor} />
          <stop offset="48%" stopColor={skin.primaryColor} />
          <stop offset="100%" stopColor={skin.secondaryColor} />
        </radialGradient>
        <linearGradient id={rainbowId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="28%" stopColor="#f59e0b" />
          <stop offset="56%" stopColor="#10b981" />
          <stop offset="80%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="50" cy="86" rx="22" ry="4.5" fill="#000000" fillOpacity="0.35" />

      {/* Main sphere body */}
      <circle
        cx="50"
        cy="54"
        r="27"
        fill={skin.id === 'rainbow' ? `url(#${rainbowId})` : `url(#${gradId})`}
        stroke={skin.secondaryColor}
        strokeWidth="2.5"
      />

      {/* Gloss highlight */}
      <ellipse cx="39" cy="39" rx="7.5" ry="4.2" transform="rotate(-28 39 39)" fill="#ffffff" fillOpacity="0.32" />

      {/* Character Type Eyes & Face */}
      {renderEyes()}

      {/* Equipped Accessory */}
      {renderAccessory()}
    </svg>
  );
};
