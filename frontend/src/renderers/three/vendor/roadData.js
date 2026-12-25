const INTRO_VH = 100;
const CHAPTER_VH = 110;
const COSMIC_COUNT = 3;
const MONUMENT_COUNT = 5;

const TRACK_VH = INTRO_VH + CHAPTER_VH * (COSMIC_COUNT + MONUMENT_COUNT);

function chapterEnd(index) {
  return (INTRO_VH + CHAPTER_VH * index) / TRACK_VH;
}

/**
 * Scroll windows for the road journey, derived from the intro screen
 * plus one chapter per cosmic beat and monument. Keep the section
 * heights in RoadJourney3D in sync with INTRO_VH / CHAPTER_VH.
 */
export const JOURNEY_SCROLL = {
  bangEnd: chapterEnd(1),
  worldEnd: chapterEnd(2),
  zoomEnd: chapterEnd(3),
  monumentEnds: [1, 2, 3, 4, 5].map((i) => chapterEnd(COSMIC_COUNT + i)),
  roadCut: chapterEnd(3) - 0.006,
  veilStart: chapterEnd(3) - 0.02,
  veilEnd: chapterEnd(3) + 0.04
};

export const cosmicChapters = [
  {
    id: 'bang',
    anchor: 'cosmic-bang',
    phase: 'bang',
    code: 'RG-00',
    badgeFa: 'آغاز • بیگ‌بنگ',
    badgeEn: 'ORIGIN • THE BIG BANG',
    titleFa: 'بیگ‌بنگ؛ نخستین نور',
    titleEn: 'The Big Bang, the First Light',
    descFa: 'مسیر راهنما از آغاز آفرینش باز می‌شود. یک نقطهٔ نور منبسط می‌شود و فضا، زمان و ماده از همان‌جا زاده می‌شوند.',
    descEn: 'The roadguide opens at the beginning of creation. A point of light expands, and space, time, and matter are born from it.',
    accentColor: '#8a6a3b'
  },
  {
    id: 'world',
    anchor: 'cosmic-world',
    phase: 'world',
    code: 'RG-01',
    badgeFa: 'جهان • رسیدن به زمین',
    badgeEn: 'THE WORLD • ARRIVING AT EARTH',
    titleFa: 'رسیدن به دنیا',
    titleEn: 'Arrival at the World',
    descFa: 'از دل آن انبساط، زمین پدیدار می‌شود؛ خانه‌ای که روایت انسان، از هبوط تا شکل‌گیری تمدن، بر آن ادامه پیدا می‌کند.',
    descEn: 'Out of that expansion, Earth appears — the home on which the human story continues, from the first descent to the rise of civilization.',
    accentColor: '#0f2b48'
  },
  {
    id: 'zoom',
    anchor: 'cosmic-zoom',
    phase: 'zoom',
    code: 'RG-02',
    badgeFa: 'زوم • فرود به سطح',
    badgeEn: 'ZOOM • DESCENT TO THE SURFACE',
    titleFa: 'زوم به سطح زمین',
    titleEn: 'Zoom to the Surface',
    descFa: 'نگاه از مدار به فلات ایران نزدیک می‌شود. سطح جهان باز می‌شود و جادهٔ مانیومنت‌ها آغاز می‌گردد؛ از دوران معاصر تا آرامگاه کوروش در پاسارگاد.',
    descEn: 'The view leaves orbit and closes in on the Iranian plateau. The surface opens, and the monument road begins — from the contemporary skyline back to the Tomb of Cyrus at Pasargadae.',
    accentColor: '#15325b'
  }
];

export const roadMilestones = [
  {
    id: 1,
    t: 0.165,
    stage: 'new-york',
    stageNameFa: 'ایستگاه ۱: نیویورک',
    stageNameEn: 'STAGE 1: NEW YORK',
    side: 'right',
    curveDirection: 'left',
    code: 'NY-01',
    badgeFa: 'نیویورک • مگاسیتی فولاد و سنگ',
    badgeEn: 'NEW YORK • METROPOLIS OF STEEL & STONE',
    titleFa: 'امپایر استیت و افق آسمان‌خراش‌های منهتن',
    titleEn: 'Empire State Building & The Manhattan Horizon',
    descFa: 'ورود به نخستین قلمرو معماری؛ در میان برج‌های آرت‌دکو و شریان‌های مدرن قدم بگذارید. تماشای شاهکارهای بلندپروازی بشر در کالبد سنگ، فولاد و هندسه‌های نمادین قرن بیستم.',
    descEn: 'Entering the first architectural realm; journeying through Art Deco towers and modern canyons of steel. A monumental exhibition of 20th-century vertical ambition.',
    stats: [
      { labelFa: 'نشانه شاخص', labelEn: 'Primary Landmark', valFa: 'امپایر استیت', valEn: 'Empire State' },
      { labelFa: 'کالبد معماری', labelEn: 'Style', valFa: 'آرت‌دکو و گرانیت', valEn: 'Art Deco & Granite' }
    ],
    accentColor: '#0f2b48' // Deep Navy
  },
  {
    id: 2,
    t: 0.340,
    stage: 'new-york',
    stageNameFa: 'ایستگاه ۱: نیویورک',
    stageNameEn: 'STAGE 1: NEW YORK',
    side: 'left',
    curveDirection: 'right',
    code: 'NY-02',
    badgeFa: 'نیویورک • کرایسلر و مشعل آزادی',
    badgeEn: 'NEW YORK • CHRYSLER & THE BEACON',
    titleFa: 'تاج کرایسلر، مشعل آزادی و ترنزیشن اطلس',
    titleEn: 'Chrysler Sunburst Crown & The Beacon of Liberty',
    descFa: 'عبور از کنار مجسمه آزادی و تاج تراش‌خورده برج کرایسلر. این شریان با قوس به سوی شرق، آغاز سفر اقیانوسی و ترنزیشن آرام به تمدن کهن اروپاست.',
    descEn: 'Gliding past the neoclassical Statue of Liberty and the iconic sunburst crown of the Chrysler Building as the road curves toward historic Europe.',
    stats: [
      { labelFa: 'نماد آزادی', labelEn: 'Beacon', valFa: 'تندیس آزادی', valEn: 'Statue of Liberty' },
      { labelFa: 'تاج فلزی', labelEn: 'Crown Spire', valFa: 'برج کرایسلر', valEn: 'Chrysler Spire' }
    ],
    accentColor: '#15325b' // Architectural Midnight Navy
  },
  {
    id: 3,
    t: 0.560,
    stage: 'london',
    stageNameFa: 'ایستگاه ۲: لندن',
    stageNameEn: 'STAGE 2: LONDON',
    side: 'right',
    curveDirection: 'left',
    code: 'LDN-01',
    badgeFa: 'لندن • شکوه گوتیک پورتلند',
    badgeEn: 'LONDON • GOTHIC PORTLAND MAJESTY',
    titleFa: 'برج الیزابت (بیگ‌بن) و کاخ وست‌مینستر',
    titleEn: 'Big Ben (Elizabeth Tower) & Palace of Westminster',
    descFa: 'فرود به پایتخت تاریخی مه و سنگ؛ برج ساعت بیگ‌بن با چهار صفحه عاجی درخشان و طاق‌های گوتیک عمودی کاخ پارلمان، راوی قرن‌ها تمدن، نظم و ادبیات کلاسیک است.',
    descEn: 'Arriving at the historic city of stone and mist. Big Ben stands tall with four illuminated ivory clock dials and perpendicular Gothic pinnacles.',
    stats: [
      { labelFa: 'نشانه محوری', labelEn: 'Focal Landmark', valFa: 'برج ساعت بیگ‌بن', valEn: 'Big Ben Tower' },
      { labelFa: 'مصالح بومی', labelEn: 'Material', valFa: 'سنگ پورتلند', valEn: 'Portland Stone' }
    ],
    accentColor: '#1e3a8a' // Royal Navy
  },
  {
    id: 4,
    t: 0.745,
    stage: 'london',
    stageNameFa: 'ایستگاه ۲: لندن',
    stageNameEn: 'STAGE 2: LONDON',
    side: 'left',
    curveDirection: 'right',
    code: 'LDN-02',
    badgeFa: 'لندن • شریان رودخانه تمز',
    badgeEn: 'LONDON • THAMES RIVERWAY & TOWER BRIDGE',
    titleFa: 'تاور بریج و پیوند به جاده ابریشم',
    titleEn: 'Tower Bridge & The Corridor to the Ancient East',
    descFa: 'گذر از میان برج‌های دوقلوی تاور بریج بر فراز رودخانه تمز. شریان پیوسته جاده با خروج از اروپای سنگی، به سوی دشت‌های باستانی شرق کهن اوج می‌گیرد.',
    descEn: 'Traversing the iconic twin Gothic towers and suspension spans of Tower Bridge as the continuous road transitions toward ancient Eastern horizons.',
    stats: [
      { labelFa: 'پل تاریخی', labelEn: 'Historic Bridge', valFa: 'تاور بریج', valEn: 'Tower Bridge' },
      { labelFa: 'گذرگاه تمدنی', labelEn: 'Corridor', valFa: 'مسیر تمز تا شرق', valEn: 'Thames to Orient' }
    ],
    accentColor: '#172554' // Dark Navy
  },
  {
    id: 5,
    t: 0.935,
    stage: 'pasargadae',
    stageNameFa: 'ایستگاه ۳: پاسارگاد',
    stageNameEn: 'STAGE 3: PASARGADAE',
    side: 'center',
    curveDirection: 'center',
    code: 'PSG-01',
    badgeFa: 'مقصد نهایی • میراث جهانی پاسارگاد',
    badgeEn: 'DESTINATION • PASARGADAE WORLD HERITAGE',
    titleFa: 'آرامگاه کوروش بزرگ؛ پیام جاودانه صلح و دادگری',
    titleEn: 'Tomb of Cyrus the Great & The Colonnade of Peace',
    descFa: 'رسیدن به باشکوه‌ترین و آرامش‌بخش‌ترین مقصد تاریخ؛ آرامگاه ۶ طبقه سنگ آهک سفید کوروش بزرگ در دشت پاسارگاد. جایی که نخستین منشور حقوق بشر و ستون‌های صلح، آرامشی ابدی به جان انسان می‌بخشند.',
    descEn: 'The supreme horizon: The six-tiered white limestone Tomb of Cyrus the Great at Pasargadae. An ancient monument of universal peace, freedom, and timeless dignity.',
    stats: [
      { labelFa: 'آرامگاه جاودان', labelEn: 'Sacred Tomb', valFa: 'آرامگاه کوروش بزرگ', valEn: 'Tomb of Cyrus' },
      { labelFa: 'سنگ بنا', labelEn: 'Megalithic Stone', valFa: 'آهک سفید پاسارگاد', valEn: 'Ivory Limestone' }
    ],
    accentColor: '#0a1d37' // Imperial Deep Navy
  }
];
