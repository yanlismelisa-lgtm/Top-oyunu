import React, { useRef, useState } from 'react';
import { Disc, KeyRound, Sparkles, Tv, X } from 'lucide-react';
import { WHEEL_SLICES, WheelSlice } from '../game/catalog';
import { sound } from '../game/audio';
import { t } from '../game/i18n';
import { SaveData } from '../game/types';

interface WheelModalProps {
  saveData: SaveData;
  onSpinWithKey: () => void;
  onWatchAdForSpin: (triggerFreeSpin: () => void) => void;
  onClaimSlice: (slice: WheelSlice) => { summary: string };
  onClose: () => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    r,
    r,
    0,
    largeArc,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

export const WheelModal: React.FC<WheelModalProps> = ({
  saveData,
  onSpinWithKey,
  onWatchAdForSpin,
  onClaimSlice,
  onClose,
}) => {
  const dict = t(saveData.language);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [wonText, setWonText] = useState<string | null>(null);
  const rotRef = useRef(0);

  const sliceAngle = 360 / WHEEL_SLICES.length;

  const startSpin = (useKey: boolean) => {
    if (spinning) return;
    if (useKey && saveData.keys < 1) return;

    if (useKey) {
      onSpinWithKey();
    }

    setWonText(null);
    setSpinning(true);

    const targetIndex = Math.floor(Math.random() * WHEEL_SLICES.length);
    const sliceCenter = targetIndex * sliceAngle + sliceAngle / 2;
    // Wheel clockwise rotation needed so sliceCenter lands at top pointer (0 deg)
    const desiredMod = (360 - sliceCenter + 360) % 360;
    const currentMod = rotRef.current % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const extraSpins = 360 * 5;
    const jitter = (Math.random() - 0.5) * (sliceAngle * 0.45);
    const nextRotation = rotRef.current + extraSpins + deltaMod + jitter;
    rotRef.current = nextRotation;
    setRotation(nextRotation);

    // Play subtle tick sounds during spin
    let ticks = 0;
    const tickInterval = window.setInterval(() => {
      ticks += 1;
      sound.wheelTick();
      if (ticks >= 16) {
        clearInterval(tickInterval);
      }
    }, 220);

    window.setTimeout(() => {
      clearInterval(tickInterval);
      sound.wheelWin();
      const wonSlice = WHEEL_SLICES[targetIndex];
      const res = onClaimSlice(wonSlice);
      setWonText(res.summary);
      setSpinning(false);
    }, 4100);
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white font-display flex items-center gap-2">
              <Disc className="w-5 h-5 text-amber-400" />
              {dict.wheel.title}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">{dict.wheel.subtitle}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-sm font-bold text-amber-300 font-mono-tabular">
              <KeyRound className="w-4 h-4 text-amber-400" />
              {dict.wheel.keys(saveData.keys)}
            </div>
            <button
              onClick={onClose}
              disabled={spinning}
              aria-label="Close"
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white disabled:opacity-40 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 flex flex-col md:flex-row items-center gap-8">
          {/* Wheel Graphic */}
          <div className="relative w-72 h-72 shrink-0 flex items-center justify-center">
            {/* Pointer Triangle */}
            <div
              className="absolute -top-2 left-1/2 -translate-x-1/2 z-20"
              aria-hidden="true"
            >
              <svg width="28" height="24" viewBox="0 0 28 24">
                <polygon
                  points="14,22 2,2 26,2"
                  fill="#facc15"
                  stroke="#0f172a"
                  strokeWidth="2.5"
                />
              </svg>
            </div>

            <div
              className="w-full h-full"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: spinning ? 'transform 4s cubic-bezier(0.12, 0.85, 0.18, 1)' : 'none',
              }}
            >
              <svg viewBox="0 0 240 240" className="w-full h-full drop-shadow-2xl">
                <circle cx="120" cy="120" r="116" fill="#0f172a" stroke="#facc15" strokeWidth="4" />
                {WHEEL_SLICES.map((s, idx) => {
                  const start = idx * sliceAngle;
                  const end = start + sliceAngle;
                  const mid = start + sliceAngle / 2;
                  const textPos = polarToCartesian(120, 120, 72, mid);
                  const sliceLabel = dict.catalogNames.wheelSlices[s.id] ?? s.label;
                  const sliceFontSize = sliceLabel.length > 13 ? 7 : sliceLabel.length > 10 ? 7.6 : 8.5;
                  return (
                    <g key={s.id}>
                      <path
                        d={describeSlice(120, 120, 111, start, end)}
                        fill={s.color}
                        stroke="#0f172a"
                        strokeWidth="2"
                      />
                      <text
                        x={textPos.x}
                        y={textPos.y}
                        fill="#ffffff"
                        fontSize={sliceFontSize}
                        fontWeight="700"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${mid - 90}, ${textPos.x}, ${textPos.y})`}
                      >
                        {sliceLabel}
                      </text>
                    </g>
                  );
                })}
                <circle cx="120" cy="120" r="18" fill="#0f172a" stroke="#facc15" strokeWidth="3" />
                <circle cx="120" cy="120" r="6" fill="#facc15" />
              </svg>
            </div>
          </div>

          {/* Controls & Outcome */}
          <div className="flex-1 w-full flex flex-col gap-4">
            {wonText ? (
              <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-center">
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-300">
                  <Sparkles className="w-4 h-4" />
                  {dict.wheel.congrats}
                </div>
                <p className="text-base font-bold text-white mt-1 font-display">{wonText}</p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                {dict.wheel.info}
              </div>
            )}

            <button
              disabled={spinning || saveData.keys < 1}
              onClick={() => startSpin(true)}
              className={`w-full py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                saveData.keys >= 1 && !spinning
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              {spinning
                ? dict.wheel.spinning
                : saveData.keys >= 1
                ? dict.wheel.spinWithKey
                : dict.wheel.noKey}
            </button>

            <button
              disabled={spinning}
              onClick={() => onWatchAdForSpin(() => startSpin(false))}
              className="w-full py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Tv className="w-4 h-4" />
              {dict.wheel.watchAdFree}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
