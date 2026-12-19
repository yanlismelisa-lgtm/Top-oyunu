import React, { useEffect, useState } from 'react';
import { Download, Share, ShieldCheck, Smartphone, WifiOff, X } from 'lucide-react';
import { t, ThemePalette } from '../game/i18n';
import { Language } from '../game/types';
import { AnimatedModal } from './TransitionShell';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true
    );
  });

  const isIOS =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as unknown as { MSStream?: unknown }).MSStream;

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    return outcome === 'accepted';
  };

  return {
    canPromptInstall: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export const PWAInstallButton: React.FC<{ language: Language; theme: ThemePalette }> = ({
  language,
  theme,
}) => {
  const { canPromptInstall, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const dict = t(language);

  if (isInstalled) return null;
  if (!canPromptInstall && !isIOS) return null;

  return (
    <>
      <button
        onClick={() => (canPromptInstall ? install() : setShowIOSGuide(true))}
        className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-100 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
      >
        <Download className={`w-3.5 h-3.5 ${theme.accentText}`} />
        <span className="hidden sm:inline">
          {canPromptInstall ? dict.pwa.installApp : dict.pwa.installIOS}
        </span>
      </button>

      <AnimatedModal open={showIOSGuide}>
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-sky-400" />
                {dict.pwa.iosTitle}
              </h3>
              <button
                onClick={() => setShowIOSGuide(false)}
                aria-label={dict.pwa.close}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
              <li className="flex items-start gap-2">
                <Share className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>1. {dict.pwa.iosStep1}</span>
              </li>
              <li className="flex items-start gap-2">
                <Download className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>2. {dict.pwa.iosStep2}</span>
              </li>
            </ol>
            <button
              onClick={() => setShowIOSGuide(false)}
              className={`mt-5 w-full py-2.5 rounded-xl ${theme.accentBg} ${theme.accentHover} text-xs font-bold text-white transition-colors`}
            >
              {dict.pwa.close}
            </button>
          </div>
        </div>
      </AnimatedModal>
    </>
  );
};

export const OfflineIndicator: React.FC<{ language: Language }> = ({ language }) => {
  const [offline, setOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const dict = t(language);

  useEffect(() => {
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-amber-950/95 border border-amber-500/50 text-amber-200 text-xs font-semibold flex items-center gap-2 shadow-xl">
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span>{dict.pwa.offlineBadge}</span>
    </div>
  );
};

export const StorePrivacyModal: React.FC<{
  language: Language;
  theme: ThemePalette;
  onClose: () => void;
}> = ({ language, theme, onClose }) => {
  const dict = t(language);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            {dict.storeFooter.privacyTitle}
          </h3>
          <button
            onClick={onClose}
            aria-label={dict.pwa.close}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">{dict.storeFooter.privacyBody}</p>
        <button
          onClick={onClose}
          className={`mt-5 w-full py-2.5 rounded-xl ${theme.accentBg} ${theme.accentHover} text-xs font-bold text-white transition-colors`}
        >
          {dict.pwa.close}
        </button>
      </div>
    </div>
  );
};
