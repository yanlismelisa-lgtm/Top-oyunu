import { Biome, Language, UiTheme } from './types';
import { EXTRA_TRANSLATIONS } from './translationsExtra';

export const LANGUAGE_OPTIONS: Array<{ code: Language; short: string; label: string; dir?: 'ltr' | 'rtl' }> = [
  { code: 'tr', short: 'TR', label: 'Türkçe' },
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'es', short: 'ES', label: 'Español' },
  { code: 'pt', short: 'PT', label: 'Português' },
  { code: 'fr', short: 'FR', label: 'Français' },
  { code: 'de', short: 'DE', label: 'Deutsch' },
  { code: 'ru', short: 'RU', label: 'Русский' },
  { code: 'ar', short: 'AR', label: 'العربية', dir: 'rtl' },
  { code: 'ja', short: 'JA', label: '日本語' },
  { code: 'zh', short: 'ZH', label: '简体中文' },
];

export interface ThemePalette {
  id: UiTheme;
  pageBg: string;
  cardBg: string;
  showcaseBg: string;
  accentBg: string;
  accentHover: string;
  accentText: string;
  swatch: string;
}

export const UI_THEMES: Record<UiTheme, ThemePalette> = {
  emerald: {
    id: 'emerald',
    pageBg: 'bg-slate-950',
    cardBg: 'bg-slate-900/75 border-emerald-900/50',
    showcaseBg: 'from-emerald-950/70 via-slate-900 to-slate-950 border-emerald-800/40',
    accentBg: 'bg-emerald-600',
    accentHover: 'hover:bg-emerald-500',
    accentText: 'text-emerald-400',
    swatch: '#10b981',
  },
  amber: {
    id: 'amber',
    pageBg: 'bg-stone-950',
    cardBg: 'bg-stone-900/75 border-amber-900/50',
    showcaseBg: 'from-amber-950/65 via-stone-900 to-stone-950 border-amber-800/40',
    accentBg: 'bg-amber-600',
    accentHover: 'hover:bg-amber-500',
    accentText: 'text-amber-400',
    swatch: '#f59e0b',
  },
  twilight: {
    id: 'twilight',
    pageBg: 'bg-slate-950',
    cardBg: 'bg-slate-900/75 border-indigo-900/50',
    showcaseBg: 'from-indigo-950/70 via-slate-900 to-slate-950 border-indigo-800/40',
    accentBg: 'bg-indigo-600',
    accentHover: 'hover:bg-indigo-500',
    accentText: 'text-indigo-400',
    swatch: '#6366f1',
  },
  crimson: {
    id: 'crimson',
    pageBg: 'bg-slate-950',
    cardBg: 'bg-slate-900/75 border-rose-900/50',
    showcaseBg: 'from-rose-950/65 via-slate-900 to-slate-950 border-rose-800/40',
    accentBg: 'bg-rose-600',
    accentHover: 'hover:bg-rose-500',
    accentText: 'text-rose-400',
    swatch: '#e11d48',
  },
};

export interface LocalizedStoryChapter {
  worldIndex: number;
  title: string;
  range: string;
  summary: string;
  bossName: string;
  clueHint: string;
}

export interface TranslationDict {
  gameTitle: string;
  langLabel: string;
  themeLabel: string;
  themes: Record<UiTheme, string>;
  biomes: Record<Biome, string>;
  nav: {
    home: string;
    levels: string;
    shop: string;
    wheel: string;
    story: string;
    editor: string;
    playNow: string;
  };
  home: {
    statsLine: (spendable: number, coins: number, keys: number, clues: number, kids: number) => string;
    heroTitle: string;
    heroDesc: string;
    startBtn: (lvlIndex: number, lvlName: string) => string;
    mapBtn: string;
    shopBtn: string;
    wheelBtn: string;
    keysCount: (n: number) => string;
    storyBtn: string;
    adBtn: string;
    editorBtn: string;
    activeHero: string;
    customize: string;
    stars: string;
    coins: string;
    keys: string;
    cluesFound: string;
    kidsRescued: string;
    featuresTitle: string;
    chestsTitle: string;
    chestsDesc: string;
    cluesFeatureTitle: string;
    cluesFeatureDesc: string;
    rescueFeatureTitle: string;
    rescueFeatureDesc: string;
    powers: {
      shieldTitle: string;
      shieldDesc: string;
      magnetTitle: string;
      magnetDesc: string;
      speedTitle: string;
      speedDesc: string;
      fireTitle: string;
      fireDesc: string;
    };
    controls: {
      dashTitle: string;
      dashDesc: string;
      slamTitle: string;
      slamDesc: string;
      ironTitle: string;
      ironDesc: string;
    };
    enemiesTitle: string;
    enemies: Array<{ name: string; desc: string; color: string }>;
  };
  levelsScreen: {
    backHome: string;
    title: string;
    subtitle: string;
    allOpen: string;
    openAll: string;
    levelLabel: string;
    bestTime: (t: string) => string;
    notCompleted: string;
    play: string;
    locked: string;
    customTitle: string;
    customSub: string;
    createLevel: string;
    noCustom: string;
    customTag: string;
    edit: string;
  };
  hud: {
    menu: string;
    levelWord: string;
    coins: string;
    score: string;
    time: string;
    clues: string;
    ironMode: string;
    normalMode: string;
    showTouch: string;
    hideTouch: string;
    pauseBtn: string;
    pauseTitle: string;
    sfxVolume: string;
    musicVolume: string;
    muted: string;
    resume: string;
    restart: string;
    backMenu: string;
    winTitle: string;
    finalWinTitle: string;
    finalWinBanner: string;
    kidsFreedBadge: (n: number) => string;
    clueCollectedBadge: string;
    bossKeyBadge: (n: number) => string;
    chestBadge: (n: number) => string;
    replay: string;
    nextLevel: string;
    nextLevelAuto: (s: string) => string;
    lostTitle: string;
    lostHint: string;
    lostWaitingMsg: (heartsReady: number, s: number) => string;
    lostReadyMsg: string;
    refillWithAdBtn: string;
    continueRefilledBtn: string;
    restartRefilledBtn: string;
    adRefillTitle: string;
    adRefillReward: string;
    dashReady: string;
    dashWait: (s: string) => string;
    controlsDefault: string;
    biomeHints: Record<Biome, string>;
    powerLabels: { shield: string; magnet: string; speed: string; fire: string };
    floating: {
      clueFound: string;
      kidsFreed: string;
      finalKidsFreed: string;
      bossDefeated: string;
      keyDropped: string;
    };
  };
  shop: {
    title: string;
    subtitle: string;
    stars: string;
    coins: string;
    ads: string;
    activeHero: string;
    accessoryLabel: string;
    tabs: { skins: string; types: string; accessories: string; ads: string };
    using: string;
    equip: string;
    wear: string;
    wheelOnly: string;
    watchAdProgress: (c: number, req: number) => string;
    adBannerTitle: string;
    adBannerDesc: string;
    watchAdNow: string;
    progress: (c: number, req: number) => string;
    unlockedUse: string;
  };
  wheel: {
    title: string;
    subtitle: string;
    keys: (n: number) => string;
    congrats: string;
    info: string;
    spinning: string;
    spinWithKey: string;
    noKey: string;
    watchAdFree: string;
  };
  story: {
    title: string;
    subtitle: string;
    worldGoal: string;
    reached: string;
    locked: string;
    goWorld: string;
    clueStatus: (found: number, rescued: number) => string;
    chapters: LocalizedStoryChapter[];
  };
  adModal: {
    brand: string;
    reward: string;
    ready: string;
    waitMsg: (s: number) => string;
    cancel: string;
    claim: string;
    waiting: (s: number) => string;
    adProgressTitle: string;
    adProgressReward: string;
    adWheelTitle: string;
    adWheelReward: string;
  };
  pwa: {
    installApp: string;
    installIOS: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    close: string;
    offlineBadge: string;
  };
  storeFooter: {
    privacyBtn: string;
    privacyTitle: string;
    privacyBody: string;
    storeReadyTag: string;
  };
  editor: {
    back: string;
    nameLabel: string;
    themeLabel: string;
    reset: string;
    save: string;
    saved: string;
    testPlay: string;
    cameraScroll: string;
    defaultWorld: string;
    defaultName: string;
    defaultSub: string;
    tools: Record<string, string>;
  };
  catalogNames: {
    skins: Record<string, { name: string; desc: string }>;
    charTypes: Record<string, { name: string; desc: string }>;
    accessories: Record<string, { name: string; desc: string }>;
    wheelSlices: Record<string, string>;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  ...EXTRA_TRANSLATIONS,
  tr: {
    gameTitle: 'Rollbound · Çiftçi Destanı',
    langLabel: 'Dil',
    themeLabel: 'Tema',
    themes: {
      emerald: 'Doğa Yeşili',
      amber: 'Çiftlik Altını',
      twilight: 'Gece Mavisi',
      crimson: 'Volkan Kızılı',
    },
    biomes: {
      meadow: 'Yaz Çayırları',
      canyon: 'Güneşli Kanyon',
      cave: 'Yeraltı Madeni',
      sky: 'Gökyüzü Krallığı',
      water: 'Su Dünyası',
      lava: 'Lav Krallığı',
    },
    nav: {
      home: 'Ana Ekran',
      levels: '40 Bölüm',
      shop: 'Mağaza',
      wheel: 'Şans Çarkı',
      story: 'Hikaye',
      editor: 'Editör',
      playNow: 'Hemen Oyna',
    },
    home: {
      statsLine: (spendable, coins, keys, clues, kids) =>
        `${spendable} Yıldız · ${coins} Altın · ${keys} Anahtar · ${clues} İpucu · ${kids} Çocuk Kurtarıldı`,
      heroTitle: 'Çiftçinin Büyük Kurtarma Macerası.',
      heroDesc:
        'Karanlık Küpler huzurlu köyümüze saldırıp köyün çocuklarını kaçırdı! Hasır şapkalı çiftçimiz Kıpır ile 8 doğa diyarını aş, bölümlerdeki gizli ipuçlarını topla ve son bossları yenerek çocukları özgürlüğüne kavuştur.',
      startBtn: (lvlIndex, lvlName) => `Maceraya Başla · Bölüm ${lvlIndex}: ${lvlName}`,
      mapBtn: '40 Bölüm Haritası',
      shopBtn: 'Mağaza & Kostümler',
      wheelBtn: 'Şans Çarkı',
      keysCount: (n) => `${n} Anahtar`,
      storyBtn: 'Köyün Hikayesi',
      adBtn: 'Reklam İzle (+15 Altın)',
      editorBtn: 'Bölüm Editörü',
      activeHero: 'Aktif Çiftçi Kahraman',
      customize: 'Özelleştir',
      stars: 'Yıldız',
      coins: 'Altın',
      keys: 'Anahtar',
      cluesFound: 'İpucu',
      kidsRescued: 'Kurtarılan',
      featuresTitle: 'İpuçları, Çocukları Kurtarma ve Güçler',
      chestsTitle: 'Gizli Hazine Sandıkları',
      chestsDesc:
        'Her bölümdeki gizli platformlarda saklı sandıkları aç, +1 Ekstra Yıldız ve +15 Altın kazan!',
      cluesFeatureTitle: 'Kayıp Çocuk İpuçları',
      cluesFeatureDesc:
        'Kaçırılan çocukların izini sürmek için bölümlere bırakılmış parşömen ipuçlarını topla.',
      rescueFeatureTitle: 'Bossları Yen, Çocukları Kurtar',
      rescueFeatureDesc:
        'Her 5 bölümün sonundaki Boss kafesinde tutsak çocuklar var. 40. bölümde tüm çocuklar kurtulur!',
      powers: {
        shieldTitle: 'Kalkan Küresi',
        shieldDesc: '12 saniye boyunca hasarı emer; dikenlerden ve düşmanlardan korur.',
        magnetTitle: 'Altın Mıknatısı',
        magnetDesc: 'Yakındaki altınları ve yıldızları otomatik olarak kahramana çeker.',
        speedTitle: 'Turbo Hız',
        speedDesc: 'Hızı ve zıplamayı güçlendirir, Atılma (Shift) süresini kısaltır.',
        fireTitle: 'Ateş Küresi',
        fireDesc: 'Ateş tuzaklarından korur ve düşmanları temasla yok eder.',
      },
      controls: {
        dashTitle: 'Atılma (Shift) & Çift Zıplama:',
        dashDesc: 'Havada hızla ileri atıl ve çatlak duvarları kır.',
        slamTitle: 'Sert İniş (S / ↓):',
        slamDesc: 'Şok dalgası yaratır, zırhlıları ve Bossları ağır yaralar.',
        ironTitle: 'Demir Mod (E):',
        ironDesc: 'Suda dibe batmanı sağlar, rüzgara direnir ve ağır kutuları iter.',
      },
      enemiesTitle: 'Düşman Zayıflıkları ve Öngörülemez Hareketler',
      enemies: [
        { name: 'Zırhlı Kare', desc: 'Zayıflığı: Sert İniş (S/↓) veya Demir Mod tek atar; Atılma zırhını çatlatır!', color: 'text-slate-200' },
        { name: 'Alev Karesi', desc: 'Üstüne zıplamak yakar! Zayıflığı: Atılma (Shift) rüzgarı veya Sert İniş söndürür.', color: 'text-orange-400' },
        { name: 'Saldırgan Boğa', desc: 'Önden boynuzlar vurur! Zayıflığı: Duvara çarpıp sersemlediğinde veya arkadan vur.', color: 'text-rose-400' },
        { name: 'Bölünen Jel', desc: 'Normal ezmede 2 mini-kareye bölünür. Zayıflığı: Sert İniş (S/↓) veya Ateş bölerken yok eder!', color: 'text-emerald-400' },
        { name: 'Buz Büyücüsü', desc: 'Buz kalkanı 2 can taşır! Zayıflığı: Ateş Gücü buzunu anında eritir; Atılma kırar.', color: 'text-sky-400' },
        { name: 'Madenci Kare', desc: 'Sert kaskı tepeden sıçratır! Zayıflığı: Yandan Atılma (Shift) veya Sert İniş tekte devirir.', color: 'text-amber-300' },
        { name: 'Yaylı Sıçrayıcı & Zıpzıp', desc: 'Sürpriz yüksek sıçrayışlar yapar ve aniden terse döner! Havada yakala.', color: 'text-pink-400' },
        { name: 'Nişancı & Işınlayıcı', desc: 'Biri lazerle nişan alır, diğeri ışınlanıp aniden yön değiştirir!', color: 'text-purple-400' },
      ],
    },
    levelsScreen: {
      backHome: 'Ana Ekran',
      title: '40 Bölümlük Kurtarma Haritası',
      subtitle: 'Her diyarda ipuçlarını topla; her 5 bölümdeki Boss’u yenip çocukları ve Altın Anahtarı kurtar!',
      allOpen: 'Tüm Bölümler Açık',
      openAll: 'Tüm Bölümleri Aç',
      levelLabel: 'Bölüm',
      bestTime: (t) => `En İyi: ${t}sn`,
      notCompleted: 'Henüz tamamlanmadı',
      play: 'Oyna',
      locked: 'Kilitli',
      customTitle: 'Özel Bölümlerin',
      customSub: 'Bölüm Editörü ile tasarladığın haritalar burada saklanır.',
      createLevel: 'Yeni Bölüm Oluştur',
      noCustom: 'Henüz özel bir bölüm oluşturmadın. Editörü açarak kendi haritanı yapabilirsin.',
      customTag: 'Özel Harita',
      edit: 'Düzenle',
    },
    hud: {
      menu: 'Menü',
      levelWord: 'Bölüm',
      coins: 'Altın',
      score: 'Skor',
      time: 'Süre',
      clues: 'İpucu',
      ironMode: 'Demir Mod',
      normalMode: 'Normal Mod',
      showTouch: 'Dokunmatik Tuşlar',
      hideTouch: 'Tuşları Gizle',
      pauseBtn: 'Durdur',
      pauseTitle: 'Durdurma Menüsü',
      sfxVolume: 'Efekt Sesi',
      musicVolume: 'Müzik Sesi',
      muted: 'Kapalı',
      resume: 'Devam Et',
      restart: 'Yeniden Başlat',
      backMenu: 'Ana Menüye Dön',
      winTitle: 'Bölüm Tamamlandı!',
      finalWinTitle: 'KÖYÜN TÜM ÇOCUKLARI KURTARILDI!',
      finalWinBanner: 'Lav İmparatoru Küp yenildi! Çiftçi kahramanımız Kıpır tüm köy çocuklarını sağ salim eve getirdi!',
      kidsFreedBadge: (n) => `+${n} Köy Çocuğu Kurtarıldı!`,
      clueCollectedBadge: 'İpucu Parşömeni Bulundu!',
      bossKeyBadge: (n) => `+${n} Boss Anahtarı`,
      chestBadge: (n) => `+${n} Gizli Sandık (+${n}★)`,
      replay: 'Tekrar Oyna',
      nextLevel: 'Sonraki Bölüm',
      nextLevelAuto: (s) => `Sonraki bölüme geçiliyor (${s}sn)...`,
      lostTitle: '3 Canın da Bitti!',
      lostHint: 'Reklam izleyerek anında 3 can doldurabilir veya sürenin dolmasını bekleyebilirsin.',
      lostWaitingMsg: (heartsReady, s) => `Canlar doluyor (${heartsReady}/3) · Kalan süre: ${s}sn`,
      lostReadyMsg: '3 Canın tamamen doldu! Kaldığın yerden devam edebilirsin.',
      refillWithAdBtn: 'Reklam İzle · 3 Can Doldur',
      continueRefilledBtn: '3 Canla Kaldığın Yerden Devam Et',
      restartRefilledBtn: '3 Canla Bölümü Baştan Oyna',
      adRefillTitle: 'Acil 3 Can Doldurma',
      adRefillReward: 'Anında +3 Kalp (Tam Can)',
      dashReady: 'Atılma Hazır',
      dashWait: (s) => `Atılma: ${s}sn`,
      controlsDefault: 'Hareket: A/D · Zıpla (x2): Space/W · Atılma: Shift · Sert İniş: S/↓ · Demir Mod: E',
      biomeHints: {
        meadow: 'Yaz Çayırları: Bazı düşmanlar aniden terse yürür! Rampalarda hızlan ve sandıkları bul.',
        canyon: 'Kanyon: Zırhlılara Sert İniş (S/↓), Boğalara arkadan veya sersemlediğinde vur!',
        cave: 'Yeraltı Madeni: Madencilerin kaskını yandan Atılma (Shift) ile kır, ezicilerden kaç.',
        sky: 'Gökyüzü Krallığı: Rüzgar akımlarından yararlan, çöken bulutlarda hızlı ol!',
        water: 'Su Dünyası: Suda Space ile yüz! Dibe batmak ve anahtara basmak için Demir Mod (E) kullan.',
        lava: 'Lav Krallığı: Alev karelerini Atılma (Shift) ile söndür! Ateş Gücü seni lavdan korur.',
      },
      powerLabels: { shield: 'Kalkan', magnet: 'Mıknatıs', speed: 'Turbo', fire: 'Ateş' },
      floating: {
        clueFound: 'İPUCU BULUNDU!',
        kidsFreed: 'ÇOCUKLAR KURTULDU!',
        finalKidsFreed: 'TÜM ÇOCUKLAR KURTARILDI!',
        bossDefeated: 'BOSS YENİLDİ!',
        keyDropped: 'ANAHTAR DÜŞTÜ!',
      },
    },
    shop: {
      title: 'Köy & Çiftçi Mağazası',
      subtitle: 'Yıldız, Altın veya Reklam izleyerek yeni renkler, tipler ve şapkalar aç.',
      stars: 'Yıldız',
      coins: 'Altın',
      ads: 'Reklam',
      activeHero: 'Aktif Kahramanın',
      accessoryLabel: 'Aksesuar',
      tabs: { skins: 'Kıyafet / Renk', types: 'Karakter Tipi', accessories: 'Şapka & Aksesuar', ads: 'Reklam Ödülleri' },
      using: 'Kullanılıyor',
      equip: 'Kuşan',
      wear: 'Tak',
      wheelOnly: 'Şans Çarkından Çıkar',
      watchAdProgress: (c, req) => `Reklam İzle (${c}/${req})`,
      adBannerTitle: 'Reklam İzle, Kostüm & Aksesuar Kazan',
      adBannerDesc: 'Her izlediğin reklam sayacını artırır (+15 Altın hediye) ve hedefe ulaştığında özel kostümleri ücretsiz açar!',
      watchAdNow: 'Şimdi Reklam İzle (+1)',
      progress: (c, req) => `İlerleme: ${c}/${req} Reklam`,
      unlockedUse: 'Açıldı · Kullan',
    },
    wheel: {
      title: 'Şans Çarkı',
      subtitle: 'Bosslardan düşen Altın Anahtarlarla veya reklam izleyerek çarkı çevir!',
      keys: (n) => `${n} Anahtar`,
      congrats: 'TEBRİKLER!',
      info: 'Her 5 bölümün sonunda Boss’u yendiğinde yere Altın Anahtar düşer. Anahtarlarınla efsanevi kıyafetler ve aksesuarlar kazan!',
      spinning: 'Çark Dönüyor...',
      spinWithKey: '1 Anahtarla Çarkı Çevir',
      noKey: 'Anahtar Yok (Boss Kes)',
      watchAdFree: 'Reklam İzle · Ücretsiz Çevir',
    },
    story: {
      title: 'Köyün Kurtuluş Destanı',
      subtitle: 'Köyümüze saldırıp çocukları kaçıran Karanlık Küplere karşı çiftçimizin 8 aşamalı takibi.',
      worldGoal: 'Bölge Görevi',
      reached: 'Bu bölgeye erişimin açık',
      locked: 'Önceki bölgeyi tamamla',
      goWorld: 'Bu Dünyaya Git',
      clueStatus: (found, rescued) => `Bulunan İpucu: ${found} · Kurtarılan Çocuk: ${rescued}`,
      chapters: [
        {
          worldIndex: 1,
          title: 'Bölüm I: Çiftliğe Baskın & İlk İzler',
          range: 'Bölüm 1–5',
          summary:
            'Hasat mevsiminde sakin köyümüze saldıran Karanlık Küpler, köyün çocuklarını kafeslere kapatıp Yaz Çayırları üzerinden kaçırdı! Hasır şapkalı çiftçimiz Kıpır, çocukların düşürdüğü parşömen ipuçlarını toplayarak Çayır Devi Kare’nin peşine düştü.',
          bossName: 'Çayır Devi Kare',
          clueHint: 'İpucu 1: Çayırların doğusunda Kanyon’a giden tekerlek izleri ve çocuk mendilleri bulundu.',
        },
        {
          worldIndex: 2,
          title: 'Bölüm II: Kanyon’daki İpuçları',
          range: 'Bölüm 6–9',
          summary:
            'İlk çocukları çayır kafesinden kurtaran çiftçimiz, diğer çocukların Kızıl Kanyon’dan Yeraltı Madeni’ne indirildiğini öğrenen bir mektup buldu. Sarkaçları ve taş kapıları aşarak maden girişine ulaştı.',
          bossName: 'Kanyon Tuzakları',
          clueHint: 'İpucu 2: Maden vagonlarına bağlı halat izleri derin tünellere doğru uzanıyor.',
        },
        {
          worldIndex: 3,
          title: 'Bölüm III: Yeraltı Madeni Kafesleri',
          range: 'Bölüm 10–15',
          summary:
            'Karanlık maden galerilerinde çiftçimiz Demir Modu kuşanıp ezici taşların arasından ilerledi. Elmas Kralı’nı yenerek zindanda tutulan köy çocuklarını özgür bıraktı ve son kafilenin gökyüzüne çıkarıldığını öğrendi.',
          bossName: 'Yeraltı Elmas Kralı',
          clueHint: 'İpucu 3: Kırık parşömende "Bulut asansörüyle göğe çıkın" yazısı okundu.',
        },
        {
          worldIndex: 4,
          title: 'Bölüm IV: Bulutlarda Kurtarma',
          range: 'Bölüm 16–20',
          summary:
            'Rüzgar tünelleriyle bulutların üstüne çıkan çiftçi, İHA karelerin koruduğu gökyüzü adalarında çocukların bıraktığı renkli boncukları topladı. Bulut Lordu yenilince gökyüzündeki çocuklar serbest kaldı!',
          bossName: 'Bulut Lordu',
          clueHint: 'İpucu 4: Gökyüzü kafesinden düşen pusula Şelale Vadisi’ni gösteriyor.',
        },
        {
          worldIndex: 5,
          title: 'Bölüm V: Şelale İzleri',
          range: 'Bölüm 21–24',
          summary:
            'Yağmurlu şelalelerden aşağı inen kahramanımız, nehir kıyısında yeni ipucu notları keşfetti. Şelale Şövalyesi’ni alt ederek derin okyanusa inen geçidi açtı.',
          bossName: 'Şelale Şövalyesi',
          clueHint: 'İpucu 5: Su geçirmez şişedeki not: "Kardeşlerimizi Su Tapınağına götürdüler!"',
        },
        {
          worldIndex: 6,
          title: 'Bölüm VI: Derin Okyanus Kurtarışı',
          range: 'Bölüm 25–30',
          summary:
            'Suyun altında nefesini tutup torpido karelerden sıyrılan çiftçi, Kraken Küpü’nün inindeki kafesleri parçaladı! Kurtarılan çocuklar, son grubun Volkan’a götürüldüğünü haber verdi.',
          bossName: 'Derin Deniz Kraken Küpü',
          clueHint: 'İpucu 6: Kraken’in anahtarının yanında yanık bir harita parçası bulundu.',
        },
        {
          worldIndex: 7,
          title: 'Bölüm VII: Volkan Yolu Takibi',
          range: 'Bölüm 31–34',
          summary:
            'Kızgın kayalar üzerinde ilerleyen kahraman çiftçi, alev tuzakları arasından çocukların köy şapkasına ait bir kurdele buldu. Büyük final için Lav Krallığı kapısına dayandı.',
          bossName: 'Volkan Baronu',
          clueHint: 'İpucu 7: Küllerin arasında Lav İmparatoru’nun kalesine giden gizli geçit şifresi çözüldü.',
        },
        {
          worldIndex: 8,
          title: 'Bölüm VIII: Büyük Kurtuluş (Final)',
          range: 'Bölüm 35–40',
          summary:
            'Son mücadele! Ateş gayzerlerini ve lav nehirlerini aşan çiftçimiz Kıpır, 40. bölümde Lav İmparatoru Küp’ü alt ettiğinde kafes kapıları kırılır ve kaçırılan son köy çocukları da sevinçle eve döner!',
          bossName: 'Lav İmparatoru Küp',
          clueHint: 'Final: Lav İmparatoru yenildiğinde tüm köy çocukları özgürlüğüne kavuşur!',
        },
      ],
    },
    adModal: {
      brand: 'Küre TV · Sponsorlu Ödül Yayını',
      reward: 'Ödül:',
      ready: 'Ödülün hazır!',
      waitMsg: (s) => `Ödül için ${s} saniye kaldı...`,
      cancel: 'Vazgeç',
      claim: 'Ödülü Al',
      waiting: (s) => `Bekleniyor (${s}sn)`,
      adProgressTitle: 'Bonus Altın & Kostüm İlerlemesi',
      adProgressReward: '+1 Reklam İlerlemesi & +15 Altın',
      adWheelTitle: 'Şans Çarkı Ücretsiz Çevirme',
      adWheelReward: '1 Ücretsiz Şans Çarkı Çevirme',
    },
    pwa: {
      installApp: 'Uygulamayı Yükle',
      installIOS: 'Ana Ekrana Ekle',
      iosTitle: 'Rollbound’u Cihazına Ekle',
      iosStep1: 'Safari’nin altındaki Paylaş simgesine (kare ve yukarı ok) dokun.',
      iosStep2: '"Ana Ekrana Ekle" seçeneğine basarak tam ekran oyun modunda oyna.',
      close: 'Kapat',
      offlineBadge: 'Çevrimdışı Hazır · Yerel Kayıt Aktif',
    },
    storeFooter: {
      privacyBtn: 'Mağaza & Gizlilik Politikası',
      privacyTitle: 'Rollbound: Farm Rescue · Gizlilik & Mağaza Bilgisi',
      privacyBody:
        'Rollbound tüm ilerlemeni, özel bölümlerini, kostümlerini ve ayarlarını yalnızca kendi cihazında (çevrimdışı yerel depolama) saklar. Kişisel veri toplanmaz, üçüncü taraf takipçisi çalıştırılmaz; Google Play, App Store PWA ve masaüstü cihazlarda güvenle oynanır.',
      storeReadyTag: 'Rollbound v1.0 · Çevrimdışı PWA & Mobil Mağaza Uyumlu',
    },
    editor: {
      back: 'Geri',
      nameLabel: 'Bölüm Adı',
      themeLabel: 'Tema',
      reset: 'Sıfırla',
      save: 'Kaydet',
      saved: 'Kaydedildi',
      testPlay: 'Test Et ve Oyna',
      cameraScroll: 'Kamera Kaydır',
      defaultWorld: 'Özel',
      defaultName: 'Özel Bölümüm',
      defaultSub: 'Oyuncu Tasarımı',
      tools: {
        solid: 'Zemin Blok',
        cracked: 'Kırılır Blok',
        bounce: 'Zıplama Jeli',
        crate: 'Kutu',
        spring: 'Yay',
        spikes: 'Diken',
        acid: 'Asit Havuzu',
        enemy_patrol: 'Kara Kare',
        enemy_pouncer: 'Yaylı Sıçrayıcı',
        enemy_armored: 'Zırhlı Kare',
        enemy_shooter: 'Nişancı Kare',
        enemy_charger: 'Saldırgan Boğa',
        enemy_splitter: 'Bölünen Jel',
        enemy_freezer: 'Buz Büyücüsü',
        enemy_teleporter: 'Işınlayıcı',
        coin: 'Altın',
        star: 'Yıldız',
        checkpoint: 'Bayrak',
        spawn: 'Başlangıç',
        goal: 'Bitiş Kapısı',
        eraser: 'Silgi',
      },
    },
    catalogNames: {
      skins: {
        classic: { name: 'Klasik Kırmızı', desc: 'Çiftçi Kıpır’ın sıcak tarla kırmızısı.' },
        emerald: { name: 'Zümrüt Çayır', desc: 'Yaz çayırlarının canlı yeşil enerjisi.' },
        gold: { name: 'Altın Başak', desc: 'Parlak hasat altını kaplama.' },
        cyber: { name: 'Siber Turkuaz', desc: 'Yüksek enerjili turkuaz çekirdek.' },
        candy: { name: 'Şeker Pembe', desc: 'Reklam ödülüyle veya yıldızla açılan neşeli stil.' },
        galaxy: { name: 'Mor Galaksi', desc: 'Yıldız tozuyla parlayan mor kozmik renk.' },
        magma: { name: 'Magma Çekirdeği', desc: 'Volkanik ateşten dövülmüş kor zırh.' },
        frost: { name: 'Buz Kristali', desc: 'Derin okyanusların berrak safir rengi.' },
        shadow: { name: 'Gece Gölgesi', desc: 'Şans Çarkı ustaları için koyu zırh.' },
        rainbow: { name: 'Gökkuşağı Prizma', desc: 'Efsanevi Şans Çarkı büyük ödülü!' },
      },
      charTypes: {
        classic: { name: 'Köylü Çiftçi', desc: 'Mavi tulumlu, güleç yüzlü cesur köy çiftçisi.' },
        ninja: { name: 'Gölge Ninja', desc: 'Keskin bakışlı ninja maskesi ve dövüş stili.' },
        robot: { name: 'Siber Bot', desc: 'LED vizörlü, antenli ve mekanik gövdeli robot küre.' },
        knight: { name: 'Cesur Şövalye', desc: 'Çelik vizörlü ve zırh perçinli şövalye küre.' },
        slime: { name: 'Jöle Damla', desc: 'İçinde baloncuklar yüzen parlak jel küre.' },
      },
      accessories: {
        none: { name: 'Şapkasız', desc: 'Sade ve doğal görünüm.' },
        straw_hat: { name: 'Hasır Çiftçi Şapkası', desc: 'Köy çiftçisinin örme hasır güneş şapkası.' },
        headphones: { name: 'Müzik Kulaklığı', desc: '1 reklam izleyerek veya yıldızla hemen aç!' },
        headband: { name: 'Uçuşan Ninja Bandı', desc: 'Rüzgarda dalgalanan kahraman bandı.' },
        sunglasses: { name: 'Güneş Gözlüğü', desc: 'Yaz çayırlarında havalı bir tarz.' },
        wizard_hat: { name: 'Büyücü Şapkası', desc: 'Yıldızlı sivri şapka. Gizemli kaşifler için.' },
        crown: { name: 'Altın Kral Tacı', desc: 'Küp Kralı’nı dize getiren gerçek hükümdar tacı.' },
        horns: { name: 'Ateş Boynuzları', desc: '3 reklam izleyerek veya lav diyarından aç!' },
        halo: { name: 'Işık Halesi', desc: 'Şans Çarkı’ndan çıkan efsanevi altın hale.' },
      },
      wheelSlices: {
        w1: 'Gökkuşağı Kıyafet',
        w2: '+40 Altın',
        w3: 'Işık Halesi',
        w4: '+4 Yıldız',
        w5: 'Gece Gölgesi',
        w6: 'Kral Tacı',
        w7: 'Gölge Ninja',
        w8: '+75 Altın',
      },
    },
  },

  en: {
    gameTitle: 'Rollbound: Farm Rescue',
    langLabel: 'Language',
    themeLabel: 'Theme',
    themes: {
      emerald: 'Forest Emerald',
      amber: 'Harvest Gold',
      twilight: 'Twilight Indigo',
      crimson: 'Volcano Crimson',
    },
    biomes: {
      meadow: 'Summer Meadows',
      canyon: 'Red Canyon',
      cave: 'Underground Mine',
      sky: 'Sky Kingdom',
      water: 'Ocean Depths',
      lava: 'Lava Empire',
    },
    nav: {
      home: 'Home',
      levels: '40 Levels',
      shop: 'Shop',
      wheel: 'Prize Wheel',
      story: 'Story',
      editor: 'Editor',
      playNow: 'Play Now',
    },
    home: {
      statsLine: (spendable, coins, keys, clues, kids) =>
        `${spendable} Stars · ${coins} Coins · ${keys} Keys · ${clues} Clues · ${kids} Kids Rescued`,
      heroTitle: 'The Farmer’s Great Rescue Quest.',
      heroDesc:
        'Shadow Cubes raided our peaceful farming village and kidnapped the children! Play as our straw-hat farmer Kipir across 8 vibrant nature realms, gather hidden clue scrolls, and defeat every Boss to rescue the village children.',
      startBtn: (lvlIndex, lvlName) => `Continue Quest · Level ${lvlIndex}: ${lvlName}`,
      mapBtn: '40-Level World Map',
      shopBtn: 'Shop & Outfits',
      wheelBtn: 'Prize Wheel',
      keysCount: (n) => `${n} Keys`,
      storyBtn: 'Village Story',
      adBtn: 'Watch Ad (+15 Coins)',
      editorBtn: 'Level Editor',
      activeHero: 'Active Farmer Hero',
      customize: 'Customize',
      stars: 'Stars',
      coins: 'Coins',
      keys: 'Keys',
      cluesFound: 'Clues',
      kidsRescued: 'Rescued',
      featuresTitle: 'Clues, Child Rescue & Power-Ups',
      chestsTitle: 'Hidden Treasure Chests',
      chestsDesc: 'Reach secret high ledges in each level to unlock +1 Bonus Star and +15 Coins!',
      cluesFeatureTitle: 'Missing Children Clues',
      cluesFeatureDesc: 'Collect rolled clue scrolls hidden in the stages to track where the kidnappers fled.',
      rescueFeatureTitle: 'Defeat Bosses, Free Kids',
      rescueFeatureDesc:
        'Each Boss guards caged village children. Beat the final Lava Emperor at Level 40 to free them all!',
      powers: {
        shieldTitle: 'Shield Orb',
        shieldDesc: 'Absorbs one hit from spikes, mines, or enemies for 12 seconds.',
        magnetTitle: 'Coin Magnet',
        magnetDesc: 'Automatically pulls nearby coins and stars toward your farmer.',
        speedTitle: 'Turbo Speed',
        speedDesc: 'Boosts movement speed, jump height, and halves Dash cooldown.',
        fireTitle: 'Fire Aura',
        fireDesc: 'Protects against flames and defeats enemies on contact.',
      },
      controls: {
        dashTitle: 'Dash (Shift) & Double Jump:',
        dashDesc: 'Burst forward mid-air and smash through cracked stone walls.',
        slamTitle: 'Ground Slam (S / ↓):',
        slamDesc: 'Creates a shockwave that crushes armored foes and stuns Bosses.',
        ironTitle: 'Iron Mode (E):',
        ironDesc: 'Sink underwater to press switches, resist wind, and push heavy crates.',
      },
      enemiesTitle: 'Enemy Weaknesses & Unpredictable AI',
      enemies: [
        { name: 'Armored Cube', desc: 'Weakness: Ground Slam (S/↓) or Iron Mode 1-shots it! Dash cracks armor.', color: 'text-slate-200' },
        { name: 'Ember Cube', desc: 'Stomping burns you! Weakness: Dash (Shift) wind or Ground Slam extinguishes it.', color: 'text-orange-400' },
        { name: 'Raging Charger', desc: 'Front horns hurt! Weakness: Hit from behind or stomp while dizzy after wall crash.', color: 'text-rose-400' },
        { name: 'Splitter Slime', desc: 'Stomps split it in 2! Weakness: Ground Slam (S/↓) or Fire Aura erases it cleanly.', color: 'text-emerald-400' },
        { name: 'Frost Caster', desc: '2-HP ice barrier! Weakness: Fire Power melts it in 1 hit; Dash shatters ice.', color: 'text-sky-400' },
        { name: 'Miner Cube', desc: 'Hard hat bounces light stomps! Weakness: Side Dash (Shift) or Slam KOs fast.', color: 'text-amber-300' },
        { name: 'Spring Pouncer & Jumper', desc: 'Leaps in high arcs, pauses & suddenly reverses walk! Catch mid-air for bonus.', color: 'text-pink-400' },
        { name: 'Shooter & Teleporter', desc: 'Aimed plasma shots, sudden blink turns, and unpredictable patrol reversals!', color: 'text-purple-400' },
      ],
    },
    levelsScreen: {
      backHome: 'Home',
      title: '40-Level Rescue Map',
      subtitle: 'Gather clue scrolls in every realm and beat each Boss every 5 levels to free the children!',
      allOpen: 'All Levels Unlocked',
      openAll: 'Unlock All Levels',
      levelLabel: 'Level',
      bestTime: (t) => `Best: ${t}s`,
      notCompleted: 'Not completed yet',
      play: 'Play',
      locked: 'Locked',
      customTitle: 'Your Custom Levels',
      customSub: 'Maps created in the Level Editor are saved locally here.',
      createLevel: 'Create New Level',
      noCustom: 'No custom levels yet. Open the Editor to design your own stage.',
      customTag: 'Custom Map',
      edit: 'Edit',
    },
    hud: {
      menu: 'Menu',
      levelWord: 'Level',
      coins: 'Coins',
      score: 'Score',
      time: 'Time',
      clues: 'Clue',
      ironMode: 'Iron Mode',
      normalMode: 'Normal Mode',
      showTouch: 'Touch Controls',
      hideTouch: 'Hide Touch',
      pauseBtn: 'Pause',
      pauseTitle: 'Pause Menu',
      sfxVolume: 'SFX Volume',
      musicVolume: 'Music Volume',
      muted: 'Muted',
      resume: 'Resume',
      restart: 'Restart',
      backMenu: 'Return to Menu',
      winTitle: 'Level Complete!',
      finalWinTitle: 'ALL VILLAGE CHILDREN RESCUED!',
      finalWinBanner: 'The Lava Emperor is defeated! Our brave farmer Kipir brought every village child safely home!',
      kidsFreedBadge: (n) => `+${n} Village Kids Rescued!`,
      clueCollectedBadge: 'Clue Scroll Found!',
      bossKeyBadge: (n) => `+${n} Boss Key`,
      chestBadge: (n) => `+${n} Secret Chest (+${n}★)`,
      replay: 'Play Again',
      nextLevel: 'Next Level',
      nextLevelAuto: (s) => `Starting next level in ${s}s...`,
      lostTitle: 'Out of 3 Hearts!',
      lostHint: 'Watch a short ad to refill all 3 hearts instantly, or wait for them to recharge.',
      lostWaitingMsg: (heartsReady, s) => `Recharging hearts (${heartsReady}/3) · ${s}s left`,
      lostReadyMsg: 'All 3 hearts refilled! Ready to continue.',
      refillWithAdBtn: 'Watch Ad · Refill 3 Hearts',
      continueRefilledBtn: 'Continue from Checkpoint (3♥)',
      restartRefilledBtn: 'Restart Level (3♥)',
      adRefillTitle: 'Instant 3-Heart Refill',
      adRefillReward: 'Full 3 Hearts Restored',
      dashReady: 'Dash Ready',
      dashWait: (s) => `Dash: ${s}s`,
      controlsDefault: 'Move: A/D · Jump (x2): Space/W · Dash: Shift · Slam: S/↓ · Iron Mode: E',
      biomeHints: {
        meadow: 'Summer Meadows: Watch for enemies that suddenly reverse! Ride slopes & find secret chests.',
        canyon: 'Red Canyon: Use Slam (S/↓) on Armored foes and strike Chargers while dizzy!',
        cave: 'Underground Mine: Dash (Shift) through Miner hard hats & smash cracked walls.',
        sky: 'Sky Kingdom: Ride upward wind lifts and leap quickly across crumbling clouds.',
        water: 'Ocean Depths: Swim with Space! Toggle Iron Mode (E) to sink and press deep switches.',
        lava: 'Lava Empire: Dash (Shift) extinguishes Ember foes! Fire Aura protects you from magma.',
      },
      powerLabels: { shield: 'Shield', magnet: 'Magnet', speed: 'Turbo', fire: 'Fire' },
      floating: {
        clueFound: 'CLUE FOUND!',
        kidsFreed: 'KIDS RESCUED!',
        finalKidsFreed: 'ALL KIDS FREE!',
        bossDefeated: 'BOSS DEFEATED!',
        keyDropped: 'KEY DROPPED!',
      },
    },
    shop: {
      title: 'Village & Farmer Shop',
      subtitle: 'Unlock skins, character types, and hats using Stars, Coins, or Rewarded Ads.',
      stars: 'Stars',
      coins: 'Coins',
      ads: 'Ads',
      activeHero: 'Active Hero',
      accessoryLabel: 'Accessory',
      tabs: { skins: 'Skins / Colors', types: 'Character Type', accessories: 'Hats & Gear', ads: 'Ad Rewards' },
      using: 'Equipped',
      equip: 'Equip',
      wear: 'Wear',
      wheelOnly: 'Prize Wheel Exclusive',
      watchAdProgress: (c, req) => `Watch Ad (${c}/${req})`,
      adBannerTitle: 'Watch Ads to Unlock Outfits & Gear',
      adBannerDesc: 'Each ad watched grants +15 Coins and advances unlock milestones for free!',
      watchAdNow: 'Watch Ad Now (+1)',
      progress: (c, req) => `Progress: ${c}/${req} Ads`,
      unlockedUse: 'Unlocked · Equip',
    },
    wheel: {
      title: 'Prize Wheel',
      subtitle: 'Spin using Boss Golden Keys or by watching a short rewarded ad!',
      keys: (n) => `${n} Keys`,
      congrats: 'CONGRATULATIONS!',
      info: 'Every 5th level Boss drops a Golden Key. Spin the wheel to win legendary skins and hats!',
      spinning: 'Spinning...',
      spinWithKey: 'Spin with 1 Key',
      noKey: 'No Keys (Defeat a Boss)',
      watchAdFree: 'Watch Ad · Free Spin',
    },
    story: {
      title: 'The Village Rescue Saga',
      subtitle: 'Follow our farmer hero across 8 realms to track clues and rescue the kidnapped children.',
      worldGoal: 'Realm Objective',
      reached: 'Realm unlocked',
      locked: 'Complete the previous realm',
      goWorld: 'Go to Realm',
      clueStatus: (found, rescued) => `Clues Found: ${found} · Children Rescued: ${rescued}`,
      chapters: [
        {
          worldIndex: 1,
          title: 'Chapter I: Village Raid & First Clues',
          range: 'Levels 1–5',
          summary:
            'During harvest season, Shadow Cubes raided our peaceful village and carried the children away across the Summer Meadows! Farmer Kipir grabs his straw hat, gathers dropped clue scrolls, and confronts the Meadow Giant Cube.',
          bossName: 'Meadow Giant Cube',
          clueHint: 'Clue 1: Wagon tracks and ribbons lead east toward the Red Canyon.',
        },
        {
          worldIndex: 2,
          title: 'Chapter II: Canyon Trail',
          range: 'Levels 6–9',
          summary:
            'After freeing the first cage in the meadows, our farmer discovers a note revealing the remaining children were taken down into the Underground Mine.',
          bossName: 'Canyon Traps',
          clueHint: 'Clue 2: Rope marks near the mine carts descend deep underground.',
        },
        {
          worldIndex: 3,
          title: 'Chapter III: Underground Mine Cages',
          range: 'Levels 10–15',
          summary:
            'Using Iron Mode among mine crushers, Kipir defeats the Underground Diamond King, unlocking the mine cages only to learn the last convoy ascended into the clouds.',
          bossName: 'Diamond Mine King',
          clueHint: 'Clue 3: A torn scroll reads: "Follow the wind lift above the clouds."',
        },
        {
          worldIndex: 4,
          title: 'Chapter IV: Rescue Above the Clouds',
          range: 'Levels 16–20',
          summary:
            'Soaring on upward wind currents past Sky Drones, the farmer follows colorful beads dropped by the children and defeats the Cloud Lord.',
          bossName: 'Cloud Lord',
          clueHint: 'Clue 4: A brass compass points down toward Waterfall Valley.',
        },
        {
          worldIndex: 5,
          title: 'Chapter V: Waterfall Clues',
          range: 'Levels 21–24',
          summary:
            'Racing through misty rivers and lush falls, Kipir uncovers a sealed bottle message before besting the Waterfall Knight.',
          bossName: 'Waterfall Knight',
          clueHint: 'Clue 5: Message in a bottle: "They took the children to the Ocean Temple!"',
        },
        {
          worldIndex: 6,
          title: 'Chapter VI: Ocean Depths Rescue',
          range: 'Levels 25–30',
          summary:
            'Diving past sea mines and torpedoes, our hero shatters the Kraken Cube’s underwater cage. The freed kids point toward the scorching Volcano Road.',
          bossName: 'Deep Sea Kraken Cube',
          clueHint: 'Clue 6: A scorched map fragment points toward the Lava Empire.',
        },
        {
          worldIndex: 7,
          title: 'Chapter VII: Volcano Pursuit',
          range: 'Levels 31–34',
          summary:
            'Navigating fiery cliffs and crushers, the farmer recovers a tiny straw hat ribbon and breaks through to the Lava Kingdom gates.',
          bossName: 'Volcano Baron',
          clueHint: 'Clue 7: The secret cipher to the Lava Emperor’s throne room is decoded.',
        },
        {
          worldIndex: 8,
          title: 'Chapter VIII: The Final Rescue',
          range: 'Levels 35–40',
          summary:
            'The final showdown! Leap over geysers and magma rivers to defeat the Lava Emperor Cube at Level 40 and bring every last village child safely home!',
          bossName: 'Lava Emperor Cube',
          clueHint: 'Finale: Defeating the Lava Emperor frees all remaining village children!',
        },
      ],
    },
    adModal: {
      brand: 'Sphere TV · Rewarded Broadcast',
      reward: 'Reward:',
      ready: 'Reward ready!',
      waitMsg: (s) => `${s} seconds remaining...`,
      cancel: 'Cancel',
      claim: 'Claim Reward',
      waiting: (s) => `Wait (${s}s)`,
      adProgressTitle: 'Bonus Coins & Outfit Progress',
      adProgressReward: '+1 Ad Progress & +15 Coins',
      adWheelTitle: 'Free Prize Wheel Spin',
      adWheelReward: '1 Free Prize Wheel Spin',
    },
    pwa: {
      installApp: 'Install App',
      installIOS: 'Add to Home Screen',
      iosTitle: 'Install Rollbound: Farm Rescue',
      iosStep1: 'Tap the Share icon (square with upward arrow) in Safari.',
      iosStep2: 'Choose "Add to Home Screen" for full-screen app play.',
      close: 'Close',
      offlineBadge: 'Offline Mode · Local Save Active',
    },
    storeFooter: {
      privacyBtn: 'Store & Privacy Policy',
      privacyTitle: 'Rollbound: Farm Rescue · Privacy & Store Compliance',
      privacyBody:
        'Rollbound stores all game progress, custom levels, skins, and preferences strictly on your device using offline local storage. No personal data is collected or transmitted to external tracking servers. Ready for App Store / Google Play PWA deployment.',
      storeReadyTag: 'Rollbound v1.0 · Store-Ready Offline PWA',
    },
    editor: {
      back: 'Back',
      nameLabel: 'Level Name',
      themeLabel: 'Biome',
      reset: 'Reset',
      save: 'Save',
      saved: 'Saved',
      testPlay: 'Play Test',
      cameraScroll: 'Scroll Camera',
      defaultWorld: 'Custom',
      defaultName: 'My Custom Level',
      defaultSub: 'Player Creation',
      tools: {
        solid: 'Ground Block',
        cracked: 'Cracked Wall',
        bounce: 'Bounce Pad',
        crate: 'Crate',
        spring: 'Spring',
        spikes: 'Spikes',
        acid: 'Acid Pool',
        enemy_patrol: 'Shadow Cube',
        enemy_pouncer: 'Spring Pouncer',
        enemy_armored: 'Armored Cube',
        enemy_shooter: 'Shooter Cube',
        enemy_charger: 'Raging Charger',
        enemy_splitter: 'Splitter Slime',
        enemy_freezer: 'Frost Caster',
        enemy_teleporter: 'Void Teleporter',
        coin: 'Coin',
        star: 'Star',
        checkpoint: 'Checkpoint',
        spawn: 'Spawn',
        goal: 'Goal Gate',
        eraser: 'Eraser',
      },
    },
    catalogNames: {
      skins: {
        classic: { name: 'Harvest Red', desc: 'Our farmer hero’s classic warm crimson.' },
        emerald: { name: 'Meadow Emerald', desc: 'Vibrant energy of sunlit summer fields.' },
        gold: { name: 'Golden Wheat', desc: 'Shining harvest gold finish.' },
        cyber: { name: 'Cyber Cyan', desc: 'High-energy turquoise core.' },
        candy: { name: 'Candy Pink', desc: 'Cheerful style unlocked via stars or ads.' },
        galaxy: { name: 'Cosmic Violet', desc: 'Stardust purple glow.' },
        magma: { name: 'Magma Core', desc: 'Forged in volcanic embers.' },
        frost: { name: 'Ocean Sapphire', desc: 'Crystal blue from deep seas.' },
        shadow: { name: 'Night Shadow', desc: 'Dark stealth armor from the Prize Wheel.' },
        rainbow: { name: 'Rainbow Prism', desc: 'Legendary Prize Wheel grand reward!' },
      },
      charTypes: {
        classic: { name: 'Village Farmer', desc: 'Brave villager in denim overalls with a warm smile.' },
        ninja: { name: 'Shadow Ninja', desc: 'Sharp-eyed ninja mask and stealth look.' },
        robot: { name: 'Cyber Bot', desc: 'Mechanical sphere with glowing LED visor and antenna.' },
        knight: { name: 'Brave Knight', desc: 'Riveted steel visor armor.' },
        slime: { name: 'Jelly Drop', desc: 'Glossy gel sphere with floating bubbles.' },
      },
      accessories: {
        none: { name: 'No Hat', desc: 'Clean natural look.' },
        straw_hat: { name: 'Farmer Straw Hat', desc: 'Woven golden straw sun hat with a red band.' },
        headphones: { name: 'Music Headphones', desc: 'Unlock with 1 ad or stars!' },
        headband: { name: 'Flowing Headband', desc: 'Heroic scarf fluttering in the breeze.' },
        sunglasses: { name: 'Cool Shades', desc: 'Sunny style for summer meadows.' },
        wizard_hat: { name: 'Wizard Hat', desc: 'Starry pointed hat for curious explorers.' },
        crown: { name: 'Golden Crown', desc: 'Royal crown for defeating the Cube Kings.' },
        horns: { name: 'Flame Horns', desc: 'Unlock with 3 ads or lava stars!' },
        halo: { name: 'Light Halo', desc: 'Legendary golden halo from the Prize Wheel.' },
      },
      wheelSlices: {
        w1: 'Rainbow Skin',
        w2: '+40 Coins',
        w3: 'Light Halo',
        w4: '+4 Stars',
        w5: 'Night Shadow',
        w6: 'Gold Crown',
        w7: 'Shadow Ninja',
        w8: '+75 Coins',
      },
    },
  },

  ru: {
    gameTitle: 'Rollbound · Сага Фермера',
    langLabel: 'Язык',
    themeLabel: 'Тема',
    themes: {
      emerald: 'Лесной изумруд',
      amber: 'Золотой урожай',
      twilight: 'Ночной индиго',
      crimson: 'Вулканический алый',
    },
    biomes: {
      meadow: 'Летние луга',
      canyon: 'Красный каньон',
      cave: 'Подземная шахта',
      sky: 'Небесное королевство',
      water: 'Морские глубины',
      lava: 'Империя лавы',
    },
    nav: {
      home: 'Главная',
      levels: '40 Уровней',
      shop: 'Магазин',
      wheel: 'Колесо удачи',
      story: 'Сюжет',
      editor: 'Редактор',
      playNow: 'Играть',
    },
    home: {
      statsLine: (spendable, coins, keys, clues, kids) =>
        `${spendable} Звёзд · ${coins} Монет · ${keys} Ключей · ${clues} Улик · ${kids} Детей спасено`,
      heroTitle: 'Великое спасение фермера.',
      heroDesc:
        'Тёмные Кубы напали на нашу мирную деревню и похитили детей! Наш смелый фермер в соломенной шляпе отправляется через 8 природных миров, чтобы собрать улики, победить боссов и спасти всех деревенских детей.',
      startBtn: (lvlIndex, lvlName) => `Продолжить · Уровень ${lvlIndex}: ${lvlName}`,
      mapBtn: 'Карта (40 уровней)',
      shopBtn: 'Магазин костюмов',
      wheelBtn: 'Колесо удачи',
      keysCount: (n) => `${n} Ключей`,
      storyBtn: 'История деревни',
      adBtn: 'Реклама (+15 Монет)',
      editorBtn: 'Редактор уровней',
      activeHero: 'Активный фермер',
      customize: 'Настроить',
      stars: 'Звёзды',
      coins: 'Монеты',
      keys: 'Ключи',
      cluesFound: 'Улики',
      kidsRescued: 'Спасено',
      featuresTitle: 'Улики, спасение детей и усиления',
      chestsTitle: 'Секретные сундуки',
      chestsDesc: 'Находите тайные платформы на уровнях и получайте +1 Звезду и +15 Монет!',
      cluesFeatureTitle: 'Улики похищения',
      cluesFeatureDesc: 'Собирайте свитки-улики на уровнях, чтобы отследить путь похитителей детей.',
      rescueFeatureTitle: 'Побеждай боссов — спасай детей',
      rescueFeatureDesc:
        'Каждый босс охраняет клетку с детьми. Победите Императора Лавы на 40-м уровне и освободите всех!',
      powers: {
        shieldTitle: 'Сфера щита',
        shieldDesc: 'Поглощает 1 удар от шипов, мин и врагов в течение 12 секунд.',
        magnetTitle: 'Магнит монет',
        magnetDesc: 'Автоматически притягивает ближайшие монеты и звёзды к герою.',
        speedTitle: 'Турбо-скорость',
        speedDesc: 'Увеличивает скорость, высоту прыжка и ускоряет откат Рывка.',
        fireTitle: 'Огненная аура',
        fireDesc: 'Защищает от огня и уничтожает врагов при касании.',
      },
      controls: {
        dashTitle: 'Рывок (Shift) и Двойной прыжок:',
        dashDesc: 'Стремительно летите вперёд и ломайте треснувшие стены.',
        slamTitle: 'Удар вниз (S / ↓):',
        slamDesc: 'Создаёт ударную волну, пробивая броню врагов и оглушая боссов.',
        ironTitle: 'Железный режим (E):',
        ironDesc: 'Погружайтесь под воду, сопротивляйтесь ветру и двигайте тяжёлые ящики.',
      },
      enemiesTitle: 'Слабости врагов и непредсказуемое поведение',
      enemies: [
        { name: 'Бронированный куб', desc: 'Слабость: Удар вниз (S/↓) или Железо сносят сразу; Рывок пробивает броню.', color: 'text-slate-200' },
        { name: 'Огненный куб', desc: 'Прыжок сверху обжигает! Слабость: ветер от Рывка (Shift) или Удар вниз тушит пламя.', color: 'text-orange-400' },
        { name: 'Бешеный бык', desc: 'Рога спереди опасны! Слабость: бей сзади или сверху, когда он оглушён у стены.', color: 'text-rose-400' },
        { name: 'Делящийся слизень', desc: 'Обычный удар делит на 2 куба! Слабость: Удар вниз или Огонь уничтожают целиком.', color: 'text-emerald-400' },
        { name: 'Ледяной маг', desc: '2 ед. ледяной защиты! Слабость: Огненная аура растапливает за 1 удар.', color: 'text-sky-400' },
        { name: 'Куб-шахтёр', desc: 'Каска отражает лёгкие прыжки! Слабость: боковой Рывок (Shift) или Удар вниз.', color: 'text-amber-300' },
        { name: 'Прыгун-охотник', desc: 'Совершает высокие прыжки и внезапно меняет направление ходьбы!', color: 'text-pink-400' },
        { name: 'Стрелок и Телепорт', desc: 'Лазерное наведение, телепортация и внезапные развороты на платформе.', color: 'text-purple-400' },
      ],
    },
    levelsScreen: {
      backHome: 'Главная',
      title: 'Карта спасения (40 уровней)',
      subtitle: 'Ищите улики в каждом мире и побеждайте боссов каждые 5 уровней, чтобы спасти детей!',
      allOpen: 'Все уровни открыты',
      openAll: 'Открыть все уровни',
      levelLabel: 'Уровень',
      bestTime: (t) => `Рекорд: ${t}с`,
      notCompleted: 'Ещё не пройдено',
      play: 'Играть',
      locked: 'Закрыто',
      customTitle: 'Ваши уровни',
      customSub: 'Карты, созданные в редакторе, хранятся здесь.',
      createLevel: 'Создать уровень',
      noCustom: 'Пока нет своих уровней. Откройте редактор и создайте собственный мир.',
      customTag: 'Свой уровень',
      edit: 'Изменить',
    },
    hud: {
      menu: 'Меню',
      levelWord: 'Уровень',
      coins: 'Монеты',
      score: 'Счёт',
      time: 'Время',
      clues: 'Улика',
      ironMode: 'Железный',
      normalMode: 'Обычный',
      showTouch: 'Экранные кнопки',
      hideTouch: 'Скрыть кнопки',
      pauseBtn: 'Пауза',
      pauseTitle: 'Меню паузы',
      sfxVolume: 'Громкость эффектов',
      musicVolume: 'Громкость музыки',
      muted: 'Выкл.',
      resume: 'Продолжить',
      restart: 'Начать заново',
      backMenu: 'В главное меню',
      winTitle: 'Уровень пройден!',
      finalWinTitle: 'ВСЕ ДЕРЕВЕНСКИЕ ДЕТИ СПАСЕНЫ!',
      finalWinBanner: 'Император Лавы повержен! Смелый фермер благополучно вернул всех детей домой!',
      kidsFreedBadge: (n) => `+${n} детей освобождено!`,
      clueCollectedBadge: 'Свиток-улика найден!',
      bossKeyBadge: (n) => `+${n} Ключ босса`,
      chestBadge: (n) => `+${n} Секретный сундук (+${n}★)`,
      replay: 'Переиграть',
      nextLevel: 'Следующий уровень',
      nextLevelAuto: (s) => `Следующий уровень через ${s}с...`,
      lostTitle: 'Закончились все 3 сердца!',
      lostHint: 'Посмотрите рекламу для мгновенного восстановления 3 сердец или подождите перезарядку.',
      lostWaitingMsg: (heartsReady, s) => `Восстановление (${heartsReady}/3) · Осталось ${s}с`,
      lostReadyMsg: 'Все 3 сердца восстановлены! Можно продолжать.',
      refillWithAdBtn: 'Реклама · Пополнить 3 сердца',
      continueRefilledBtn: 'Продолжить с чекпоинта (3♥)',
      restartRefilledBtn: 'Начать уровень заново (3♥)',
      adRefillTitle: 'Мгновенное пополнение 3 сердец',
      adRefillReward: 'Полные 3 сердца',
      dashReady: 'Рывок готов',
      dashWait: (s) => `Рывок: ${s}с`,
      controlsDefault: 'Движение: A/D · Прыжок (x2): Space/W · Рывок: Shift · Удар: S/↓ · Железо: E',
      biomeHints: {
        meadow: 'Летние луга: враги могут внезапно развернуться! Разгоняйтесь на склонах и ищите сундуки.',
        canyon: 'Красный каньон: пробивайте броню Ударом вниз (S/↓) и атакуйте быка с тыла.',
        cave: 'Подземная шахта: сбивайте каски Рывком (Shift) и крушите треснувшие стены.',
        sky: 'Небесное королевство: используйте потоки ветра и быстро пробегайте облачные мосты.',
        water: 'Морские глубины: плывите на Space, а в Железном режиме (E) опускайтесь на дно.',
        lava: 'Империя лавы: тушите Огненных врагов Рывком (Shift)! Огненная аура спасает от лавы.',
      },
      powerLabels: { shield: 'Щит', magnet: 'Магнит', speed: 'Турбо', fire: 'Огонь' },
      floating: {
        clueFound: 'УЛИКА НАЙДЕНА!',
        kidsFreed: 'ДЕТИ СПАСЕНЫ!',
        finalKidsFreed: 'ВСЕ ДЕТИ СВОБОДНЫ!',
        bossDefeated: 'БОСС ПОВЕРЖЕН!',
        keyDropped: 'КЛЮЧ ВЫПАЛ!',
      },
    },
    shop: {
      title: 'Деревенская лавка',
      subtitle: 'Открывайте цвета, образы и шляпы за Звёзды, Монеты или просмотр рекламы.',
      stars: 'Звёзд',
      coins: 'Монет',
      ads: 'Реклам',
      activeHero: 'Текущий герой',
      accessoryLabel: 'Аксессуар',
      tabs: { skins: 'Цвета / Окрас', types: 'Тип героя', accessories: 'Шляпы и вещи', ads: 'За рекламу' },
      using: 'Надето',
      equip: 'Выбрать',
      wear: 'Надеть',
      wheelOnly: 'Только в Колесе удачи',
      watchAdProgress: (c, req) => `Реклама (${c}/${req})`,
      adBannerTitle: 'Смотри рекламу и получай награды',
      adBannerDesc: 'Каждый просмотр даёт +15 Монет и приближает бесплатное открытие редких костюмов!',
      watchAdNow: 'Смотреть (+1)',
      progress: (c, req) => `Прогресс: ${c}/${req} просмотров`,
      unlockedUse: 'Открыто · Надеть',
    },
    wheel: {
      title: 'Колесо удачи',
      subtitle: 'Крутите колесо за Золотые ключи боссов или за просмотр рекламы!',
      keys: (n) => `${n} Ключей`,
      congrats: 'ПОЗДРАВЛЯЕМ!',
      info: 'Каждые 5 уровней с босса падает Золотой ключ. Крутите колесо ради редких скинов и шляп!',
      spinning: 'Колесо крутится...',
      spinWithKey: 'Крутить за 1 Ключ',
      noKey: 'Нет ключей (победите босса)',
      watchAdFree: 'Реклама · Бесплатно',
    },
    story: {
      title: 'Сага о спасении деревни',
      subtitle: '8 глав расследования фермера: найдите улики и освободите всех похищенных детей.',
      worldGoal: 'Цель мира',
      reached: 'Мир открыт',
      locked: 'Пройдите предыдущий мир',
      goWorld: 'Перейти к миру',
      clueStatus: (found, rescued) => `Найдено улик: ${found} · Спасено детей: ${rescued}`,
      chapters: [
        {
          worldIndex: 1,
          title: 'Глава I: Налёт на деревню и первые следы',
          range: 'Уровни 1–5',
          summary:
            'Во время сбора урожая Тёмные Кубы напали на мирную деревню и увезли детей через Летние луга! Отважный фермер надевает соломенную шляпу, собирает оброненные свитки-улики и выходит против Гиганта Лугов.',
          bossName: 'Гигант Лугов',
          clueHint: 'Улика 1: Следы телег и детские ленточки ведут на восток, к Красному каньону.',
        },
        {
          worldIndex: 2,
          title: 'Глава II: Тропа каньона',
          range: 'Уровни 6–9',
          summary:
            'Освободив первых малышей в лугах, фермер находит записку: остальных детей спустили глубоко в Подземную шахту.',
          bossName: 'Ловушки каньона',
          clueHint: 'Улика 2: Следы канатов у вагонеток уходят под землю.',
        },
        {
          worldIndex: 3,
          title: 'Глава III: Клетки Подземной шахты',
          range: 'Уровни 10–15',
          summary:
            'Включая Железный режим среди прессов, герой побеждает Алмазного Короля, ломает клетки в подземелье и узнаёт, что последний отряд поднялся в облака.',
          bossName: 'Алмазный Король',
          clueHint: 'Улика 3: На свитке написано: «Ищите воздушный лифт к небесам».',
        },
        {
          worldIndex: 4,
          title: 'Глава IV: Спасение в облаках',
          range: 'Уровни 16–20',
          summary:
            'Поднимаясь по потокам ветра мимо дронов, фермер собирает яркие бусины детей и одолевает Повелителя Облаков.',
          bossName: 'Повелитель Облаков',
          clueHint: 'Улика 4: Компас из клетки указывает вниз, в Долину водопадов.',
        },
        {
          worldIndex: 5,
          title: 'Глава V: Следы у водопада',
          range: 'Уровни 21–24',
          summary:
            'Спускаясь вдоль шумных водопадов, наш герой находит послание в бутылке и побеждает Рыцаря Водопада.',
          bossName: 'Рыцарь Водопада',
          clueHint: 'Улика 5: Записка в бутылке: «Детей унесли в Морской храм!»',
        },
        {
          worldIndex: 6,
          title: 'Глава VI: Спасение в глубинах океана',
          range: 'Уровни 25–30',
          summary:
            'Уклоняясь от морских мин и торпед, фермер разрушает клетку Кракена! Спасённые дети рассказывают про Дорогу вулкана.',
          bossName: 'Глубинный Кракен',
          clueHint: 'Улика 6: Обгоревший обрывок карты ведёт в Империю лавы.',
        },
        {
          worldIndex: 7,
          title: 'Глава VII: Погоня у вулкана',
          range: 'Уровни 31–34',
          summary:
            'Пробираясь через огненные скалы, фермер находит ленточку от детской шляпки и прорывается к вратам Империи лавы.',
          bossName: 'Барон Вулкана',
          clueHint: 'Улика 7: Шифр от тронного зала Императора Лавы разгадан.',
        },
        {
          worldIndex: 8,
          title: 'Глава VIII: Великое освобождение (Финал)',
          range: 'Уровни 35–40',
          summary:
            'Решающая битва! Пройдите гейзеры и реки магмы на 40-м уровне, победите Императора Лавы и верните всех деревенских детей домой!',
          bossName: 'Император Лавы',
          clueHint: 'Финал: победа над Императором Лавы освобождает всех оставшихся детей!',
        },
      ],
    },
    adModal: {
      brand: 'Сфера ТВ · Награда за просмотр',
      reward: 'Награда:',
      ready: 'Награда готова!',
      waitMsg: (s) => `Осталось ${s} сек...`,
      cancel: 'Отмена',
      claim: 'Забрать награду',
      waiting: (s) => `Ждите (${s}с)`,
      adProgressTitle: 'Бонусные монеты и прогресс',
      adProgressReward: '+1 к прогрессу рекламы и +15 Монет',
      adWheelTitle: 'Бесплатное вращение колеса',
      adWheelReward: '1 бесплатное вращение Колеса удачи',
    },
    pwa: {
      installApp: 'Установить игру',
      installIOS: 'На экран «Домой»',
      iosTitle: 'Установка Rollbound',
      iosStep1: 'Нажмите кнопку «Поделиться» в нижней панели браузера Safari.',
      iosStep2: 'Выберите «На экран «Домой»», чтобы запускать игру на весь экран.',
      close: 'Закрыть',
      offlineBadge: 'Офлайн-режим · Локальное сохранение',
    },
    storeFooter: {
      privacyBtn: 'Магазин и Конфиденциальность',
      privacyTitle: 'Rollbound: Farm Rescue · Конфиденциальность',
      privacyBody:
        'Rollbound хранит весь прогресс, свои уровни, костюмы и настройки только локально на вашем устройстве. Личные данные и аналитика не собираются. Приложение полностью готово для публикации как PWA и в мобильных магазинах.',
      storeReadyTag: 'Rollbound v1.0 · Офлайн PWA для App Store / Google Play',
    },
    editor: {
      back: 'Назад',
      nameLabel: 'Название уровня',
      themeLabel: 'Биом',
      reset: 'Сброс',
      save: 'Сохранить',
      saved: 'Сохранено',
      testPlay: 'Тест и игра',
      cameraScroll: 'Камера',
      defaultWorld: 'Свой',
      defaultName: 'Мой уровень',
      defaultSub: 'Авторский уровень',
      tools: {
        solid: 'Блок земли',
        cracked: 'Хрупкий блок',
        bounce: 'Батут-гель',
        crate: 'Ящик',
        spring: 'Пружина',
        spikes: 'Шипы',
        acid: 'Кислота',
        enemy_patrol: 'Тёмный куб',
        enemy_pouncer: 'Прыгун-охотник',
        enemy_armored: 'Бронекуб',
        enemy_shooter: 'Стрелок',
        enemy_charger: 'Бешеный бык',
        enemy_splitter: 'Слизень',
        enemy_freezer: 'Ледяной маг',
        enemy_teleporter: 'Телепорт',
        coin: 'Монета',
        star: 'Звезда',
        checkpoint: 'Флаг',
        spawn: 'Старт',
        goal: 'Финиш',
        eraser: 'Ластик',
      },
    },
    catalogNames: {
      skins: {
        classic: { name: 'Урожайный красный', desc: 'Тёплый алый цвет нашего фермера.' },
        emerald: { name: 'Изумрудный луг', desc: 'Сочная зелень летних полей.' },
        gold: { name: 'Золотая пшеница', desc: 'Сияющий золотой окрас.' },
        cyber: { name: 'Кибер-бирюза', desc: 'Энергетическое бирюзовое ядро.' },
        candy: { name: 'Конфетный розовый', desc: 'Весёлый цвет за звёзды или рекламу.' },
        galaxy: { name: 'Космический фиолет', desc: 'Сияние звёздной пыли.' },
        magma: { name: 'Ядро магмы', desc: 'Закалено в вулканическом огне.' },
        frost: { name: 'Морской сапфир', desc: 'Кристальная синева глубин.' },
        shadow: { name: 'Ночная тень', desc: 'Тёмная броня из Колеса удачи.' },
        rainbow: { name: 'Радужная призма', desc: 'Легендарный главный приз Колеса удачи!' },
      },
      charTypes: {
        classic: { name: 'Деревенский фермер', desc: 'Храбрый фермер в синем комбинезоне с доброй улыбкой.' },
        ninja: { name: 'Теневой ниндзя', desc: 'Острый взгляд и повязка ниндзя.' },
        robot: { name: 'Кибер-бот', desc: 'Механический корпус с LED-визором и антенной.' },
        knight: { name: 'Храбрый рыцарь', desc: 'Стальное забрало и заклёпки.' },
        slime: { name: 'Желейная капля', desc: 'Блестящий гель с пузырьками внутри.' },
      },
      accessories: {
        none: { name: 'Без шляпы', desc: 'Чистый природный вид.' },
        straw_hat: { name: 'Соломенная шляпа', desc: 'Плетёная шляпа фермера от летнего солнца.' },
        headphones: { name: 'Наушники', desc: 'Откройте за 1 рекламу или звёзды!' },
        headband: { name: 'Повязка героя', desc: 'Развевающаяся на ветру повязка.' },
        sunglasses: { name: 'Солнечные очки', desc: 'Стильный образ для летних лугов.' },
        wizard_hat: { name: 'Шляпа волшебника', desc: 'Звёздный колпак для искателей тайн.' },
        crown: { name: 'Золотая корона', desc: 'Корона победителя Королей-Кубов.' },
        horns: { name: 'Огненные рога', desc: 'Откройте за 3 рекламы или звёзды!' },
        halo: { name: 'Нимб света', desc: 'Легендарный золотой нимб из Колеса удачи.' },
      },
      wheelSlices: {
        w1: 'Радужный скин',
        w2: '+40 Монет',
        w3: 'Нимб света',
        w4: '+4 Звезды',
        w5: 'Ночная тень',
        w6: 'Корона',
        w7: 'Ниндзя',
        w8: '+75 Монет',
      },
    },
  },
};

export function t(lang: Language): TranslationDict {
  return TRANSLATIONS[lang] ?? TRANSLATIONS.tr;
}
