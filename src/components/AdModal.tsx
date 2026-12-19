import React, { useEffect, useState } from 'react';
import { PlayCircle, Sparkles, Tv, X } from 'lucide-react';
import { sound } from '../game/audio';
import { t } from '../game/i18n';
import { Language } from '../game/types';

interface AdModalProps {
  language: Language;
  title: string;
  rewardLabel: string;
  onComplete: () => void;
  onCancel: () => void;
}

const AD_DURATION = 5;

export const AdModal: React.FC<AdModalProps> = ({
  language,
  title,
  rewardLabel,
  onComplete,
  onCancel,
}) => {
  const dict = t(language);
  const [secondsLeft, setSecondsLeft] = useState(AD_DURATION);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const progress = ((AD_DURATION - secondsLeft) / AD_DURATION) * 100;
  const ready = secondsLeft === 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
            <Tv className="w-4 h-4" />
            {dict.adModal.brand}
          </div>
          <button
            onClick={onCancel}
            aria-label={dict.adModal.cancel}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 text-center">
          <div className="w-full h-44 rounded-xl bg-gradient-to-br from-indigo-950 via-slate-900 to-rose-950 border border-slate-800 flex flex-col items-center justify-center p-5 relative overflow-hidden">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300 mb-3">
              {ready ? <Sparkles className="w-7 h-7" /> : <PlayCircle className="w-7 h-7" />}
            </div>
            <h3 className="text-base font-bold text-white font-display">{title}</h3>
            <p className="text-xs text-slate-300 mt-1">
              {dict.adModal.reward} <span className="text-amber-300 font-semibold">{rewardLabel}</span>
            </p>
            <div className="mt-4 w-full max-w-xs">
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-2 font-mono-tabular">
                {ready ? dict.adModal.ready : dict.adModal.waitMsg(secondsLeft)}
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              onClick={onCancel}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition-colors"
            >
              {dict.adModal.cancel}
            </button>
            <button
              disabled={!ready}
              onClick={() => {
                sound.buy();
                onComplete();
              }}
              className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-bold transition-colors ${
                ready
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              {ready ? dict.adModal.claim : dict.adModal.waiting(secondsLeft)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

