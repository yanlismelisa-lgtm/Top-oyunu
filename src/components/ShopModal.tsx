import React, { useState } from 'react';
import {
  Check,
  Coins,
  Disc,
  Palette,
  Sparkles,
  Star,
  Tv,
  User,
  X,
} from 'lucide-react';
import { ACCESSORIES, BALL_SKINS, CHARACTER_TYPES } from '../game/catalog';
import { sound } from '../game/audio';
import { t, UI_THEMES } from '../game/i18n';
import { getSpendableStars } from '../game/storage';
import {
  AccessoryDef,
  AccessoryId,
  BallSkin,
  CharacterType,
  CharacterTypeDef,
  SaveData,
  SkinId,
} from '../game/types';
import { CharacterPreview } from './CharacterPreview';

interface ShopModalProps {
  saveData: SaveData;
  onSelectSkin: (id: SkinId) => void;
  onBuySkin: (skin: BallSkin, method: 'stars' | 'coins') => void;
  onSelectCharType: (id: CharacterType) => void;
  onBuyCharType: (charDef: CharacterTypeDef, method: 'stars' | 'coins') => void;
  onSelectAccessory: (id: AccessoryId) => void;
  onBuyAccessory: (acc: AccessoryDef, method: 'stars' | 'coins') => void;
  onWatchAd: (label: string) => void;
  onOpenWheel: () => void;
  onClose: () => void;
}

type ShopTab = 'skins' | 'types' | 'accessories' | 'ads';

export const ShopModal: React.FC<ShopModalProps> = ({
  saveData,
  onSelectSkin,
  onBuySkin,
  onSelectCharType,
  onBuyCharType,
  onSelectAccessory,
  onBuyAccessory,
  onWatchAd,
  onOpenWheel,
  onClose,
}) => {
  const dict = t(saveData.language);
  const theme = UI_THEMES[saveData.uiTheme];
  const [tab, setTab] = useState<ShopTab>('skins');
  const spendableStars = getSpendableStars(saveData);

  const activeSkin = BALL_SKINS.find((s) => s.id === saveData.selectedSkin) ?? BALL_SKINS[0];
  const activeType =
    CHARACTER_TYPES.find((c) => c.id === saveData.selectedCharType) ?? CHARACTER_TYPES[0];
  const activeAcc =
    ACCESSORIES.find((a) => a.id === saveData.selectedAccessory) ?? ACCESSORIES[0];

  const getSkinName = (s: BallSkin) => dict.catalogNames.skins[s.id]?.name ?? s.name;
  const getSkinDesc = (s: BallSkin) => dict.catalogNames.skins[s.id]?.desc ?? s.description;
  const getTypeName = (c: CharacterTypeDef) => dict.catalogNames.charTypes[c.id]?.name ?? c.name;
  const getTypeDesc = (c: CharacterTypeDef) => dict.catalogNames.charTypes[c.id]?.desc ?? c.description;
  const getAccName = (a: AccessoryDef) => dict.catalogNames.accessories[a.id]?.name ?? a.name;
  const getAccDesc = (a: AccessoryDef) => dict.catalogNames.accessories[a.id]?.desc ?? a.description;

  const adSkins = BALL_SKINS.filter((s) => s.requiredAds);
  const adTypes = CHARACTER_TYPES.filter((c) => c.requiredAds);
  const adAccessories = ACCESSORIES.filter((a) => a.requiredAds);

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white font-display">{dict.shop.title}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{dict.shop.subtitle}</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold tabular-nums">
            <span className="flex items-center gap-1.5 text-amber-300 font-mono-tabular">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              {spendableStars} {dict.shop.stars}
            </span>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <span className="flex items-center gap-1.5 text-amber-200 font-mono-tabular">
              <Coins className="w-4 h-4 text-amber-400" />
              {saveData.coins} {dict.shop.coins}
            </span>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <span className="flex items-center gap-1.5 text-sky-300 font-mono-tabular">
              <Tv className="w-4 h-4 text-sky-400" />
              {saveData.adsWatched} {dict.shop.ads}
            </span>
            <button
              onClick={onClose}
              aria-label="Close"
              className="ml-2 p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Character Loadout Strip */}
        <div className="px-6 py-3.5 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
              <CharacterPreview
                skinId={saveData.selectedSkin}
                charType={saveData.selectedCharType}
                accessoryId={saveData.selectedAccessory}
                size={60}
              />
            </div>
            <div className="text-xs space-y-0.5">
              <div className="text-slate-400">{dict.shop.activeHero}</div>
              <div className="text-sm font-bold text-white font-display">
                {getTypeName(activeType)} · {getSkinName(activeSkin)}
              </div>
              <div className="text-slate-400">
                {dict.shop.accessoryLabel}: {getAccName(activeAcc)}
              </div>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setTab('skins')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                tab === 'skins'
                  ? `${theme.accentBg} text-white`
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              {dict.shop.tabs.skins}
            </button>
            <button
              onClick={() => setTab('types')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                tab === 'types'
                  ? `${theme.accentBg} text-white`
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              {dict.shop.tabs.types}
            </button>
            <button
              onClick={() => setTab('accessories')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                tab === 'accessories'
                  ? `${theme.accentBg} text-white`
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {dict.shop.tabs.accessories}
            </button>
            <button
              onClick={() => setTab('ads')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                tab === 'ads'
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-800 text-sky-300 hover:bg-slate-700'
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              {dict.shop.tabs.ads}
            </button>
          </div>
        </div>

        {/* Scrollable Grid */}
        <div
          key={tab}
          className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 tab-content-enter"
        >
          {tab === 'skins' &&
            BALL_SKINS.map((skin) => {
              const unlocked = saveData.unlockedSkins.includes(skin.id);
              const selected = saveData.selectedSkin === skin.id;
              const canStar = spendableStars >= skin.costStars;
              const canCoin = saveData.coins >= skin.costCoins;

              return (
                <div
                  key={skin.id}
                  className={`p-4 rounded-xl border flex flex-col justify-between transition-colors ${
                    selected
                      ? 'bg-slate-800/80 border-amber-400/70'
                      : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                        <CharacterPreview
                          skinId={skin.id}
                          charType={saveData.selectedCharType}
                          accessoryId={saveData.selectedAccessory}
                          size={58}
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-white truncate">{getSkinName(skin)}</h3>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{getSkinDesc(skin)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col gap-2">
                    {unlocked ? (
                      <button
                        onClick={() => {
                          sound.switchToggle();
                          onSelectSkin(skin.id);
                        }}
                        className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                          selected
                            ? `${theme.accentBg} text-white`
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                        {selected ? dict.shop.using : dict.shop.equip}
                      </button>
                    ) : skin.wheelOnly ? (
                      <button
                        onClick={() => {
                          onClose();
                          onOpenWheel();
                        }}
                        className="w-full py-2 px-3 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Disc className="w-3.5 h-3.5" />
                        {dict.shop.wheelOnly}
                      </button>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            disabled={!canStar}
                            onClick={() => {
                              sound.buy();
                              onBuySkin(skin, 'stars');
                            }}
                            className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors font-mono-tabular ${
                              canStar
                                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                : 'bg-slate-800/80 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                            {skin.costStars} {dict.shop.stars}
                          </button>
                          <button
                            disabled={!canCoin}
                            onClick={() => {
                              sound.buy();
                              onBuySkin(skin, 'coins');
                            }}
                            className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors font-mono-tabular ${
                              canCoin
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                : 'bg-slate-800/80 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Coins className="w-3.5 h-3.5" />
                            {skin.costCoins} {dict.shop.coins}
                          </button>
                        </div>
                        {skin.requiredAds && (
                          <button
                            onClick={() => onWatchAd(getSkinName(skin))}
                            className="w-full py-1.5 px-3 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Tv className="w-3.5 h-3.5" />
                            {dict.shop.watchAdProgress(Math.min(saveData.adsWatched, skin.requiredAds), skin.requiredAds)}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}

          {tab === 'types' &&
            CHARACTER_TYPES.map((charDef) => {
              const unlocked = saveData.unlockedCharTypes.includes(charDef.id);
              const selected = saveData.selectedCharType === charDef.id;
              const canStar = spendableStars >= charDef.costStars;
              const canCoin = saveData.coins >= charDef.costCoins;

              return (
                <div
                  key={charDef.id}
                  className={`p-4 rounded-xl border flex flex-col justify-between transition-colors ${
                    selected
                      ? 'bg-slate-800/80 border-amber-400/70'
                      : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                      <CharacterPreview
                        skinId={saveData.selectedSkin}
                        charType={charDef.id}
                        accessoryId={saveData.selectedAccessory}
                        size={58}
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white truncate">{getTypeName(charDef)}</h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{getTypeDesc(charDef)}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col gap-2">
                    {unlocked ? (
                      <button
                        onClick={() => {
                          sound.switchToggle();
                          onSelectCharType(charDef.id);
                        }}
                        className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                          selected
                            ? `${theme.accentBg} text-white`
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                        {selected ? dict.shop.using : dict.shop.equip}
                      </button>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            disabled={!canStar}
                            onClick={() => {
                              sound.buy();
                              onBuyCharType(charDef, 'stars');
                            }}
                            className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors font-mono-tabular ${
                              canStar
                                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                : 'bg-slate-800/80 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                            {charDef.costStars} {dict.shop.stars}
                          </button>
                          <button
                            disabled={!canCoin}
                            onClick={() => {
                              sound.buy();
                              onBuyCharType(charDef, 'coins');
                            }}
                            className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors font-mono-tabular ${
                              canCoin
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                : 'bg-slate-800/80 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Coins className="w-3.5 h-3.5" />
                            {charDef.costCoins} {dict.shop.coins}
                          </button>
                        </div>
                        {charDef.requiredAds && (
                          <button
                            onClick={() => onWatchAd(getTypeName(charDef))}
                            className="w-full py-1.5 px-3 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Tv className="w-3.5 h-3.5" />
                            {dict.shop.watchAdProgress(Math.min(saveData.adsWatched, charDef.requiredAds), charDef.requiredAds)}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}

          {tab === 'accessories' &&
            ACCESSORIES.map((acc) => {
              const unlocked = saveData.unlockedAccessories.includes(acc.id);
              const selected = saveData.selectedAccessory === acc.id;
              const canStar = spendableStars >= acc.costStars;
              const canCoin = saveData.coins >= acc.costCoins;

              return (
                <div
                  key={acc.id}
                  className={`p-4 rounded-xl border flex flex-col justify-between transition-colors ${
                    selected
                      ? 'bg-slate-800/80 border-amber-400/70'
                      : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                      <CharacterPreview
                        skinId={saveData.selectedSkin}
                        charType={saveData.selectedCharType}
                        accessoryId={acc.id}
                        size={58}
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white truncate">{getAccName(acc)}</h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{getAccDesc(acc)}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col gap-2">
                    {unlocked ? (
                      <button
                        onClick={() => {
                          sound.switchToggle();
                          onSelectAccessory(acc.id);
                        }}
                        className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                          selected
                            ? `${theme.accentBg} text-white`
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                        {selected ? dict.shop.using : dict.shop.wear}
                      </button>
                    ) : acc.wheelOnly ? (
                      <button
                        onClick={() => {
                          onClose();
                          onOpenWheel();
                        }}
                        className="w-full py-2 px-3 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Disc className="w-3.5 h-3.5" />
                        {dict.shop.wheelOnly}
                      </button>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            disabled={!canStar}
                            onClick={() => {
                              sound.buy();
                              onBuyAccessory(acc, 'stars');
                            }}
                            className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors font-mono-tabular ${
                              canStar
                                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                : 'bg-slate-800/80 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                            {acc.costStars} {dict.shop.stars}
                          </button>
                          <button
                            disabled={!canCoin}
                            onClick={() => {
                              sound.buy();
                              onBuyAccessory(acc, 'coins');
                            }}
                            className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors font-mono-tabular ${
                              canCoin
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                : 'bg-slate-800/80 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Coins className="w-3.5 h-3.5" />
                            {acc.costCoins} {dict.shop.coins}
                          </button>
                        </div>
                        {acc.requiredAds && (
                          <button
                            onClick={() => onWatchAd(getAccName(acc))}
                            className="w-full py-1.5 px-3 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Tv className="w-3.5 h-3.5" />
                            {dict.shop.watchAdProgress(Math.min(saveData.adsWatched, acc.requiredAds), acc.requiredAds)}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}

          {tab === 'ads' && (
            <>
              <div className="sm:col-span-2 lg:col-span-3 p-4 rounded-xl bg-sky-950/35 border border-sky-800/50 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-white">{dict.shop.adBannerTitle}</h3>
                  <p className="text-xs text-slate-300 mt-0.5">{dict.shop.adBannerDesc}</p>
                </div>
                <button
                  onClick={() => onWatchAd(dict.adModal.adProgressTitle)}
                  className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-bold text-white flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <Tv className="w-4 h-4" />
                  {dict.shop.watchAdNow}
                </button>
              </div>

              {[
                ...adAccessories.map((item) => ({
                  kind: 'accessory' as const,
                  id: item.id,
                  name: getAccName(item),
                  req: item.requiredAds ?? 1,
                  unlocked: saveData.unlockedAccessories.includes(item.id),
                  preview: (
                    <CharacterPreview
                      skinId={saveData.selectedSkin}
                      charType={saveData.selectedCharType}
                      accessoryId={item.id}
                      size={58}
                    />
                  ),
                })),
                ...adSkins.map((item) => ({
                  kind: 'skin' as const,
                  id: item.id,
                  name: getSkinName(item),
                  req: item.requiredAds ?? 1,
                  unlocked: saveData.unlockedSkins.includes(item.id),
                  preview: (
                    <CharacterPreview
                      skinId={item.id}
                      charType={saveData.selectedCharType}
                      accessoryId={saveData.selectedAccessory}
                      size={58}
                    />
                  ),
                })),
                ...adTypes.map((item) => ({
                  kind: 'charType' as const,
                  id: item.id,
                  name: getTypeName(item),
                  req: item.requiredAds ?? 1,
                  unlocked: saveData.unlockedCharTypes.includes(item.id),
                  preview: (
                    <CharacterPreview
                      skinId={saveData.selectedSkin}
                      charType={item.id}
                      accessoryId={saveData.selectedAccessory}
                      size={58}
                    />
                  ),
                })),
              ].map((entry) => {
                const count = Math.min(saveData.adsWatched, entry.req);
                const pct = Math.min(100, (count / entry.req) * 100);
                return (
                  <div
                    key={`${entry.kind}-${entry.id}`}
                    className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 flex flex-col justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                        {entry.preview}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-white truncate">{entry.name}</div>
                        <div className="text-xs text-slate-400 mt-1 font-mono-tabular">
                          {dict.shop.progress(count, entry.req)}
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-2">
                          <div className="h-full bg-sky-500 transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>

                    <div className="mt-4">
                      {entry.unlocked ? (
                        <button
                          onClick={() => {
                            sound.switchToggle();
                            if (entry.kind === 'skin') onSelectSkin(entry.id as SkinId);
                            if (entry.kind === 'charType') onSelectCharType(entry.id as CharacterType);
                            if (entry.kind === 'accessory') onSelectAccessory(entry.id as AccessoryId);
                          }}
                          className="w-full py-2 px-3 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" />
                          {dict.shop.unlockedUse}
                        </button>
                      ) : (
                        <button
                          onClick={() => onWatchAd(entry.name)}
                          className="w-full py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Tv className="w-3.5 h-3.5" />
                          {dict.shop.watchAdProgress(count, entry.req)}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

