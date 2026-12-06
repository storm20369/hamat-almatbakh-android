import { RestaurantConfig, RestaurantId, LevelConfig } from '../types/game';

function buildLevels(
  baseTarget: number,
  baseCustomers: number,
  unlockSchedule: Record<number, string[]>
): LevelConfig[] {
  const levels: LevelConfig[] = [];
  let accumulatedUnlocks: string[] = [];

  for (let i = 1; i <= 10; i++) {
    if (unlockSchedule[i]) {
      accumulatedUnlocks = [...accumulatedUnlocks, ...unlockSchedule[i]];
    }
    const customerCount = baseCustomers + Math.floor((i - 1) * 1.4);
    const targetCoins = Math.round(baseTarget + (i - 1) * 55 + Math.pow(i, 1.35) * 14);
    const twoStarCoins = Math.round(targetCoins * 1.25);
    const threeStarCoins = Math.round(targetCoins * 1.5);
    const durationSec = 70 + Math.min(35, i * 4);
    const spawnIntervalSec = Math.max(3.4, 6.8 - i * 0.34);
    const patienceSec = Math.max(15, 24 - i * 0.75);
    const maxOrderItems = i <= 2 ? 2 : 3;

    levels.push({
      levelNumber: i,
      targetCoins,
      twoStarCoins,
      threeStarCoins,
      customerCount,
      durationSec,
      spawnIntervalSec,
      patienceSec,
      unlockedItems: [...accumulatedUnlocks],
      maxOrderItems,
    });
  }
  return levels;
}

export const RESTAURANTS: Record<RestaurantId, RestaurantConfig> = {
  burger: {
    id: 'burger',
    name: 'مطعم البرغر الذهبي',
    subtitle: 'المطعم الكلاسيكي',
    description: 'اشوِ شرائح اللحم الطازجة، حضّر البرغر المقرمش مع الجبن والخضار، وقدّم البطاطس والكولا الباردة بسرعة!',
    backdropUrl: '/src/assets/images/kitchen_burger_backdrop_1796571325075.jpg',
    accentColor: '#D97706',
    unlockStars: 0,
    unlockCoins: 0,
    levels: buildLevels(140, 7, {
      1: ['burger', 'cola'],
      2: ['cheese'],
      3: ['fries'],
      4: ['lettuce'],
      6: ['tomato'],
    }),
    upgrades: [
      {
        id: 'grill_speed',
        category: 'kitchen',
        name: 'شواية فولاذية مطوّرة',
        description: 'تزيد سرعة شوي اللحم وتضيف أماكن شواء إضافية (حتى 4 شرائح)',
        maxLevel: 3,
        baseCost: 140,
        costStep: 140,
        effectLabel: 'سرعة + أماكن شوي',
      },
      {
        id: 'fryer_pro',
        category: 'kitchen',
        name: 'قلاية البطاطس المزدوجة',
        description: 'تقلي البطاطس بشكل أسرع وتضيف سلة قلي ثانية',
        maxLevel: 3,
        baseCost: 160,
        costStep: 150,
        effectLabel: 'قلي أسرع + سلتان',
      },
      {
        id: 'soda_dispenser',
        category: 'kitchen',
        name: 'ماكينة المشروبات الفائقة',
        description: 'تعبئة أسرع وأكواب جاهزة إضافية حتى 3 أكواب',
        maxLevel: 3,
        baseCost: 120,
        costStep: 120,
        effectLabel: 'أكواب أكثر وأسرع',
      },
      {
        id: 'plates_counter',
        category: 'kitchen',
        name: 'طاولة تقديم واسعة',
        description: 'تسمح بتجهيز حتى 4 أطباق برغر في نفس الوقت',
        maxLevel: 2,
        baseCost: 150,
        costStep: 180,
        effectLabel: 'أطباق إضافية',
      },
      {
        id: 'ingredients_quality',
        category: 'kitchen',
        name: 'مكونات فاخرة',
        description: 'ترفع سعر بيع البرغر والبطاطس والبقشيش لكل وجبة',
        maxLevel: 3,
        baseCost: 180,
        costStep: 170,
        effectLabel: 'زيادة الأرباح',
      },
      {
        id: 'seating_comfort',
        category: 'interior',
        name: 'مقاعد جلدية مريحة',
        description: 'تزيد صبر الزبائن أثناء الانتظار',
        maxLevel: 3,
        baseCost: 130,
        costStep: 130,
        effectLabel: 'صبر أطول للزبائن',
      },
      {
        id: 'diner_music',
        category: 'interior',
        name: 'إضاءة وموسيقى دافئة',
        description: 'تجعل الزبائن يتركون بقشيشاً أعلى عند الخدمة السريعة',
        maxLevel: 3,
        baseCost: 150,
        costStep: 140,
        effectLabel: 'زيادة البقشيش',
      },
    ],
  },
  bakery: {
    id: 'bakery',
    name: 'مقهى ومخبز باريس',
    subtitle: 'المخبوزات والقهوة',
    description: 'اخبز الكرواسون والكب كيك الطازج، زيّنها بالكريمة والفراولة والشوكولاتة، وقدّم الإسبريسو وعصير البرتقال.',
    backdropUrl: '/src/assets/images/kitchen_bakery_backdrop_1796571325972.jpg',
    accentColor: '#C2410C',
    unlockStars: 8,
    unlockCoins: 500,
    levels: buildLevels(200, 8, {
      1: ['croissant', 'coffee'],
      2: ['cream'],
      3: ['cupcake'],
      4: ['strawberry'],
      6: ['chocolate'],
      7: ['orange_juice'],
    }),
    upgrades: [
      {
        id: 'oven_pro',
        category: 'kitchen',
        name: 'فرن حراري متطور',
        description: 'يخبز الكرواسون والكب كيك أسرع مع صواني إضافية (حتى 4)',
        maxLevel: 3,
        baseCost: 180,
        costStep: 160,
        effectLabel: 'خبز أسرع + صواني',
      },
      {
        id: 'espresso_pro',
        category: 'kitchen',
        name: 'ماكينة إسبريسو إيطالية',
        description: 'تحضّر القهوة بسرعة وتزيد الأكواب الجاهزة حتى 3',
        maxLevel: 3,
        baseCost: 160,
        costStep: 150,
        effectLabel: 'قهوة أسرع + أكواب',
      },
      {
        id: 'juicer_pro',
        category: 'kitchen',
        name: 'عصارة فواكه سريعة',
        description: 'تضاعف سرعة عصر البرتقال الطازج وتضيف كوباً ثانياً',
        maxLevel: 3,
        baseCost: 170,
        costStep: 150,
        effectLabel: 'عصير أسرع',
      },
      {
        id: 'plates_counter',
        category: 'kitchen',
        name: 'رفوف عرض ذهبية',
        description: 'تتيح تجهيز حتى 4 أطباق حلويات في وقت واحد',
        maxLevel: 2,
        baseCost: 180,
        costStep: 190,
        effectLabel: 'أطباق إضافية',
      },
      {
        id: 'ingredients_quality',
        category: 'kitchen',
        name: 'زبدة فرنسية وكاكاو فاخر',
        description: 'ترفع قيمة المبيعات لكل قطعة حلوى أو قهوة',
        maxLevel: 3,
        baseCost: 210,
        costStep: 180,
        effectLabel: 'زيادة الأرباح',
      },
      {
        id: 'seating_comfort',
        category: 'interior',
        name: 'طاولات الشرفة الهادئة',
        description: 'تمنح الزبائن صبراً أطول للاستمتاع بالأجواء',
        maxLevel: 3,
        baseCost: 160,
        costStep: 150,
        effectLabel: 'صبر أطول للزبائن',
      },
      {
        id: 'diner_music',
        category: 'interior',
        name: 'عزف هادئ وديكور دافئ',
        description: 'يرفع البقشيش بشكل ملحوظ مع كل طلب مكتمل',
        maxLevel: 3,
        baseCost: 175,
        costStep: 155,
        effectLabel: 'زيادة البقشيش',
      },
    ],
  },
  grill: {
    id: 'grill',
    name: 'شواية الشام والشرق',
    subtitle: 'المشاوي والشاورما',
    description: 'اشوِ الكباب على الفحم، قطّع شاورما اللحم اللذيذة في الخبز العربي مع الثومية والمخلل وقدّم الشاي بالنعناع!',
    backdropUrl: '/src/assets/images/kitchen_grill_backdrop_1796571325952.jpg',
    accentColor: '#B45309',
    unlockStars: 18,
    unlockCoins: 1100,
    levels: buildLevels(260, 9, {
      1: ['shawarma', 'mint_tea'],
      2: ['garlic'],
      3: ['kebab'],
      4: ['pickles'],
      6: ['grilled_tomato'],
    }),
    upgrades: [
      {
        id: 'charcoal_grill',
        category: 'kitchen',
        name: 'منقل فحم احترافي',
        description: 'يشوي أسياخ الكباب بسرعة أعلى مع أماكن شوي حتى 4',
        maxLevel: 3,
        baseCost: 220,
        costStep: 180,
        effectLabel: 'شواء أسرع + 4 أسياخ',
      },
      {
        id: 'rotisserie_pro',
        category: 'kitchen',
        name: 'سيخ شاورما دوّار مزدوج',
        description: 'يحضر حصص الشاورما بسرعة مضاعفة مع مساحة تقطيع ثانية',
        maxLevel: 3,
        baseCost: 230,
        costStep: 190,
        effectLabel: 'شاورما أسرع + حصتان',
      },
      {
        id: 'tea_samovar',
        category: 'kitchen',
        name: 'براد شاي نحاسي كبير',
        description: 'يصب الشاي بالنعناع بسرعة أكبر مع 3 كاسات جاهزة',
        maxLevel: 3,
        baseCost: 180,
        costStep: 160,
        effectLabel: 'كاسات أكثر وأسرع',
      },
      {
        id: 'plates_counter',
        category: 'kitchen',
        name: 'صينية تحضير رخامية',
        description: 'تسمح بلف وتجهيز 4 وجبات في وقت واحد',
        maxLevel: 2,
        baseCost: 210,
        costStep: 200,
        effectLabel: 'أطباق إضافية',
      },
      {
        id: 'ingredients_quality',
        category: 'kitchen',
        name: 'بهارات شامية ولحم بلدي',
        description: 'ترفع سعر كل وجبة شاورما وكباب ومشروب',
        maxLevel: 3,
        baseCost: 240,
        costStep: 200,
        effectLabel: 'زيادة الأرباح',
      },
      {
        id: 'seating_comfort',
        category: 'interior',
        name: 'مجلس عربي مريح',
        description: 'يزيد صبر الزبائن في ساعات الذروة',
        maxLevel: 3,
        baseCost: 190,
        costStep: 170,
        effectLabel: 'صبر أطول للزبائن',
      },
      {
        id: 'diner_music',
        category: 'interior',
        name: 'فوانيس نحاسية وأجواء تراثية',
        description: 'تضاعف كرم الزبائن في البقشيش',
        maxLevel: 3,
        baseCost: 200,
        costStep: 180,
        effectLabel: 'زيادة البقشيش',
      },
    ],
  },
};

export const RESTAURANT_ORDER: RestaurantId[] = ['burger', 'bakery', 'grill'];

export const CUSTOMER_PROFILES = [
  { name: 'سارة', shirt: '#E11D48', hair: '#292524', skin: '#F5C9A6', style: 'hijab' },
  { name: 'عمر', shirt: '#2563EB', hair: '#1C1917', skin: '#EAB892', style: 'short' },
  { name: 'ليلى', shirt: '#D97706', hair: '#451A03', skin: '#FAD4B8', style: 'long' },
  { name: 'كريم', shirt: '#059669', hair: '#27272A', skin: '#D49B72', style: 'curly' },
  { name: 'نور', shirt: '#9333EA', hair: '#1E293B', skin: '#F3C6A5', style: 'bob' },
  { name: 'طارق', shirt: '#B45309', hair: '#3F2E21', skin: '#DFAC85', style: 'beard' },
];

export const TOPPING_LABELS: Record<string, string> = {
  cheese: 'جبنة',
  lettuce: 'خس',
  tomato: 'طماطم',
  cream: 'كريمة',
  strawberry: 'فراولة',
  chocolate: 'شوكولاتة',
  garlic: 'ثومية',
  pickles: 'مخلل',
  grilled_tomato: 'طماطم مشوية',
};
