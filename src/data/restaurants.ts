import { LevelConfig, RestaurantConfig, RestaurantId, WorkerConfig } from '../types/game';

function buildLevels(
  baseTarget: number,
  baseCustomers: number,
  unlockSchedule: Record<number, string[]>
): LevelConfig[] {
  const levels: LevelConfig[] = [];
  let accumulatedUnlocks: string[] = [];

  for (let i = 1; i <= 20; i++) {
    if (unlockSchedule[i]) {
      accumulatedUnlocks = [...accumulatedUnlocks, ...unlockSchedule[i]];
    }
    const customerCount = baseCustomers + Math.floor((i - 1) * 1.15);
    const targetCoins = Math.round(baseTarget + (i - 1) * 48 + Math.pow(i, 1.3) * 12);
    const twoStarCoins = Math.round(targetCoins * 1.25);
    const threeStarCoins = Math.round(targetCoins * 1.5);
    const durationSec = 75 + Math.min(45, i * 2.5);
    const spawnIntervalSec = Math.max(2.9, 6.4 - i * 0.19);
    const patienceSec = Math.max(15, 25 - i * 0.45);
    const maxOrderItems = i <= 2 ? 2 : i <= 10 ? 3 : 4;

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

export const WORKER_CONFIGS: WorkerConfig[] = [
  {
    id: 'chef_helper',
    name: 'الشيف المساعد (سليم)',
    role: 'مراقب الشواية والفرن',
    description:
      'يرفع الطعام الناضج قبل أن يحترق وينقله للأطباق تلقائياً، وفي المستويات الأعلى يبدأ طهي المكونات عند الحاجة.',
    maxLevel: 3,
    baseCost: 110,
    costStep: 150,
    effectLabel: 'إنقاذ ونقل تلقائي + طهي أسرع',
  },
  {
    id: 'fast_waiter',
    name: 'النادل السريع (ياسمين)',
    role: 'تقديم الطلبات للزبائن',
    description:
      'تلتقط الأطباق والمشروبات الجاهزة وتقدّمها مباشرة للزبون المناسب، وتزداد سرعتها مع كل ترقية.',
    maxLevel: 3,
    baseCost: 140,
    costStep: 170,
    effectLabel: 'تقديم آلي للطلبات',
  },
  {
    id: 'prep_assistant',
    name: 'مساعد التجهيز (زياد)',
    role: 'تجهيز الخبز والإضافات',
    description:
      'يضع الخبز على الأطباق الفارغة ويضيف الجبنة والصلصات والمكونات تلقائياً وفق طلبات الزبائن.',
    maxLevel: 3,
    baseCost: 130,
    costStep: 160,
    effectLabel: 'إضافات وتجهيز آلي',
  },
];

export const RESTAURANTS: Record<RestaurantId, RestaurantConfig> = {
  burger: {
    id: 'burger',
    name: 'مطعم البرغر الذهبي',
    subtitle: 'المطعم الكلاسيكي',
    description:
      'اشوِ البرغر والهوت دوج، اقلِ البطاطس والناجتس المقرمش، وقدّم الكولا والميلك شيك بسرعة!',
    backdropUrl: '/src/assets/images/kitchen_burger_backdrop_1796571325075.jpg',
    accentColor: '#D97706',
    unlockStars: 0,
    unlockCoins: 0,
    levels: buildLevels(140, 7, {
      1: ['burger', 'cola'],
      2: ['cheese'],
      3: ['fries'],
      4: ['lettuce', 'milkshake'],
      5: ['hotdog'],
      6: ['tomato'],
      8: ['mustard'],
      10: ['nuggets'],
    }),
    upgrades: [
      {
        id: 'grill_speed',
        category: 'kitchen',
        name: 'شواية فولاذية مطوّرة',
        description: 'تزيد سرعة شوي اللحم والهوت دوج وتضيف أماكن شواء إضافية (حتى 4)',
        maxLevel: 3,
        baseCost: 140,
        costStep: 140,
        effectLabel: 'سرعة + أماكن شوي',
      },
      {
        id: 'fryer_pro',
        category: 'kitchen',
        name: 'قلاية البطاطس والناجتس المزدوجة',
        description: 'تقلي البطاطس والناجتس بشكل أسرع وتضيف سلة قلي ثانية',
        maxLevel: 3,
        baseCost: 160,
        costStep: 150,
        effectLabel: 'قلي أسرع + سلتان',
      },
      {
        id: 'soda_dispenser',
        category: 'kitchen',
        name: 'بار الكولا والميلك شيك',
        description: 'تعبئة أسرع وأكواب جاهزة إضافية حتى 3 لكل مشروب',
        maxLevel: 3,
        baseCost: 120,
        costStep: 120,
        effectLabel: 'أكواب أكثر وأسرع',
      },
      {
        id: 'plates_counter',
        category: 'kitchen',
        name: 'طاولة تقديم واسعة',
        description: 'تسمح بتجهيز حتى 4 أطباق برغر وهوت دوج في نفس الوقت',
        maxLevel: 2,
        baseCost: 150,
        costStep: 180,
        effectLabel: 'أطباق إضافية',
      },
      {
        id: 'ingredients_quality',
        category: 'kitchen',
        name: 'مكونات فاخرة',
        description: 'ترفع سعر بيع جميع الوجبات والمشروبات',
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
    description:
      'اخبز الكرواسون والكب كيك والوافل الذهبي، زيّنها بالكريمة والفراولة والشوكولاتة والفستق، وقدّم القهوة والعصير والشوكولاتة الساخنة.',
    backdropUrl: '/src/assets/images/kitchen_bakery_backdrop_1796571325972.jpg',
    accentColor: '#C2410C',
    unlockStars: 10,
    unlockCoins: 500,
    levels: buildLevels(200, 8, {
      1: ['croissant', 'coffee'],
      2: ['cream'],
      3: ['cupcake'],
      4: ['strawberry', 'orange_juice'],
      5: ['waffle'],
      6: ['chocolate'],
      8: ['pistachio'],
      10: ['hot_chocolate'],
    }),
    upgrades: [
      {
        id: 'oven_pro',
        category: 'kitchen',
        name: 'فرن حراري متطور',
        description: 'يخبز الكرواسون والكب كيك والوافل أسرع مع صواني إضافية (حتى 4)',
        maxLevel: 3,
        baseCost: 180,
        costStep: 160,
        effectLabel: 'خبز أسرع + صواني',
      },
      {
        id: 'espresso_pro',
        category: 'kitchen',
        name: 'ماكينة إسبريسو وشوكولاتة',
        description: 'تحضّر القهوة والشوكولاتة الساخنة بسرعة مع أكواب إضافية',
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
        description: 'ترفع قيمة المبيعات لكل قطعة حلوى أو مشروب',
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
    description:
      'اشوِ الكباب والشيش طاووق على الفحم، قطّع شاورما اللحم، قدّم الحمص بالطحينة والشاي بالنعناع واللبن العيران وعصير الرمان!',
    backdropUrl: '/src/assets/images/kitchen_grill_backdrop_1796571325952.jpg',
    accentColor: '#B45309',
    unlockStars: 24,
    unlockCoins: 1100,
    levels: buildLevels(260, 9, {
      1: ['shawarma', 'mint_tea'],
      2: ['garlic'],
      3: ['kebab'],
      4: ['pickles', 'ayran'],
      5: ['tawook'],
      6: ['grilled_tomato'],
      8: ['tahini', 'hummus'],
      10: ['pomegranate'],
    }),
    upgrades: [
      {
        id: 'charcoal_grill',
        category: 'kitchen',
        name: 'منقل فحم احترافي',
        description: 'يشوي أسياخ الكباب والشيش طاووق بسرعة أعلى مع 4 أماكن شوي',
        maxLevel: 3,
        baseCost: 220,
        costStep: 180,
        effectLabel: 'شواء أسرع + 4 أسياخ',
      },
      {
        id: 'rotisserie_pro',
        category: 'kitchen',
        name: 'سيخ شاورما ومقبلات سريعة',
        description: 'يحضر حصص الشاورما والحمص بسرعة مضاعفة مع مساحة ثانية',
        maxLevel: 3,
        baseCost: 230,
        costStep: 190,
        effectLabel: 'شاورما وحمص أسرع',
      },
      {
        id: 'tea_samovar',
        category: 'kitchen',
        name: 'ركن المشروبات الشامية',
        description: 'يصب الشاي بالنعناع والعيران وعصير الرمان بسرعة وبأكواب إضافية',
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
        description: 'ترفع سعر كل وجبة شاورما ومشاوي ومشروب',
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
  mustard: 'مستردة',
  cream: 'كريمة',
  strawberry: 'فراولة',
  chocolate: 'شوكولاتة',
  pistachio: 'فستق',
  garlic: 'ثومية',
  pickles: 'مخلل',
  grilled_tomato: 'طماطم مشوية',
  tahini: 'طحينة',
};
