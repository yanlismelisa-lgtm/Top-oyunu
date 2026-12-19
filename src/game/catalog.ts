import { AccessoryDef, BallSkin, CharacterTypeDef } from './types';

export const BALL_SKINS: BallSkin[] = [
  {
    id: 'classic',
    name: 'Klasik Kırmızı',
    description: 'Kıpır’ın efsanevi kırmızı rengi.',
    costStars: 0,
    costCoins: 0,
    primaryColor: '#ef4444',
    secondaryColor: '#991b1b',
    accentColor: '#fecaca',
    trailColor: 'rgba(239, 68, 68, 0.5)',
  },
  {
    id: 'emerald',
    name: 'Zümrüt Yaprak',
    description: 'Yaz çayırlarının canlı yeşil enerjisi.',
    costStars: 2,
    costCoins: 15,
    primaryColor: '#10b981',
    secondaryColor: '#047857',
    accentColor: '#a7f3d0',
    trailColor: 'rgba(16, 185, 129, 0.5)',
  },
  {
    id: 'gold',
    name: 'Altın Güneş',
    description: 'Parlak altın kaplama. Yıldız avcılarının tercihi.',
    costStars: 4,
    costCoins: 25,
    primaryColor: '#f59e0b',
    secondaryColor: '#b45309',
    accentColor: '#fef08a',
    trailColor: 'rgba(245, 158, 11, 0.55)',
  },
  {
    id: 'cyber',
    name: 'Siber Turkuaz',
    description: 'Yüksek enerjili turkuaz çekirdek.',
    costStars: 6,
    costCoins: 40,
    primaryColor: '#06b6d4',
    secondaryColor: '#0e7490',
    accentColor: '#a5f3fc',
    trailColor: 'rgba(6, 182, 212, 0.55)',
  },
  {
    id: 'candy',
    name: 'Şeker Pembe',
    description: 'Reklam ödülüyle veya yıldızla açılan neşeli stil.',
    costStars: 8,
    costCoins: 35,
    requiredAds: 2,
    primaryColor: '#ec4899',
    secondaryColor: '#9d174d',
    accentColor: '#fbcfe8',
    trailColor: 'rgba(236, 72, 153, 0.55)',
  },
  {
    id: 'galaxy',
    name: 'Mor Galaksi',
    description: 'Yıldız tozuyla parlayan mor kozmik renk.',
    costStars: 12,
    costCoins: 60,
    requiredAds: 4,
    primaryColor: '#8b5cf6',
    secondaryColor: '#4c1d95',
    accentColor: '#ddd6fe',
    trailColor: 'rgba(139, 92, 246, 0.55)',
  },
  {
    id: 'magma',
    name: 'Magma Çekirdeği',
    description: 'Volkanik ateşten dövülmüş kor zırh.',
    costStars: 16,
    costCoins: 75,
    primaryColor: '#f97316',
    secondaryColor: '#7c2d12',
    accentColor: '#fde047',
    trailColor: 'rgba(249, 115, 22, 0.6)',
  },
  {
    id: 'frost',
    name: 'Buz Kristali',
    description: 'Derin okyanusların berrak safir rengi.',
    costStars: 20,
    costCoins: 90,
    primaryColor: '#6366f1',
    secondaryColor: '#312e81',
    accentColor: '#e0e7ff',
    trailColor: 'rgba(99, 102, 241, 0.55)',
  },
  {
    id: 'shadow',
    name: 'Gece Gölgesi',
    description: 'Şans Çarkı veya gizli ustalar için koyu zırh.',
    costStars: 25,
    costCoins: 110,
    wheelOnly: true,
    primaryColor: '#334155',
    secondaryColor: '#020617',
    accentColor: '#94a3b8',
    trailColor: 'rgba(51, 65, 85, 0.6)',
  },
  {
    id: 'rainbow',
    name: 'Gökkuşağı Prizma',
    description: 'Efsanevi Şans Çarkı büyük ödülü!',
    costStars: 40,
    costCoins: 150,
    wheelOnly: true,
    primaryColor: '#f43f5e',
    secondaryColor: '#7c3aed',
    accentColor: '#fde047',
    trailColor: 'rgba(250, 204, 21, 0.65)',
  },
];

export const CHARACTER_TYPES: CharacterTypeDef[] = [
  {
    id: 'classic',
    name: 'Köylü Çiftçi',
    description: 'Mavi tulumlu, güleç yüzlü cesur köy çiftçisi.',
    costStars: 0,
    costCoins: 0,
  },
  {
    id: 'ninja',
    name: 'Gölge Ninja',
    description: 'Keskin bakışlı ninja maskesi ve dövüş stili.',
    costStars: 5,
    costCoins: 30,
  },
  {
    id: 'robot',
    name: 'Siber Bot',
    description: 'LED vizörlü, antenli ve mekanik gövdeli robot küre.',
    costStars: 10,
    costCoins: 55,
    requiredAds: 3,
  },
  {
    id: 'knight',
    name: 'Cesur Şövalye',
    description: 'Çelik vizörlü ve zırh perçinli şövalye küre.',
    costStars: 18,
    costCoins: 80,
  },
  {
    id: 'slime',
    name: 'Jöle Damla',
    description: 'İçinde baloncuklar yüzen parlak jel küre.',
    costStars: 24,
    costCoins: 95,
    requiredAds: 5,
  },
];

export const ACCESSORIES: AccessoryDef[] = [
  {
    id: 'none',
    name: 'Şapkasız',
    description: 'Sade ve doğal görünüm.',
    costStars: 0,
    costCoins: 0,
  },
  {
    id: 'straw_hat',
    name: 'Hasır Çiftçi Şapkası',
    description: 'Köy çiftçisinin güneşten koruyan örme hasır şapkası.',
    costStars: 0,
    costCoins: 0,
  },
  {
    id: 'headphones',
    name: 'Müzik Kulaklığı',
    description: '1 reklam izleyerek veya yıldızla hemen aç!',
    costStars: 3,
    costCoins: 20,
    requiredAds: 1,
  },
  {
    id: 'headband',
    name: 'Uçuşan Ninja Bandı',
    description: 'Rüzgarda dalgalanan kahraman bandı.',
    costStars: 5,
    costCoins: 30,
    requiredAds: 2,
  },
  {
    id: 'sunglasses',
    name: 'Güneş Gözlüğü',
    description: 'Yaz çayırlarında havalı bir tarz.',
    costStars: 7,
    costCoins: 40,
  },
  {
    id: 'wizard_hat',
    name: 'Büyücü Şapkası',
    description: 'Yıldızlı sivri şapka. Gizemli kaşifler için.',
    costStars: 12,
    costCoins: 55,
  },
  {
    id: 'crown',
    name: 'Altın Kral Tacı',
    description: 'Küp Kralı’nı dize getiren gerçek hükümdar tacı.',
    costStars: 18,
    costCoins: 85,
  },
  {
    id: 'horns',
    name: 'Ateş Boynuzları',
    description: '3 reklam izleyerek veya lav diyarından aç!',
    costStars: 22,
    costCoins: 90,
    requiredAds: 3,
  },
  {
    id: 'halo',
    name: 'Işık Halesi',
    description: 'Şans Çarkı’ndan çıkan efsanevi altın hale.',
    costStars: 30,
    costCoins: 120,
    wheelOnly: true,
  },
];

export interface StoryChapter {
  worldIndex: number;
  title: string;
  range: string;
  summary: string;
  bossName: string;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    worldIndex: 1,
    title: 'Bölüm I: Çiftliğe Baskın & İlk İzler',
    range: 'Bölüm 1–5',
    summary:
      'Hasat mevsiminde sakin köyümüze saldıran Karanlık Küpler, köyün çocuklarını kafeslere kapatıp Yaz Çayırları üzerinden kaçırdı! Hasır şapkalı çiftçimiz Kıpır, çocukların düşürdüğü parşömen ipuçlarını toplayarak Çayır Devi Kare’nin peşine düştü.',
    bossName: 'Çayır Devi Kare',
  },
  {
    worldIndex: 2,
    title: 'Bölüm II: Kanyon’daki İpuçları',
    range: 'Bölüm 6–9',
    summary:
      'İlk çocukları çayır kafesinden kurtaran çiftçimiz, diğer çocukların Kızıl Kanyon’dan Yeraltı Madeni’ne indirildiğini öğrenen bir mektup buldu. Sarkaçları ve taş kapıları aşarak maden girişine ulaştı.',
    bossName: 'Kanyon Tuzakları',
  },
  {
    worldIndex: 3,
    title: 'Bölüm III: Yeraltı Madeni Kafesleri',
    range: 'Bölüm 10–15',
    summary:
      'Karanlık maden galerilerinde çiftçimiz Demir Modu kuşanıp ezici taşların arasından ilerledi. Elmas Kralı’nı yenerek zindanda tutulan köy çocuklarını özgür bıraktı ve son kafilenin gökyüzüne çıkarıldığını öğrendi.',
    bossName: 'Yeraltı Elmas Kralı',
  },
  {
    worldIndex: 4,
    title: 'Bölüm IV: Bulutlarda Kurtarma',
    range: 'Bölüm 16–20',
    summary:
      'Rüzgar tünelleriyle bulutların üstüne çıkan çiftçi, İHA karelerin koruduğu gökyüzü adalarında çocukların bıraktığı renkli boncukları topladı. Bulut Lordu yenilince gökyüzündeki çocuklar serbest kaldı!',
    bossName: 'Bulut Lordu',
  },
  {
    worldIndex: 5,
    title: 'Bölüm V: Şelale İzleri',
    range: 'Bölüm 21–24',
    summary:
      'Yağmurlu şelalelerden aşağı inen kahramanımız, nehir kıyısında yeni ipucu notları keşfetti. Şelale Şövalyesi’ni alt ederek derin okyanusa inen geçidi açtı.',
    bossName: 'Şelale Şövalyesi',
  },
  {
    worldIndex: 6,
    title: 'Bölüm VI: Derin Okyanus Kurtarışı',
    range: 'Bölüm 25–30',
    summary:
      'Suyun altında nefesini tutup torpido karelerden sıyrılan çiftçi, Kraken Küpü’nün inindeki kafesleri parçaladı! Kurtarılan çocuklar, son grubun Volkan’a götürüldüğünü haber verdi.',
    bossName: 'Derin Deniz Kraken Küpü',
  },
  {
    worldIndex: 7,
    title: 'Bölüm VII: Volkan Yolu Takibi',
    range: 'Bölüm 31–34',
    summary:
      'Kızgın kayalar üzerinde ilerleyen kahraman çiftçi, alev tuzakları arasından çocukların köy şapkasına ait bir kurdele buldu. Büyük final için Lav Krallığı kapısına dayandı.',
    bossName: 'Volkan Baronu',
  },
  {
    worldIndex: 8,
    title: 'Bölüm VIII: Büyük Kurtuluş (Final)',
    range: 'Bölüm 35–40',
    summary:
      'Son mücadele! Ateş gayzerlerini ve lav nehirlerini aşan çiftçimiz Kıpır, 40. bölümde Lav İmparatoru Küp’ü alt ettiğinde kafes kapıları kırılır ve kaçırılan son köy çocukları da sevinçle eve döner!',
    bossName: 'Lav İmparatoru Küp',
  },
];

export interface WheelSlice {
  id: string;
  label: string;
  color: string;
  rewardType: 'skin' | 'accessory' | 'charType' | 'stars' | 'coins';
  rewardId?: string;
  amount?: number;
}

export const WHEEL_SLICES: WheelSlice[] = [
  { id: 'w1', label: 'Gökkuşağı Kıyafet', color: '#ec4899', rewardType: 'skin', rewardId: 'rainbow' },
  { id: 'w2', label: '+40 Altın', color: '#f59e0b', rewardType: 'coins', amount: 40 },
  { id: 'w3', label: 'Işık Halesi', color: '#0ea5e9', rewardType: 'accessory', rewardId: 'halo' },
  { id: 'w4', label: '+4 Yıldız', color: '#eab308', rewardType: 'stars', amount: 4 },
  { id: 'w5', label: 'Gece Gölgesi', color: '#475569', rewardType: 'skin', rewardId: 'shadow' },
  { id: 'w6', label: 'Kral Tacı', color: '#8b5cf6', rewardType: 'accessory', rewardId: 'crown' },
  { id: 'w7', label: 'Gölge Ninja', color: '#ef4444', rewardType: 'charType', rewardId: 'ninja' },
  { id: 'w8', label: '+75 Altın', color: '#10b981', rewardType: 'coins', amount: 75 },
];
