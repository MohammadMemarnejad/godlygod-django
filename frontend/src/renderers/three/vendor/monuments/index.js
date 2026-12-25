import { createMonumentMaterials, addContactShadow } from './materials.js';
import { createEmpireStateBuilding } from './EmpireState.js';
import { createChryslerBuilding } from './ChryslerBuilding.js';
import { createStatueOfLiberty } from './StatueOfLiberty.js';
import { createSkyscraperCluster } from './SkyscraperCluster.js';
import { createBigBen } from './BigBen.js';
import { createWestminsterWing } from './WestminsterPalace.js';
import { createTowerBridge } from './TowerBridge.js';
import { createTombOfCyrus } from './CyrusTomb.js';
import { createPasargadaeColonnade, createAchaemenidColumn } from './AchaemenidColonnade.js';
import { createVitruvianTemple } from './VitruvianTemple.js';

export {
  createMonumentMaterials,
  addContactShadow,
  createEmpireStateBuilding,
  createChryslerBuilding,
  createStatueOfLiberty,
  createSkyscraperCluster,
  createBigBen,
  createWestminsterWing,
  createTowerBridge,
  createTombOfCyrus,
  createPasargadaeColonnade,
  createAchaemenidColumn,
  createVitruvianTemple
};

/**
 * Monument Catalog: Complete metadata registry for standalone inspection,
 * 3D previewing, and interactive studio editing.
 */
export const MONUMENT_CATALOG = [
  {
    id: 'vitruvian-temple',
    nameFa: 'معبد دوریک ویتروویوسی',
    nameEn: 'Vitruvian Doric Temple',
    city: 'De Architectura',
    cityFa: 'رساله ویتروویوس',
    stage: 4,
    stageNameFa: 'معماری ویتروویوسی',
    era: 'سده یکم پیش از میلاد (ده کتاب معماری)',
    descFa: 'معبد پروستیل شش‌ستونه به تناسبات ویتروویوس: سکو با سه پله، ستون دوریک به بلندی هفت قطر، فاصله اوستایل، فرسب با تریگلیف و متوپ، و سنتوری با خیز یک‌نهم دهانه.',
    descEn: 'Hexastyle prostylos Doric temple in Vitruvian proportion: three-step crepidoma, columns seven diameters high, eustyle spacing, triglyph-and-metope frieze, and a tympanum rising one ninth of the span.',
    create: (mat) => createVitruvianTemple(mat),
    cameraDist: 38,
    targetY: 7,
    defaultScale: 1.0
  },
  {
    id: 'cyrus-tomb',
    nameFa: 'آرامگاه کوروش بزرگ',
    nameEn: 'Tomb of Cyrus the Great',
    city: 'Pasargadae',
    cityFa: 'پاسارگاد، ایران',
    stage: 3,
    stageNameFa: 'ایستگاه ۳: پاسارگاد',
    era: 'سده ششم پیش از میلاد (دوران هخامنشی)',
    descFa: 'آرامگاه ۶ طبقه با سنگ‌های تراش‌خورده و سقف شیروانی سنگی نمادین؛ آرامگاه نخستین پدیدآورنده منشور حقوق بشر.',
    descEn: 'Monumental 6-tiered limestone mausoleum with gabled chamber, resting place of the author of the first human rights charter.',
    create: (mat) => createTombOfCyrus(mat),
    cameraDist: 28,
    targetY: 6,
    defaultScale: 1.0
  },
  {
    id: 'pasargadae-colonnade',
    nameFa: 'صف ستون‌های هخامنشی',
    nameEn: 'Achaemenid Colonnades & Terraces',
    city: 'Pasargadae',
    cityFa: 'پاسارگاد، ایران',
    stage: 3,
    stageNameFa: 'ایستگاه ۳: پاسارگاد',
    era: '۵۵۰ تا ۳۳۰ پیش از میلاد',
    descFa: 'ردیف ستون‌های شیاردار با پایه‌های نیلوفری و سرستون‌های اساطیری دوگانه در بستر صفه آیینی پاسارگاد.',
    descEn: 'Avenue of monumental fluted columns with bell-shaped lotus bases and mythical twin-bull capitals.',
    create: (mat) => createPasargadaeColonnade(mat),
    cameraDist: 40,
    targetY: 9,
    defaultScale: 1.0
  },
  {
    id: 'achaemenid-column',
    nameFa: 'تک‌ستون باستانی پارسی',
    nameEn: 'Single Achaemenid Column',
    city: 'Pasargadae',
    cityFa: 'پاسارگاد، ایران',
    stage: 3,
    stageNameFa: 'ایستگاه ۳: پاسارگاد',
    era: 'دوران هخامنشی',
    descFa: 'تک‌ستون با جزئیات کامل: پایه نیلوفری، ساقه شیاردار و سرستون گاو دوگانه زرین.',
    descEn: 'Single detailed Persian column featuring fluted shaft, lotus base, and gilded twin-bull capital.',
    create: (mat) => createAchaemenidColumn(mat),
    cameraDist: 26,
    targetY: 9,
    defaultScale: 1.0
  },
  {
    id: 'big-ben',
    nameFa: 'برج ساعت بیگ‌بن (الیزابت)',
    nameEn: 'Big Ben (Elizabeth Tower)',
    city: 'London',
    cityFa: 'لندن، بریتانیا',
    stage: 2,
    stageNameFa: 'ایستگاه ۲: لندن',
    era: '۱۸۵۹ میلادی (معماری نئوگوتیک)',
    descFa: 'برج ۹۶ متری با ۴ صفحه ساعت عاجی درخشان، فانوس ناقوس‌خانه و منار هرمی گوتیک.',
    descEn: 'Iconic 96m neo-Gothic clock tower with four luminous dials, belfry lantern, and pyramidal spire.',
    create: (mat) => createBigBen(mat),
    cameraDist: 65,
    targetY: 34,
    defaultScale: 0.9
  },
  {
    id: 'westminster-palace',
    nameFa: 'کاخ وست‌مینستر (پارلمان)',
    nameEn: 'Palace of Westminster',
    city: 'London',
    cityFa: 'لندن، بریتانیا',
    stage: 2,
    stageNameFa: 'ایستگاه ۲: لندن',
    era: 'سده ۱۹ میلادی',
    descFa: 'بال گوتیک مجلس بریتانیا با پشتبندهای متوالی، منارک‌های سنگی و خط سقف مانسارد.',
    descEn: 'Neo-Gothic parliamentary palace wing featuring repeating buttresses, stone pinnacles, and mansard roofline.',
    create: (mat) => createWestminsterWing(mat),
    cameraDist: 45,
    targetY: 8,
    defaultScale: 1.0
  },
  {
    id: 'tower-bridge',
    nameFa: 'پل تاور بریج لندن',
    nameEn: 'Tower Bridge of London',
    city: 'London',
    cityFa: 'لندن، بریتانیا',
    stage: 2,
    stageNameFa: 'ایستگاه ۲: لندن',
    era: '۱۸۹۴ میلادی',
    descFa: 'پل معلق و متحرک تاریخی بر فراز رود تیمز با دو برج سنگی گوتیک و راهروهای فوقانی.',
    descEn: 'Twin Victorian Gothic suspension bridge towers with high-level walkways spanning the river Thames.',
    create: (mat) => createTowerBridge(mat),
    cameraDist: 48,
    targetY: 15,
    defaultScale: 1.0
  },
  {
    id: 'empire-state',
    nameFa: 'برج امپایر استیت',
    nameEn: 'Empire State Building',
    city: 'New York',
    cityFa: 'نیویورک، آمریکا',
    stage: 1,
    stageNameFa: 'ایستگاه ۱: نیویورک',
    era: '۱۹۳۱ میلادی (شاهکار آرت‌دکو)',
    descFa: 'نماد آسمان‌خراش‌های مدرن با عقب‌نشینی‌های پله‌ای آرت‌دکو، مولیون‌های عمودی فولادی و دکل مهار کشتی‌های هوایی.',
    descEn: 'Masterpiece of Art Deco architecture with stepped setbacks, vertical steel mullions, and mooring mast spire.',
    create: (mat) => createEmpireStateBuilding(mat),
    cameraDist: 75,
    targetY: 35,
    defaultScale: 0.95
  },
  {
    id: 'chrysler-building',
    nameFa: 'برج کرایسلر',
    nameEn: 'Chrysler Building',
    city: 'New York',
    cityFa: 'نیویورک، آمریکا',
    stage: 1,
    stageNameFa: 'ایستگاه ۱: نیویورک',
    era: '۱۹۳۰ میلادی',
    descFa: 'تاج مدور آرت‌دکو با آرک‌های تشعشع خورشیدی و سوزن فولادی صیقلی بر فراز منهتن.',
    descEn: 'Terraced sunburst crown with radiating triangular windows and stainless steel needle spire.',
    create: (mat) => createChryslerBuilding(mat),
    cameraDist: 65,
    targetY: 30,
    defaultScale: 0.95
  },
  {
    id: 'statue-of-liberty',
    nameFa: 'مجسمه آزادی',
    nameEn: 'Statue of Liberty',
    city: 'New York',
    cityFa: 'نیویورک، آمریکا',
    stage: 1,
    stageNameFa: 'ایستگاه ۱: نیویورک',
    era: '۱۸۸۶ میلادی',
    descFa: 'پیکره کلاسیک در ردای باستانی با مشعل فروزان و تاج هفت‌پره روی پایه‌قلعه ستاره‌ای بندر نیویورک.',
    descEn: 'Classical draped neoclassical figure holding an elevated torch with a 7-ray radiant crown atop a star-fortress plinth.',
    create: (mat) => createStatueOfLiberty(mat),
    cameraDist: 34,
    targetY: 14,
    defaultScale: 1.1
  },
  {
    id: 'skyscraper-cluster',
    nameFa: 'کلاستر آسمان‌خراش‌های منهتن',
    nameEn: 'Midtown Skyscraper Cluster',
    city: 'New York',
    cityFa: 'نیویورک، آمریکا',
    stage: 1,
    stageNameFa: 'ایستگاه ۱: نیویورک',
    era: 'سده بیستم میلادی',
    descFa: 'مجموعه متراکم برج‌های اداری و تجاری مدرن با سقف‌های زاویه‌دار و ترکیبات شیشه و گرانیت.',
    descEn: 'Dense cluster of modern commercial towers with angled mechanical penthouses and graphite steel surfaces.',
    create: (mat) => createSkyscraperCluster(mat),
    cameraDist: 60,
    targetY: 22,
    defaultScale: 0.9
  }
];
