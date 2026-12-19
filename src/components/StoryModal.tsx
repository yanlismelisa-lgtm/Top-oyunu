import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Crown, ScrollText, X } from 'lucide-react';
import { t, UI_THEMES } from '../game/i18n';
import { BUILTIN_LEVELS } from '../game/levels';
import { STORY_IMAGES, STORY_SCENES_I18N, StoryMilestoneId } from '../game/storyScenes';
import { SaveData } from '../game/types';

interface StoryModalProps {
  saveData: SaveData;
  initialChapterIndex?: number;
  onPlayWorld: (worldIndex: number) => void;
  onClose: () => void;
}

function worldToMilestone(worldIndex: number): StoryMilestoneId {
  if (worldIndex <= 2) return 'beginning';
  if (worldIndex <= 4) return 'middle';
  return 'ending';
}

export const StoryModal: React.FC<StoryModalProps> = ({
  saveData,
  initialChapterIndex = 0,
  onPlayWorld,
  onClose,
}) => {
  const dict = t(saveData.language);
  const theme = UI_THEMES[saveData.uiTheme];
  const [selectedIdx, setSelectedIdx] = useState(initialChapterIndex);

  useEffect(() => {
    setSelectedIdx(initialChapterIndex);
  }, [initialChapterIndex]);

  const chapters = dict.story.chapters;
  const chapter = chapters[selectedIdx] ?? chapters[0];
  const milestone = worldToMilestone(chapter.worldIndex);
  const storyBundle = STORY_SCENES_I18N[saveData.language] ?? STORY_SCENES_I18N.en;
  const sceneText = storyBundle.scenes[milestone];

  const isWorldReached = (worldIndex: number) => {
    if (saveData.allUnlocked || worldIndex === 1) return true;
    const firstLevel = BUILTIN_LEVELS.find((l) => l.worldIndex === worldIndex);
    return firstLevel ? Boolean(saveData.levelProgress[firstLevel.id]?.unlocked) : false;
  };

  const isWorldCompleted = (worldIndex: number) => {
    const worldLvls = BUILTIN_LEVELS.filter((l) => l.worldIndex === worldIndex);
    return worldLvls.length > 0 && worldLvls.every((l) => saveData.levelProgress[l.id]?.completed);
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white font-display flex items-center gap-2">
              <BookOpen className={`w-5 h-5 ${theme.accentText}`} />
              {dict.story.title}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">{dict.story.subtitle}</p>
            <p className="text-[11px] font-semibold text-amber-300 mt-1 font-mono-tabular">
              {dict.story.clueStatus(saveData.cluesFound ?? 0, saveData.rescuedKids ?? 0)}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12">
          {/* Chapter List */}
          <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-slate-800 p-4 space-y-2 bg-slate-950/40">
            {chapters.map((ch, idx) => {
              const active = idx === selectedIdx;
              const completed = isWorldCompleted(ch.worldIndex);
              return (
                <button
                  key={ch.worldIndex}
                  onClick={() => setSelectedIdx(idx)}
                  className={`w-full text-left p-3 rounded-xl border transition-colors flex items-center justify-between gap-2 ${
                    active
                      ? `${theme.accentBg} border-transparent text-white`
                      : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="min-w-0">
                    <div className={`text-[11px] font-mono-tabular ${active ? 'text-white/80' : 'text-slate-400'}`}>
                      {ch.range}
                    </div>
                    <div className="text-xs font-bold truncate mt-0.5">{ch.title}</div>
                  </div>
                  {completed && (
                    <CheckCircle2 className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-emerald-400'}`} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Chapter Content with Illustrated Story Art */}
          <div
            key={chapter.worldIndex}
            className="md:col-span-7 p-6 flex flex-col justify-between gap-5 tab-content-enter"
          >
            <div>
              <div className="mb-4 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 relative aspect-video shadow-lg">
                <img
                  src={STORY_IMAGES[milestone]}
                  alt={sceneText.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-slate-950/85 border border-amber-400/40 text-[10px] font-bold tracking-wide text-amber-300">
                  {sceneText.badge}
                </span>
              </div>

              <div className="text-xs font-semibold text-amber-400 font-mono-tabular">
                {chapter.range} · Boss: {chapter.bossName}
              </div>
              <h3 className="text-2xl font-bold text-white font-display mt-1.5">{chapter.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed mt-3">{chapter.summary}</p>

              <div className="mt-4 p-4 rounded-xl bg-amber-950/25 border border-amber-500/30 flex items-start gap-3 text-xs text-amber-200">
                <ScrollText className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>{chapter.clueHint}</div>
              </div>

              <div className="mt-3 p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-3 text-xs text-slate-300">
                <Crown className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <span className="font-semibold text-white">{dict.story.worldGoal}:</span> {chapter.bossName}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <span className="text-xs text-slate-400">
                {isWorldReached(chapter.worldIndex) ? dict.story.reached : dict.story.locked}
              </span>
              <button
                onClick={() => {
                  onClose();
                  onPlayWorld(chapter.worldIndex);
                }}
                className={`px-4 py-2 rounded-xl ${theme.accentBg} ${theme.accentHover} text-xs font-bold text-white transition-colors`}
              >
                {dict.story.goWorld}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
