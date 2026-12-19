import storyBeginningImg from '../assets/images/story_beginning_raid_1797507335101.jpg';
import storyMiddleImg from '../assets/images/story_middle_clues_1797507335495.jpg';
import storyEndingImg from '../assets/images/story_ending_rescue_1797507336751.jpg';
import { Language } from './types';

export type StoryMilestoneId = 'beginning' | 'middle' | 'ending';

export interface StorySceneText {
  badge: string;
  title: string;
  caption: string;
  cta: string;
}

export interface StorySceneBundle {
  sectionTitle: string;
  sectionSub: string;
  scenes: Record<StoryMilestoneId, StorySceneText>;
}

export const STORY_IMAGES: Record<StoryMilestoneId, string> = {
  beginning: storyBeginningImg,
  middle: storyMiddleImg,
  ending: storyEndingImg,
};

export const STORY_SCENES_I18N: Record<Language, StorySceneBundle> = {
  tr: {
    sectionTitle: 'Hikaye Yolculuğu: Başlangıç · Orta · Son',
    sectionSub: 'Çiftçimizin köy saldırısından büyük zafere uzanan 3 bölümlük resimli destanı',
    scenes: {
      beginning: {
        badge: 'BAŞLANGIÇ · BÖLÜM 1',
        title: 'Köy Baskını ve Yola Çıkış',
        caption:
          'Alacakaranlıkta gölge akıncılar köye saldırıp çocukları ormana kaçırdı. Ağzında saman dalı, elinde çapasıyla çiftçimiz izlerin peşine düşüyor!',
        cta: 'Maceraya Başla',
      },
      middle: {
        badge: 'ORTA · BÖLÜM 21',
        title: 'Kayıp İpuçları ve Yol Ayrımı',
        caption:
          'Yolun yarısında kristal madenler ile rüzgarlı gökyüzü arasında altın parşömen ipuçları birleşiyor. Lav kalesindeki son durağa adım adım yaklaşıyoruz!',
        cta: 'Yola Devam Et',
      },
      ending: {
        badge: 'SON · BÖLÜM 40 ZAFERİ',
        title: 'Büyük Kurtuluş ve Şafak Kutlaması',
        caption:
          'Lav Lordu yenildi! Köyün bütün çocukları özgürlüğüne kavuştu ve güneş altın çayırların üzerinde umutla yeniden doğdu.',
        cta: 'Kutlamayı Tamamla',
      },
    },
  },
  en: {
    sectionTitle: 'Story Journey: Beginning · Middle · Finale',
    sectionSub: "Follow the farmer's three illustrated milestones from the village raid to the final rescue",
    scenes: {
      beginning: {
        badge: 'BEGINNING · LEVEL 1',
        title: 'The Village Raid',
        caption:
          'At dusk, shadow raiders stormed the quiet meadow village and vanished with the children. With straw in mouth and courage in heart, our farmer sets out!',
        cta: 'Begin the Rescue',
      },
      middle: {
        badge: 'MIDDLE · LEVEL 21',
        title: 'Crossroads of Clues',
        caption:
          'Halfway across the realm, glowing parchment clues reveal the path uniting crystal caves, sky islands, and ocean tides toward the lava citadel.',
        cta: 'Continue Journey',
      },
      ending: {
        badge: 'FINALE · LEVEL 40 VICTORY',
        title: 'Children Rescued at Sunrise',
        caption:
          'With the Lava Overlord defeated, every village child returns home safe under a golden sunrise across the blooming meadows!',
        cta: 'Celebrate Victory',
      },
    },
  },
  es: {
    sectionTitle: 'Historia: Inicio · Mitad · Final',
    sectionSub: 'Las tres escenas ilustradas del rescate desde la aldea hasta la fortaleza volcánica',
    scenes: {
      beginning: {
        badge: 'INICIO · NIVEL 1',
        title: 'Asalto a la Aldea',
        caption:
          'Al anochecer, invasores sombríos raptaron a los niños. Nuestro valiente granjero parte siguiendo sus huellas.',
        cta: 'Comenzar Aventura',
      },
      middle: {
        badge: 'MITAD · NIVEL 21',
        title: 'Cruce de Pistas',
        caption:
          'A mitad del camino, los pergaminos dorados revelan el rastro entre minas de cristal y cielos abiertos.',
        cta: 'Seguir Adelante',
      },
      ending: {
        badge: 'FINAL · NIVEL 40',
        title: 'El Gran Rescate',
        caption:
          'Derrotado el Señor de la Lava, los niños regresan sanos bajo un amanecer dorado sobre la pradera.',
        cta: 'Celebrar Victoria',
      },
    },
  },
  pt: {
    sectionTitle: 'História: Início · Meio · Fim',
    sectionSub: 'Os três momentos ilustrados da jornada do fazendeiro para salvar as crianças',
    scenes: {
      beginning: {
        badge: 'INÍCIO · FASE 1',
        title: 'Ataque à Vila',
        caption:
          'Ao entardecer, sombras invadiram a vila e levaram as crianças. Nosso fazendeiro parte imediatamente para o resgate!',
        cta: 'Iniciar Resgate',
      },
      middle: {
        badge: 'MEIO · FASE 21',
        title: 'Encruzilhada das Pistas',
        caption:
          'Na metade da jornada, pergaminhos brilhantes apontam o caminho até a distante cidadela vulcânica.',
        cta: 'Continuar Jornada',
      },
      ending: {
        badge: 'FIM · FASE 40',
        title: 'Crianças Salvas ao Amanhecer',
        caption:
          'O chefe de lava foi vencido e todas as crianças comemoram livres sob o sol dourado da campina.',
        cta: 'Celebrar Vitória',
      },
    },
  },
  fr: {
    sectionTitle: 'Histoire : Début · Milieu · Fin',
    sectionSub: 'Les trois scènes illustrées du sauvetage des enfants du village',
    scenes: {
      beginning: {
        badge: 'DÉBUT · NIVEAU 1',
        title: "L'Attaque du Village",
        caption:
          'Au crépuscule, des pillards de l’ombre ont enlevé les enfants. Notre fermier courageux se lance sur leurs traces !',
        cta: "Commencer l'Aventure",
      },
      middle: {
        badge: 'MILIEU · NIVEAU 21',
        title: 'Croisée des Indices',
        caption:
          'À mi-chemin, les parchemins lumineux unissent les indices entre cavernes de cristal et îles célestes.',
        cta: 'Continuer le Voyage',
      },
      ending: {
        badge: 'FIN · NIVEAU 40',
        title: 'Les Retrouvailles de l’Aube',
        caption:
          'Le Seigneur de Lave est vaincu et tous les enfants retrouvent la prairie fleurie sous le soleil levant !',
        cta: 'Célébrer la Victoire',
      },
    },
  },
  de: {
    sectionTitle: 'Geschichte: Anfang · Mitte · Ende',
    sectionSub: 'Die drei illustrierten Meilensteine von der Dorfrettung bis zum Finale',
    scenes: {
      beginning: {
        badge: 'ANFANG · LEVEL 1',
        title: 'Überfall auf das Dorf',
        caption:
          'In der Dämmerung entführten Schattenräuber die Dorfkinder. Unser tapferer Bauer macht sich sofort auf den Weg!',
        cta: 'Abenteuer Starten',
      },
      middle: {
        badge: 'MITTE · LEVEL 21',
        title: 'Kreuzung der Hinweise',
        caption:
          'Auf halbem Weg zeigen leuchtende Schriftrollen die Spur zwischen Kristallminen und Himmelsinseln.',
        cta: 'Weiterreisen',
      },
      ending: {
        badge: 'ENDE · LEVEL 40',
        title: 'Rettung im Morgenrot',
        caption:
          'Der Lava-Fürst ist besiegt und alle Kinder jubeln frei unter der goldenen Morgensonne.',
        cta: 'Sieg Feiern',
      },
    },
  },
  ru: {
    sectionTitle: 'История: Начало · Середина · Финал',
    sectionSub: 'Три иллюстрированных главы спасения детей от нападения на деревню до победы',
    scenes: {
      beginning: {
        badge: 'НАЧАЛО · УРОВЕНЬ 1',
        title: 'Нападение на деревню',
        caption:
          'На закате теневые захватчики похитили детей. Отважный фермер с соломинкой отправляется по следу!',
        cta: 'Начать спасение',
      },
      middle: {
        badge: 'СЕРЕДИНА · УРОВЕНЬ 21',
        title: 'Перекрёсток подсказок',
        caption:
          'На полпути сияющий свиток указывает дорогу от хрустальных пещер и небесных островов к вулкану.',
        cta: 'Продолжить путь',
      },
      ending: {
        badge: 'ФИНАЛ · УРОВЕНЬ 40',
        title: 'Рассвет спасения',
        caption:
          'Повелитель лавы повержен, а спасённые дети снова радуются рассвету на цветущем лугу!',
        cta: 'Отпраздновать победу',
      },
    },
  },
  ar: {
    sectionTitle: 'رحلة القصة: البداية · المنتصف · النهاية',
    sectionSub: 'ثلاث لوحات مصورة تروي مغامرة المزارع من الهجوم على القرية حتى إنقاذ الأطفال',
    scenes: {
      beginning: {
        badge: 'البداية · المرحلة 1',
        title: 'الهجوم على القرية',
        caption:
          'عند الغسق هاجمت كائنات الظل القرية وخطفوا الأطفال، فينطلق المزارع الشجاع في أثرهم فوراً.',
        cta: 'ابدأ المغامرة',
      },
      middle: {
        badge: 'المنتصف · المرحلة 21',
        title: 'مفترق الأدلة',
        caption:
          'في منتصف الطريق تكشف اللفافة المضيئة المسار نحو قلعة الحمم البركانية.',
        cta: 'واصل الرحلة',
      },
      ending: {
        badge: 'النهاية · فوز المرحلة 40',
        title: 'فجر الإنقاذ والاحتفال',
        caption:
          'هُزم زعيم الحمم وعاد أطفال القرية سالمين يحتفلون تحت شمس الصباح الذهبية!',
        cta: 'الاحتفال بالنصر',
      },
    },
  },
  ja: {
    sectionTitle: '物語の記録：序章・中盤・エンディング',
    sectionSub: '村の襲撃から子どもたちを救い出すまでの3つのイラストシーン',
    scenes: {
      beginning: {
        badge: '序章 · STAGE 1',
        title: '村の襲撃と旅立ち',
        caption:
          '夕暮れ時、影の軍団が村の子どもたちを連れ去った。麦わら帽子の勇敢な農夫が救出へ向かう！',
        cta: '冒険を始める',
      },
      middle: {
        badge: '中盤 · STAGE 21',
        title: '手がかりの交差点',
        caption:
          '旅の折り返し地点。輝く羊皮紙が水晶の洞窟と空の彼方の溶岩城塞への道を示す。',
        cta: '旅を続ける',
      },
      ending: {
        badge: '完結 · STAGE 40 クリア',
        title: '夜明けの大救出',
        caption:
          '溶岩の魔王を打ち倒し、救われた子どもたちと黄金の朝日のもとで喜びを分かち合う！',
        cta: '勝利を祝う',
      },
    },
  },
  zh: {
    sectionTitle: '故事画卷：开端 · 中章 · 结局',
    sectionSub: '从村庄遇袭到救回所有孩子的三幅剧情插画',
    scenes: {
      beginning: {
        badge: '开端 · 第 1 关',
        title: '村庄遇袭与启程',
        caption:
          '黄昏时分暗影军团掠走了村里的孩子，嘴叼麦秆的勇敢农夫立刻踏上追寻之路！',
        cta: '开始营救',
      },
      middle: {
        badge: '中章 · 第 21 关',
        title: '线索交汇之途',
        caption:
          '旅程过半，闪耀的线索卷轴指引农夫穿越水晶矿洞与云端，直指远方的熔岩城堡。',
        cta: '继续前行',
      },
      ending: {
        badge: '结局 · 第 40 关胜利',
        title: '黎明重逢与欢庆',
        caption:
          '熔岩领主终于被击败，孩子们重获自由，在金色朝阳与花海中欢呼庆贺！',
        cta: '欢庆胜利',
      },
    },
  },
};

const SEEN_KEY = 'farmer_bounce_seen_story_v1';

export function hasSeenStoryScene(id: StoryMilestoneId): boolean {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    if (!raw) return false;
    const arr = JSON.parse(raw);
    return Array.isArray(arr) && arr.includes(id);
  } catch {
    return false;
  }
}

export function markStorySceneSeen(id: StoryMilestoneId): void {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    const arr: string[] = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(arr)) {
      localStorage.setItem(SEEN_KEY, JSON.stringify([id]));
      return;
    }
    if (!arr.includes(id)) {
      arr.push(id);
      localStorage.setItem(SEEN_KEY, JSON.stringify(arr));
    }
  } catch {
    // ignore storage errors
  }
}
