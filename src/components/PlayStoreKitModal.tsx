import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Film,
  Image as ImageIcon,
  Play,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import appIconImg from '../assets/images/playstore_app_icon_1797506949639.jpg';
import featureGraphicImg from '../assets/images/playstore_feature_graphic_1797506949860.jpg';
import meadowScreenImg from '../assets/images/playstore_meadow_screen_1797506949863.jpg';
import caveSkyScreenImg from '../assets/images/playstore_cave_sky_screen_1797506950018.jpg';
import waterLavaScreenImg from '../assets/images/playstore_water_lava_screen_1797506952294.jpg';
import bossRescueScreenImg from '../assets/images/playstore_boss_rescue_screen_1797506951147.jpg';
import { t, UI_THEMES } from '../game/i18n';
import { BUILTIN_LEVELS } from '../game/levels';
import { createWorldFromLevel, stepWorld } from '../game/physics';
import { renderWorld } from '../game/renderer';
import { AccessoryId, CharacterType, InputState, Language, SkinId, UiTheme } from '../game/types';

interface PlayStoreKitModalProps {
  language: Language;
  uiTheme: UiTheme;
  skinId: SkinId;
  charType: CharacterType;
  accessoryId: AccessoryId;
  onClose: () => void;
}

interface KitCopy {
  buttonLabel: string;
  modalTitle: string;
  modalSub: string;
  tabVideo: string;
  tabImages: string;
  generateTrailer: string;
  regenerateTrailer: string;
  recordingProgress: string;
  downloadVideo: string;
  trailerHint: string;
  unsupportedRecorder: string;
  downloadExactPng: string;
  exportAllHint: string;
  storeListingTitle: string;
  copyTitle: string;
  copyShortDesc: string;
  copyFullDesc: string;
  copied: string;
  shortDesc: string;
  fullDesc: string;
  assets: {
    iconTitle: string;
    iconSpec: string;
    featureTitle: string;
    featureSpec: string;
    shot1Title: string;
    shot2Title: string;
    shot3Title: string;
    shot4Title: string;
    shotSpec: string;
  };
  sceneCaptions: string[];
}

export const KIT_COPY: Record<Language, KitCopy> = {
  tr: {
    buttonLabel: 'Video & Play Store Paketi',
    modalTitle: 'Oynanış Videosu & Google Play Store Paketi',
    modalSub: 'Gerçek oyun motorundan otomatik oynanış fragmanı oluşturun ve Play Store boyutlarında görselleri indirin.',
    tabVideo: 'Oynanış Videosu',
    tabImages: 'Play Store Görselleri',
    generateTrailer: 'Oynanış Fragmanı Oluştur (12 sn)',
    regenerateTrailer: 'Videoyu Yeniden Oluştur',
    recordingProgress: 'Sahne kaydediliyor',
    downloadVideo: 'Oynanış Videosunu İndir (.webm)',
    trailerHint: '40 bölümlük 5 farklı biyomdan (Çayır, Maden, Gökyüzü, Okyanus ve Volkan Boss) gerçek zamanlı oynanış kesitleri birleştirilir.',
    unsupportedRecorder: 'Bu tarayıcı Video MediaRecorder kaydını desteklemiyor.',
    downloadExactPng: 'PNG İndir',
    exportAllHint: 'Her görsel Google Play Console tarafından istenen tam piksel çözünürlüğünde (512×512, 1024×500, 1920×1080) PNG olarak indirilir.',
    storeListingTitle: 'Google Play Mağaza Metinleri (Hazır Kopyala)',
    copyTitle: 'Oyun Adını Kopyala',
    copyShortDesc: 'Kısa Açıklamayı Kopyala',
    copyFullDesc: 'Tam Açıklamayı Kopyala',
    copied: 'Kopyalandı',
    shortDesc: 'Köyünün çocuklarını kurtar! 40 bölüm, 5 biyom, boss savaşları ve 10 dil desteği.',
    fullDesc:
      'Farmer Bounce: Village Rescue oyununda cesur çiftçimize katıl! Karanlık güçler köyüne saldırıp çocukları kaçırdı. Zümrüt Çayırlardan Kristal Madenlere, Rüzgarlı Gökyüzünden Mercan Okyanusuna ve Lav Kalesine uzanan 40 el yapımı bölümde ipuçlarını topla, zırhlı ve element düşmanları zayıf noktalarından alt et, boss anahtarlarıyla çarkı çevirip özel kıyafetler aç ve tüm çocukları kurtar!',
    assets: {
      iconTitle: 'Uygulama Simgesi',
      iconSpec: '512 × 512 px · Google Play App Icon',
      featureTitle: 'Özellik Grafiği (Banner)',
      featureSpec: '1024 × 500 px · Feature Graphic',
      shot1Title: 'Ekran Görüntüsü 1 · Zümrüt Çayırlar',
      shot2Title: 'Ekran Görüntüsü 2 · Kristal Maden & Gökyüzü',
      shot3Title: 'Ekran Görüntüsü 3 · Mercan Okyanusu & Lav',
      shot4Title: 'Ekran Görüntüsü 4 · Volkan Boss & Kurtarma',
      shotSpec: '1920 × 1080 px · 16:9 Screenshot',
    },
    sceneCaptions: [
      'BÖLÜM 1 · Zümrüt Çayırlar — Çiftçi Yola Çıkıyor',
      'BÖLÜM 11 · Kristal Maden — Düşman Zayıflıklarını Keşfet',
      'BÖLÜM 16 · Rüzgarlı Gökyüzü — Bulutların Üstünde Zıpla',
      'BÖLÜM 26 · Mercan Okyanusu — Derin Sular ve Akıntılar',
      'BÖLÜM 40 · Lav Kalesi — Son Boss ve Köy Kurtarma',
    ],
  },
  en: {
    buttonLabel: 'Trailer & Play Store Kit',
    modalTitle: 'Gameplay Video & Google Play Store Kit',
    modalSub: 'Render an automated multi-biome gameplay trailer from the live engine and export exact-size Play Store assets.',
    tabVideo: 'Gameplay Video',
    tabImages: 'Play Store Graphics',
    generateTrailer: 'Generate Gameplay Trailer (12s)',
    regenerateTrailer: 'Regenerate Video',
    recordingProgress: 'Recording showcase',
    downloadVideo: 'Download Gameplay Video (.webm)',
    trailerHint: 'Captures live gameplay directly from the engine across Meadow, Mine, Sky, Ocean, and Lava Boss levels.',
    unsupportedRecorder: 'This browser does not support MediaRecorder canvas capture.',
    downloadExactPng: 'Download PNG',
    exportAllHint: 'Every asset exports at exact Google Play Console PNG dimensions (512×512, 1024×500, 1920×1080).',
    storeListingTitle: 'Google Play Store Listing Copy',
    copyTitle: 'Copy App Title',
    copyShortDesc: 'Copy Short Description',
    copyFullDesc: 'Copy Full Description',
    copied: 'Copied',
    shortDesc: 'Bounce to rescue village kids! 40 levels, 5 biomes, boss fights & 10 languages.',
    fullDesc:
      'Join our brave straw-chewing farmer in Farmer Bounce: Village Rescue! After raiders kidnap the village children, bounce across 40 handcrafted levels spanning Emerald Meadows, Crystal Mines, Windy Skies, Coral Ocean, and the Lava Citadel. Exploit enemy weaknesses with Ground Slams and Turbo Dashes, unlock outfits and accessories via Boss Keys & the Prize Wheel, and rescue every child!',
    assets: {
      iconTitle: 'App Icon',
      iconSpec: '512 × 512 px · Google Play App Icon',
      featureTitle: 'Feature Graphic Banner',
      featureSpec: '1024 × 500 px · Feature Graphic',
      shot1Title: 'Screenshot 1 · Emerald Meadows',
      shot2Title: 'Screenshot 2 · Crystal Mines & Skies',
      shot3Title: 'Screenshot 3 · Coral Ocean & Lava',
      shot4Title: 'Screenshot 4 · Lava Boss Finale',
      shotSpec: '1920 × 1080 px · 16:9 Screenshot',
    },
    sceneCaptions: [
      'LEVEL 1 · Emerald Meadows — The Rescue Begins',
      'LEVEL 11 · Crystal Mines — Exploit Enemy Weaknesses',
      'LEVEL 16 · Windy Skies — Soar Above the Clouds',
      'LEVEL 26 · Coral Ocean — Ride Deep Sea Currents',
      'LEVEL 40 · Lava Citadel — Final Boss & Rescue',
    ],
  },
  es: {
    buttonLabel: 'Video y Kit Play Store',
    modalTitle: 'Video Gameplay y Kit de Google Play Store',
    modalSub: 'Genera un tráiler real con el motor del juego y exporta gráficos en tamaño exacto para Google Play.',
    tabVideo: 'Video Gameplay',
    tabImages: 'Imágenes Play Store',
    generateTrailer: 'Generar Tráiler Gameplay (12s)',
    regenerateTrailer: 'Regenerar Video',
    recordingProgress: 'Grabando escena',
    downloadVideo: 'Descargar Video (.webm)',
    trailerHint: 'Graba partida real del motor en 5 biomas: Pradera, Mina, Cielo, Océano y Jefe Volcánico.',
    unsupportedRecorder: 'Este navegador no soporta MediaRecorder.',
    downloadExactPng: 'Descargar PNG',
    exportAllHint: 'Cada imagen se exporta con resolución exacta para Google Play Console (512×512, 1024×500, 1920×1080).',
    storeListingTitle: 'Textos de Ficha de Google Play',
    copyTitle: 'Copiar Título',
    copyShortDesc: 'Copiar Desc. Corta',
    copyFullDesc: 'Copiar Desc. Completa',
    copied: 'Copiado',
    shortDesc: '¡Rescata a los niños de la aldea! 40 niveles, 5 biomas, jefes y 10 idiomas.',
    fullDesc:
      'Únete al valiente granjero en Farmer Bounce: Village Rescue. Recorre 40 niveles hechos a mano por praderas, minas de cristal, cielos ventosos, océanos de coral y fortalezas de lava. Usa golpes de caída y turbos contra enemigos con armadura y rescata a todos los niños.',
    assets: {
      iconTitle: 'Ícono de App',
      iconSpec: '512 × 512 px · Ícono Google Play',
      featureTitle: 'Gráfico de Funciones',
      featureSpec: '1024 × 500 px · Feature Graphic',
      shot1Title: 'Captura 1 · Praderas Esmeralda',
      shot2Title: 'Captura 2 · Minas y Cielos',
      shot3Title: 'Captura 3 · Océano y Lava',
      shot4Title: 'Captura 4 · Jefe Final',
      shotSpec: '1920 × 1080 px · Captura 16:9',
    },
    sceneCaptions: [
      'NIVEL 1 · Praderas Esmeralda',
      'NIVEL 11 · Minas de Cristal',
      'NIVEL 16 · Cielos Ventosos',
      'NIVEL 26 · Océano de Coral',
      'NIVEL 40 · Jefe Final de Lava',
    ],
  },
  pt: {
    buttonLabel: 'Vídeo e Kit Play Store',
    modalTitle: 'Vídeo de Gameplay e Kit Google Play Store',
    modalSub: 'Gere um trailer real direto do motor do jogo e exporte imagens nas dimensões exatas da Play Store.',
    tabVideo: 'Vídeo Gameplay',
    tabImages: 'Imagens Play Store',
    generateTrailer: 'Gerar Trailer Gameplay (12s)',
    regenerateTrailer: 'Gerar Novamente',
    recordingProgress: 'Gravando cena',
    downloadVideo: 'Baixar Vídeo (.webm)',
    trailerHint: 'Captura jogabilidade real nos 5 biomas: Campina, Mina, Céu, Oceano e Chefe Vulcânico.',
    unsupportedRecorder: 'Este navegador não suporta gravação via MediaRecorder.',
    downloadExactPng: 'Baixar PNG',
    exportAllHint: 'Cada imagem é exportada no tamanho exato exigido pelo Google Play Console (512×512, 1024×500, 1920×1080).',
    storeListingTitle: 'Textos para Google Play Store',
    copyTitle: 'Copiar Título',
    copyShortDesc: 'Copiar Desc. Curta',
    copyFullDesc: 'Copiar Desc. Completa',
    copied: 'Copiado',
    shortDesc: 'Resgate as crianças da vila! 40 fases, 5 biomas, chefes épicos e 10 idiomas.',
    fullDesc:
      'Acompanhe o fazendeiro corajoso em Farmer Bounce: Village Rescue! Atravesse 40 fases em campinas, minas de cristal, céus ventosos, oceanos de coral e cidadelas de lava para derrotar os chefes e salvar as crianças.',
    assets: {
      iconTitle: 'Ícone do App',
      iconSpec: '512 × 512 px · Google Play Icon',
      featureTitle: 'Gráfico de Destaque',
      featureSpec: '1024 × 500 px · Feature Graphic',
      shot1Title: 'Tela 1 · Campinas Esmeralda',
      shot2Title: 'Tela 2 · Minas e Céus',
      shot3Title: 'Tela 3 · Oceano e Lava',
      shot4Title: 'Tela 4 · Chefe Vulcânico',
      shotSpec: '1920 × 1080 px · Tela 16:9',
    },
    sceneCaptions: [
      'FASE 1 · Campinas Esmeralda',
      'FASE 11 · Minas de Cristal',
      'FASE 16 · Céus Ventosos',
      'FASE 26 · Oceano de Coral',
      'FASE 40 · Chefe Final de Lava',
    ],
  },
  fr: {
    buttonLabel: 'Vidéo & Kit Play Store',
    modalTitle: 'Vidéo Gameplay & Kit Google Play Store',
    modalSub: 'Créez une bande-annonce réelle depuis le moteur du jeu et exportez les visuels aux dimensions Play Store.',
    tabVideo: 'Vidéo Gameplay',
    tabImages: 'Images Play Store',
    generateTrailer: 'Générer la Bande-Annonce (12s)',
    regenerateTrailer: 'Régénérer la Vidéo',
    recordingProgress: 'Capture en cours',
    downloadVideo: 'Télécharger la Vidéo (.webm)',
    trailerHint: 'Enregistre de vraies séquences sur 5 biomes : Prairies, Mines, Ciel, Océan et Boss Volcanique.',
    unsupportedRecorder: 'Ce navigateur ne prend pas en charge MediaRecorder.',
    downloadExactPng: 'Télécharger PNG',
    exportAllHint: 'Chaque image est exportée aux dimensions exactes de Google Play Console (512×512, 1024×500, 1920×1080).',
    storeListingTitle: 'Textes Fiche Google Play Store',
    copyTitle: 'Copier le Titre',
    copyShortDesc: 'Copier Desc. Courte',
    copyFullDesc: 'Copier Desc. Complète',
    copied: 'Copié',
    shortDesc: 'Sauvez les enfants du village ! 40 niveaux, 5 biomes, boss et 10 langues.',
    fullDesc:
      'Rejoignez le fermier intrépide dans Farmer Bounce: Village Rescue ! Parcourez 40 niveaux à travers prairies, mines, cieux venteux, océans et forteresses de lave pour vaincre les boss et libérer les enfants.',
    assets: {
      iconTitle: 'Icône de l’App',
      iconSpec: '512 × 512 px · Icône Play Store',
      featureTitle: 'Bannière de Présentation',
      featureSpec: '1024 × 500 px · Feature Graphic',
      shot1Title: 'Capture 1 · Prairies Émeraude',
      shot2Title: 'Capture 2 · Mines & Cieux',
      shot3Title: 'Capture 3 · Océan & Lave',
      shot4Title: 'Capture 4 · Boss Volcanique',
      shotSpec: '1920 × 1080 px · Capture 16:9',
    },
    sceneCaptions: [
      'NIVEAU 1 · Prairies Émeraude',
      'NIVEAU 11 · Mines de Cristal',
      'NIVEAU 16 · Cieux Venteux',
      'NIVEAU 26 · Océan de Corail',
      'NIVEAU 40 · Boss Final de Lave',
    ],
  },
  de: {
    buttonLabel: 'Video & Play Store Kit',
    modalTitle: 'Gameplay-Video & Google Play Store Kit',
    modalSub: 'Erstelle einen echten Gameplay-Trailer direkt aus der Engine und exportiere exakte Play-Store-Grafiken.',
    tabVideo: 'Gameplay-Video',
    tabImages: 'Play-Store-Bilder',
    generateTrailer: 'Gameplay-Trailer erstellen (12s)',
    regenerateTrailer: 'Video neu erstellen',
    recordingProgress: 'Szene wird aufgenommen',
    downloadVideo: 'Gameplay-Video herunterladen (.webm)',
    trailerHint: 'Nimmt echtes Gameplay aus 5 Biomen auf: Wiese, Mine, Himmel, Ozean & Vulkan-Boss.',
    unsupportedRecorder: 'Dieser Browser unterstützt kein Canvas-MediaRecorder.',
    downloadExactPng: 'PNG laden',
    exportAllHint: 'Alle Grafiken werden in exakten Google-Play-Console-Maßen als PNG exportiert (512×512, 1024×500, 1920×1080).',
    storeListingTitle: 'Google Play Store Texte',
    copyTitle: 'Titel kopieren',
    copyShortDesc: 'Kurzbeschreibung kopieren',
    copyFullDesc: 'Volltext kopieren',
    copied: 'Kopiert',
    shortDesc: 'Rette die Dorfkinder! 40 Level, 5 Biome, Bosskämpfe & 10 Sprachen.',
    fullDesc:
      'Begleite den mutigen Bauern in Farmer Bounce: Village Rescue! Meistere 40 handgefertigte Level durch Wiesen, Kristallminen, windige Himmel, Korallenmeere und die Lavazitadelle, besiege Bosse und rette jedes Kind.',
    assets: {
      iconTitle: 'App-Symbol',
      iconSpec: '512 × 512 px · Play Store Icon',
      featureTitle: 'Funktionsgrafik',
      featureSpec: '1024 × 500 px · Feature Graphic',
      shot1Title: 'Screenshot 1 · Smaragdwiesen',
      shot2Title: 'Screenshot 2 · Kristallminen & Himmel',
      shot3Title: 'Screenshot 3 · Ozean & Lava',
      shot4Title: 'Screenshot 4 · Vulkan-Boss-Finale',
      shotSpec: '1920 × 1080 px · 16:9 Screenshot',
    },
    sceneCaptions: [
      'LEVEL 1 · Smaragdwiesen',
      'LEVEL 11 · Kristallminen',
      'LEVEL 16 · Windiger Himmel',
      'LEVEL 26 · Korallenozean',
      'LEVEL 40 · Lavazitadelle-Boss',
    ],
  },
  ru: {
    buttonLabel: 'Видео и Play Store',
    modalTitle: 'Геймплей-видео и набор Google Play Store',
    modalSub: 'Запишите автоматический трейлер прямо из движка и скачайте графику точных размеров для Google Play.',
    tabVideo: 'Геймплей-видео',
    tabImages: 'Картинки Play Store',
    generateTrailer: 'Создать геймплей-трейлер (12с)',
    regenerateTrailer: 'Пересоздать видео',
    recordingProgress: 'Запись сцены',
    downloadVideo: 'Скачать видео (.webm)',
    trailerHint: 'Записывает реальный геймплей из 5 биомов: Луга, Шахты, Небо, Океан и Огненный Босс.',
    unsupportedRecorder: 'Ваш браузер не поддерживает запись MediaRecorder.',
    downloadExactPng: 'Скачать PNG',
    exportAllHint: 'Все изображения сохраняются в точных размерах Google Play Console (512×512, 1024×500, 1920×1080).',
    storeListingTitle: 'Тексты для Google Play Store',
    copyTitle: 'Копировать название',
    copyShortDesc: 'Копировать краткое',
    copyFullDesc: 'Копировать полное',
    copied: 'Скопировано',
    shortDesc: 'Спасите детей деревни! 40 уровней, 5 биомов, боссы и 10 языков.',
    fullDesc:
      'Помогите отважному фермеру в Farmer Bounce: Village Rescue! Пройдите 40 уровней через луга, шахты, небеса, океан и лавовую цитадель, победите боссов и верните детей домой.',
    assets: {
      iconTitle: 'Иконка приложения',
      iconSpec: '512 × 512 px · App Icon',
      featureTitle: 'Графика для описания',
      featureSpec: '1024 × 500 px · Feature Graphic',
      shot1Title: 'Скриншот 1 · Изумрудные луга',
      shot2Title: 'Скриншот 2 · Шахты и Небеса',
      shot3Title: 'Скриншот 3 · Океан и Лава',
      shot4Title: 'Скриншот 4 · Финальный Босс',
      shotSpec: '1920 × 1080 px · Скриншот 16:9',
    },
    sceneCaptions: [
      'УРОВЕНЬ 1 · Изумрудные луга',
      'УРОВЕНЬ 11 · Кристальные шахты',
      'УРОВЕНЬ 16 · Ветреное небо',
      'УРОВЕНЬ 26 · Коралловый океан',
      'УРОВЕНЬ 40 · Финальный Босс',
    ],
  },
  ar: {
    buttonLabel: 'فيديو وحزمة Play Store',
    modalTitle: 'فيديو اللعب وحزمة متجر Google Play',
    modalSub: 'أنشئ مقطع فيديو تلقائي من محرك اللعبة وقم بتصدير صور المتجر بالأبعاد الدقيقة.',
    tabVideo: 'فيديو اللعب',
    tabImages: 'صور Play Store',
    generateTrailer: 'إنشاء فيديو تشويقي (12 ثانية)',
    regenerateTrailer: 'إعادة إنشاء الفيديو',
    recordingProgress: 'جاري تسجيل المشهد',
    downloadVideo: 'تحميل فيديو اللعب (.webm)',
    trailerHint: 'يلتقط لقطات حقيقية عبر 5 عوالم: المروج والمناجم والسماء والمحيط وزعيم الحمم.',
    unsupportedRecorder: 'هذا المتصفح لا يدعم تسجيل MediaRecorder.',
    downloadExactPng: 'تحميل PNG',
    exportAllHint: 'يتم تصدير كل صورة بأبعاد Google Play Console الدقيقة (512×512 و 1024×500 و 1920×1080).',
    storeListingTitle: 'نصوص متجر Google Play',
    copyTitle: 'نسخ العنوان',
    copyShortDesc: 'نسخ الوصف المختصر',
    copyFullDesc: 'نسخ الوصف الكامل',
    copied: 'تم النسخ',
    shortDesc: 'أنقذ أطفال القرية! 40 مرحلة، 5 عوالم، معارك زعماء و10 لغات.',
    fullDesc:
      'انضم إلى المزارع الشجاع في مغامرة إنقاذ أطفال القرية عبر 40 مرحلة من المروج الخضراء إلى قلعة الحمم البركانية.',
    assets: {
      iconTitle: 'أيقونة التطبيق',
      iconSpec: '512 × 512 px · أيقونة المتجر',
      featureTitle: 'صورة الغلاف المميزة',
      featureSpec: '1024 × 500 px · Feature Graphic',
      shot1Title: 'لقطة 1 · المروج الزمردية',
      shot2Title: 'لقطة 2 · المناجم والسماء',
      shot3Title: 'لقطة 3 · المحيط والحمم',
      shot4Title: 'لقطة 4 · الزعيم النهائي',
      shotSpec: '1920 × 1080 px · لقطة شاشة 16:9',
    },
    sceneCaptions: [
      'المرحلة 1 · المروج الزمردية',
      'المرحلة 11 · مناجم الكريستال',
      'المرحلة 16 · السماء العاصفة',
      'المرحلة 26 · محيط المرجان',
      'المرحلة 40 · زعيم الحمم',
    ],
  },
  ja: {
    buttonLabel: '動画 & Play Store素材',
    modalTitle: 'ゲームプレイ動画 & Google Play ストア素材',
    modalSub: '実機エンジンから自動プレイトレーラーを録画し、Play ストア規定サイズの画像を出力できます。',
    tabVideo: 'プレイ動画',
    tabImages: 'ストア画像',
    generateTrailer: 'プレイトレーラーを生成 (12秒)',
    regenerateTrailer: '動画を再生成',
    recordingProgress: 'シーン録画中',
    downloadVideo: 'プレイ動画を保存 (.webm)',
    trailerHint: '草原・鉱山・空・海・溶岩ボスの5バイオームから実際のプレイ映像を連続録画します。',
    unsupportedRecorder: 'このブラウザは MediaRecorder 録画に対応していません。',
    downloadExactPng: 'PNG保存',
    exportAllHint: 'Google Play Console 指定のピクセル解像度（512×512 / 1024×500 / 1920×1080）で保存します。',
    storeListingTitle: 'Google Play ストア掲載テキスト',
    copyTitle: 'タイトルをコピー',
    copyShortDesc: '短い説明をコピー',
    copyFullDesc: '詳細説明をコピー',
    copied: 'コピー済み',
    shortDesc: '村の子どもたちを救え！全40ステージ・5バイオーム・ボス戦・10言語対応。',
    fullDesc:
      '勇敢な農夫となって村の子どもたちを救い出そう！緑の草原、水晶鉱山、風の空、珊瑚の海、溶岩城塞の40ステージを駆け抜け、敵の弱点を突いてボスを撃破しよう。',
    assets: {
      iconTitle: 'アプリアイコン',
      iconSpec: '512 × 512 px · Play Store Icon',
      featureTitle: 'フィーチャーグラフィック',
      featureSpec: '1024 × 500 px · Feature Graphic',
      shot1Title: 'スクショ 1 · エメラルドの草原',
      shot2Title: 'スクショ 2 · 鉱山と風の空',
      shot3Title: 'スクショ 3 · 珊瑚の海と溶岩',
      shot4Title: 'スクショ 4 · 最終溶岩ボス',
      shotSpec: '1920 × 1080 px · 16:9 スクショ',
    },
    sceneCaptions: [
      'STAGE 1 · エメラルドの草原',
      'STAGE 11 · 水晶鉱山',
      'STAGE 16 · 風の天空',
      'STAGE 26 · 珊瑚の海',
      'STAGE 40 · 溶岩ボス決戦',
    ],
  },
  zh: {
    buttonLabel: '视频与商店素材包',
    modalTitle: '实机玩法视频 & Google Play 商店素材包',
    modalSub: '直接通过游戏引擎录制实机宣传片，并导出符合 Play Store 精确分辨率的图片。',
    tabVideo: '实机玩法视频',
    tabImages: '商店宣传图',
    generateTrailer: '生成玩法宣传片 (12秒)',
    regenerateTrailer: '重新录制视频',
    recordingProgress: '正在录制场景',
    downloadVideo: '下载玩法视频 (.webm)',
    trailerHint: '从真实引擎中连续录制草原、矿洞、天空、深海和熔岩 Boss 5大关卡片段。',
    unsupportedRecorder: '当前浏览器不支持 MediaRecorder 画面录制。',
    downloadExactPng: '导出 PNG',
    exportAllHint: '所有图片均按 Google Play Console 标准像素尺寸（512×512、1024×500、1920×1080）导出。',
    storeListingTitle: 'Google Play 商店文案',
    copyTitle: '复制游戏名称',
    copyShortDesc: '复制简短说明',
    copyFullDesc: '复制完整介绍',
    copied: '已复制',
    shortDesc: '营救村庄的孩子们！40个关卡、5大生态、Boss战与10国语言支持。',
    fullDesc:
      '加入勇敢的农夫，在《Farmer Bounce: Village Rescue》中踏上营救之旅！跨越草原、水晶矿洞、天空浮岛、珊瑚深海与熔岩城堡 40 个关卡，击破敌人弱点、解锁服饰并救回所有孩子。',
    assets: {
      iconTitle: '应用图标',
      iconSpec: '512 × 512 px · 应用图标',
      featureTitle: '置顶大图 (Feature Graphic)',
      featureSpec: '1024 × 500 px · 横幅宣传图',
      shot1Title: '截图 1 · 翡翠草原',
      shot2Title: '截图 2 · 水晶矿洞与天空',
      shot3Title: '截图 3 · 珊瑚深海与熔岩',
      shot4Title: '截图 4 · 熔岩 Boss 决战',
      shotSpec: '1920 × 1080 px · 16:9 截图',
    },
    sceneCaptions: [
      '第 1 关 · 翡翠草原 — 踏上营救之旅',
      '第 11 关 · 水晶矿洞 — 击破敌人弱点',
      '第 16 关 · 疾风天空 — 跃上云端',
      '第 26 关 · 珊瑚深海 — 乘风破浪',
      '第 40 关 · 熔岩城堡 — 终极 Boss 决战',
    ],
  },
};

function exportImageAsExactPng(src: string, targetW: number, targetH: number, filename: string) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const srcAspect = img.width / img.height;
    const dstAspect = targetW / targetH;
    let drawW = targetW;
    let drawH = targetH;
    let offsetX = 0;
    let offsetY = 0;

    if (srcAspect > dstAspect) {
      drawH = targetH;
      drawW = targetH * srcAspect;
      offsetX = (targetW - drawW) / 2;
    } else {
      drawW = targetW;
      drawH = targetW / srcAspect;
      offsetY = (targetH - drawH) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };
  img.src = src;
}

export const PlayStoreKitModal: React.FC<PlayStoreKitModalProps> = ({
  language,
  uiTheme,
  skinId,
  charType,
  accessoryId,
  onClose,
}) => {
  const dict = t(language);
  const copy = KIT_COPY[language] ?? KIT_COPY.en;
  const theme = UI_THEMES[uiTheme];

  const [activeTab, setActiveTab] = useState<'video' | 'images'>('video');
  const [isRecording, setIsRecording] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [sceneLabel, setSceneLabel] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [recorderError, setRecorderError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const cancelledRef = useRef(false);

  const storeAssets = useMemo(
    () => [
      {
        id: 'app_icon',
        src: appIconImg,
        title: copy.assets.iconTitle,
        spec: copy.assets.iconSpec,
        w: 512,
        h: 512,
        aspectClass: 'aspect-square max-w-[200px] mx-auto',
        filename: 'farmer-bounce-icon-512x512.png',
      },
      {
        id: 'feature_graphic',
        src: featureGraphicImg,
        title: copy.assets.featureTitle,
        spec: copy.assets.featureSpec,
        w: 1024,
        h: 500,
        aspectClass: 'aspect-[1024/500]',
        filename: 'farmer-bounce-feature-1024x500.png',
      },
      {
        id: 'screen_meadow',
        src: meadowScreenImg,
        title: copy.assets.shot1Title,
        spec: copy.assets.shotSpec,
        w: 1920,
        h: 1080,
        aspectClass: 'aspect-video',
        filename: 'farmer-bounce-screenshot-1-meadow-1920x1080.png',
      },
      {
        id: 'screen_cave_sky',
        src: caveSkyScreenImg,
        title: copy.assets.shot2Title,
        spec: copy.assets.shotSpec,
        w: 1920,
        h: 1080,
        aspectClass: 'aspect-video',
        filename: 'farmer-bounce-screenshot-2-cave-sky-1920x1080.png',
      },
      {
        id: 'screen_water_lava',
        src: waterLavaScreenImg,
        title: copy.assets.shot3Title,
        spec: copy.assets.shotSpec,
        w: 1920,
        h: 1080,
        aspectClass: 'aspect-video',
        filename: 'farmer-bounce-screenshot-3-ocean-lava-1920x1080.png',
      },
      {
        id: 'screen_boss_rescue',
        src: bossRescueScreenImg,
        title: copy.assets.shot4Title,
        spec: copy.assets.shotSpec,
        w: 1920,
        h: 1080,
        aspectClass: 'aspect-video',
        filename: 'farmer-bounce-screenshot-4-boss-rescue-1920x1080.png',
      },
    ],
    [copy]
  );

  // Clean up object URL & active recording on unmount
  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      cancelAnimationFrame(rafRef.current);
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [videoUrl]);

  // Draw an initial static engine frame on mount so preview canvas looks crisp immediately
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || isRecording || videoUrl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const world = createWorldFromLevel(BUILTIN_LEVELS[0]);
    renderWorld(ctx, world, canvas.width, canvas.height, skinId, charType, accessoryId);
  }, [skinId, charType, accessoryId, isRecording, videoUrl]);

  const startTrailerGeneration = useCallback(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    if (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
      setRecorderError(copy.unsupportedRecorder);
      return;
    }

    setRecorderError(null);
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
      setVideoUrl(null);
    }

    cancelledRef.current = false;
    setIsRecording(true);
    setProgressPct(0);

    const stream = canvas.captureStream(30);
    const mimeCandidates = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
    const recorder = mimeType
      ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_500_000 })
      : new MediaRecorder(stream);

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        chunks.push(ev.data);
      }
    };
    recorder.onstop = () => {
      if (cancelledRef.current) return;
      const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);
      setIsRecording(false);
      setProgressPct(100);
    };

    recorderRef.current = recorder;
    recorder.start(150);

    const showcaseLevels = [
      BUILTIN_LEVELS[0],  // Lv 1 Meadow
      BUILTIN_LEVELS[10], // Lv 11 Mine
      BUILTIN_LEVELS[15], // Lv 16 Sky
      BUILTIN_LEVELS[25], // Lv 26 Ocean
      BUILTIN_LEVELS[39], // Lv 40 Lava Boss
    ];

    const sceneDuration = 2.4; // seconds per biome -> 12.0s total trailer
    const totalDuration = showcaseLevels.length * sceneDuration;
    let sceneIdx = 0;
    let sceneElapsed = 0;
    let totalElapsed = 0;
    let world = createWorldFromLevel(showcaseLevels[0]);
    setSceneLabel(copy.sceneCaptions[0] ?? dict.biomes[showcaseLevels[0].biome]);

    const ctx = canvas.getContext('2d');
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (cancelledRef.current) return;
      const dt = Math.min((now - lastTime) / 1000, 1 / 24);
      lastTime = now;

      sceneElapsed += dt;
      totalElapsed += dt;

      if (sceneElapsed >= sceneDuration) {
        sceneIdx += 1;
        if (sceneIdx >= showcaseLevels.length) {
          if (recorder.state !== 'inactive') {
            recorder.stop();
          }
          return;
        }
        sceneElapsed = 0;
        world = createWorldFromLevel(showcaseLevels[sceneIdx]);
        // Start final boss clip closer to action
        if (sceneIdx === 4 && world.width > 1200) {
          world.player.x = Math.max(world.player.x, world.width - 1050);
          world.camera.x = Math.max(0, world.player.x - 320);
        }
        setSceneLabel(copy.sceneCaptions[sceneIdx] ?? dict.biomes[showcaseLevels[sceneIdx].biome]);
      }

      // Automated showcase inputs so the farmer leaps, dashes & bounces dynamically
      const phase = sceneElapsed;
      const jumpPulse = Math.floor(phase * 1.9) !== Math.floor((phase - dt) * 1.9);
      const dashPulse = Math.floor(phase * 0.85) !== Math.floor((phase - dt) * 0.85);
      const slamPulse = sceneIdx === 1 && Math.floor(phase * 1.1) !== Math.floor((phase - dt) * 1.1);
      const nearBossWall = sceneIdx === 4 && world.player.x > world.width - 360;

      const botInput: InputState = {
        left: nearBossWall,
        right: !nearBossWall,
        jumpHeld: (phase % 0.7) < 0.35,
        jumpPressed: jumpPulse,
        downPressed: slamPulse,
        dashPressed: dashPulse,
        toggleFormPressed: false,
      };

      stepWorld(world, botInput, dt, language);

      if (ctx) {
        renderWorld(ctx, world, canvas.width, canvas.height, skinId, charType, accessoryId);

        // Cinematic lower-third overlay bar inside captured video
        ctx.save();
        const grad = ctx.createLinearGradient(0, canvas.height - 105, 0, canvas.height);
        grad.addColorStop(0, 'rgba(2, 6, 23, 0)');
        grad.addColorStop(1, 'rgba(2, 6, 23, 0.86)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, canvas.height - 105, canvas.width, 105);

        ctx.fillStyle = '#fbbf24';
        ctx.font = '700 18px system-ui, -apple-system, sans-serif';
        ctx.fillText(dict.gameTitle.toUpperCase(), 32, canvas.height - 56);

        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 26px system-ui, -apple-system, sans-serif';
        ctx.fillText(
          copy.sceneCaptions[sceneIdx] ?? dict.biomes[showcaseLevels[sceneIdx].biome],
          32,
          canvas.height - 24
        );

        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
        ctx.font = '600 16px system-ui, -apple-system, sans-serif';
        ctx.fillText('40 LEVELS · 5 BIOMES · BOSS FIGHTS', canvas.width - 32, canvas.height - 26);
        ctx.restore();
      }

      setProgressPct(Math.min(99, Math.round((totalElapsed / totalDuration) * 100)));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [accessoryId, charType, copy, dict.biomes, dict.gameTitle, language, skinId, videoUrl]);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-5xl max-h-[92vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white font-display">{copy.modalTitle}</h2>
              <p className="text-xs text-slate-400 mt-0.5">{copy.modalSub}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 border-b border-slate-800 flex gap-2 bg-slate-950/40">
          <button
            onClick={() => setActiveTab('video')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-t-xl border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === 'video'
                ? 'border-amber-400 text-white bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Film className="w-4 h-4 text-amber-400" />
            {copy.tabVideo}
          </button>
          <button
            onClick={() => setActiveTab('images')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-t-xl border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === 'images'
                ? 'border-emerald-400 text-white bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <ImageIcon className="w-4 h-4 text-emerald-400" />
            {copy.tabImages}
          </button>
        </div>

        {/* Content */}
        <div key={activeTab} className="flex-1 overflow-y-auto p-6 space-y-6 tab-content-enter">
          {activeTab === 'video' && (
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 relative aspect-video">
                {videoUrl ? (
                  <video
                    src={videoUrl}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="w-full h-full object-contain bg-black"
                  />
                ) : (
                  <canvas
                    ref={previewCanvasRef}
                    width={1280}
                    height={720}
                    className="w-full h-full block"
                  />
                )}

                {isRecording && (
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-3 bg-slate-950/85 border border-rose-500/40 rounded-xl px-4 py-2 text-xs font-semibold text-white">
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                      {copy.recordingProgress}: {sceneLabel}
                    </span>
                    <span className="font-mono-tabular text-amber-300">{progressPct}%</span>
                  </div>
                )}
              </div>

              {recorderError && (
                <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-700/50 text-xs text-rose-200">
                  {recorderError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-400 max-w-xl leading-relaxed">{copy.trailerHint}</p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={startTrailerGeneration}
                    disabled={isRecording}
                    className={`px-4 py-2.5 rounded-xl ${theme.accentBg} ${theme.accentHover} disabled:opacity-50 text-xs sm:text-sm font-bold text-white flex items-center gap-2 transition-colors`}
                  >
                    {videoUrl ? (
                      <RefreshCw className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 fill-white" />
                    )}
                    {videoUrl ? copy.regenerateTrailer : copy.generateTrailer}
                  </button>

                  {videoUrl && (
                    <a
                      href={videoUrl}
                      download="farmer-bounce-gameplay-trailer.webm"
                      className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      {copy.downloadVideo}
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'images' && (
            <div className="space-y-6">
              <p className="text-xs text-slate-400">{copy.exportAllHint}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {storeAssets.map((asset) => (
                  <div
                    key={asset.id}
                    className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className={`w-full overflow-hidden rounded-lg border border-slate-800 bg-slate-900 ${asset.aspectClass}`}>
                      <img
                        src={asset.src}
                        alt={asset.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-white">{asset.title}</div>
                        <div className="text-xs font-mono-tabular text-slate-400 mt-0.5">
                          {asset.spec}
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          exportImageAsExactPng(asset.src, asset.w, asset.h, asset.filename)
                        }
                        className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white flex items-center gap-1.5 shrink-0 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-400" />
                        {copy.downloadExactPng} ({asset.w}×{asset.h})
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Store Listing Text Helper */}
              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">{copy.storeListingTitle}</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-900 border border-slate-800">
                    <div>
                      <span className="text-slate-400 mr-2">Title:</span>
                      <span className="text-white font-semibold">{dict.gameTitle}</span>
                    </div>
                    <button
                      onClick={() => handleCopy('title', dict.gameTitle)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 shrink-0"
                    >
                      {copiedKey === 'title' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copiedKey === 'title' ? copy.copied : copy.copyTitle}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-900 border border-slate-800">
                    <div className="text-slate-200">{copy.shortDesc}</div>
                    <button
                      onClick={() => handleCopy('short', copy.shortDesc)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 shrink-0"
                    >
                      {copiedKey === 'short' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copiedKey === 'short' ? copy.copied : copy.copyShortDesc}
                    </button>
                  </div>

                  <div className="flex items-start justify-between gap-3 p-3 rounded-lg bg-slate-900 border border-slate-800">
                    <div className="text-slate-300 leading-relaxed">{copy.fullDesc}</div>
                    <button
                      onClick={() => handleCopy('full', copy.fullDesc)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 shrink-0"
                    >
                      {copiedKey === 'full' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copiedKey === 'full' ? copy.copied : copy.copyFullDesc}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
