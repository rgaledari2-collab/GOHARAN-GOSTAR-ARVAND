export const GENERATED_IMAGES = {
  heroPort: '/src/assets/images/hero_port_logistics_1793884480654.webp',
  petrochemical: '/src/assets/images/petrochemical_industrial_supply_1793884480691.webp',
  headquarters: '/src/assets/images/executive_trade_headquarters_1793884481440.webp',
  airCargo: '/src/assets/images/air_cargo_charter_1793884484130.webp',
};

export interface IncotermSpec {
  code: 'EXW' | 'FOB' | 'CFR' | 'CIF' | 'DAP' | 'DDP';
  latinTitle: string;
  persianTitle: string;
  riskTransferPoint: string;
  molaResponsibility: string;
  clientResponsibility: string;
  freightMultiplier: number;
  insuranceIncluded: boolean;
  clearanceIncluded: boolean;
  recommendedFor: string;
  stages: {
    factoryPickup: 'client' | 'mola';
    exportClearance: 'client' | 'mola';
    mainCarriage: 'client' | 'mola';
    marineInsurance: 'client' | 'mola';
    importClearance: 'client' | 'mola';
    finalDelivery: 'client' | 'mola';
  };
}

export const INCOTERMS_2020: IncotermSpec[] = [
  {
    code: 'FOB',
    latinTitle: 'Free On Board',
    persianTitle: 'تحویل روی عرشه کشتی در مبدا',
    riskTransferPoint: 'عبور کالا از نرده کشتی در بندر بارگیری مبدا (مثلاً شانگهای یا جبل‌علی)',
    molaResponsibility: 'اخذ مجوز صادرات مبدا، حمل داخلی تا بندر، تشریفات گمرکی صادراتی و بارگیری روی عرشه کشتی',
    clientResponsibility: 'کرایه حمل دریایی اصلی، بیمه باربری بین‌المللی و ترخیص در گمرک مقصد (یا واگذاری به کارگزاری مَلا)',
    freightMultiplier: 1.0,
    insuranceIncluded: false,
    clearanceIncluded: false,
    recommendedFor: 'واردات کانتینری (FCL) و محموله‌های فله صنعتی با کنترل مستقیم روی خط کشتیرانی',
    stages: {
      factoryPickup: 'mola',
      exportClearance: 'mola',
      mainCarriage: 'client',
      marineInsurance: 'client',
      importClearance: 'client',
      finalDelivery: 'client',
    },
  },
  {
    code: 'CIF',
    latinTitle: 'Cost, Insurance and Freight',
    persianTitle: 'بهای کالا، بیمه و کرایه حمل تا بندر مقصد',
    riskTransferPoint: 'روی عرشه کشتی در بندر مبدا (هزینه حمل و بیمه کلوز C/A تا بندر شهید رجایی با مَلا)',
    molaResponsibility: 'تامین کالا، تشریفات صادراتی، رزرو خط کشتیرانی، پرداخت کرایه حمل دریایی و صدور بیمه‌نامه معتبر بین‌المللی',
    clientResponsibility: 'ترخیص گمرکی در بندر مقصد، پرداخت حقوق ورودی و حمل داخلی تا کارخانه',
    freightMultiplier: 1.085,
    insuranceIncluded: true,
    clearanceIncluded: false,
    recommendedFor: 'محموله‌های پتروشیمی، فولادی و ماشین‌آلات خطوط تولید با پوشش ریسک کامل دریایی',
    stages: {
      factoryPickup: 'mola',
      exportClearance: 'mola',
      mainCarriage: 'mola',
      marineInsurance: 'mola',
      importClearance: 'client',
      finalDelivery: 'client',
    },
  },
  {
    code: 'CFR',
    latinTitle: 'Cost and Freight',
    persianTitle: 'بهای کالا و کرایه حمل تا بندر مقصد',
    riskTransferPoint: 'بارگیری روی کشتی در مبدا؛ پرداخت کرایه حمل دریایی تا بندر مقصد بر عهده مَلا',
    molaResponsibility: 'ترخیص صادراتی مبدا، عقد قرارداد حمل دریایی و پرداخت کرایه تا بندر مقصد (بندرعباس / بوشهر / انزلی)',
    clientResponsibility: 'اخذ بیمه‌نامه باربری وارداتی در ایران، ترخیص گمرکی و تخلیه در مقصد',
    freightMultiplier: 1.07,
    insuranceIncluded: false,
    clearanceIncluded: false,
    recommendedFor: 'بازرگانانی که بیمه‌نامه باربری را مستقیماً نزد شرکت‌های بیمه داخلی صادر می‌کنند',
    stages: {
      factoryPickup: 'mola',
      exportClearance: 'mola',
      mainCarriage: 'mola',
      marineInsurance: 'client',
      importClearance: 'client',
      finalDelivery: 'client',
    },
  },
  {
    code: 'EXW',
    latinTitle: 'Ex Works',
    persianTitle: 'تحویل درب کارخانه تولیدکننده مبدا',
    riskTransferPoint: 'درب کارخانه یا انبار فروشنده در کشور مبدا بدون بارگیری اولیه',
    molaResponsibility: 'آماده‌سازی، بسته‌بندی صنعتی استاندارد صادراتی و صدور اسناد تجاری اولیه در محل کارخانه',
    clientResponsibility: 'کل فرآیند بارگیری، حمل داخلی مبدا، گمرک صادراتی، حمل بین‌المللی و ترخیص مقصد',
    freightMultiplier: 0.96,
    insuranceIncluded: false,
    clearanceIncluded: false,
    recommendedFor: 'تجمیع بار از چندین کارخانه اروپایی یا چینی در انبار اختصاصی مَلا',
    stages: {
      factoryPickup: 'client',
      exportClearance: 'client',
      mainCarriage: 'client',
      marineInsurance: 'client',
      importClearance: 'client',
      finalDelivery: 'client',
    },
  },
  {
    code: 'DAP',
    latinTitle: 'Delivered at Place',
    persianTitle: 'تحویل در محل مقرر مقصد (قبل از ترخیص)',
    riskTransferPoint: 'تحویل روی وسیله نقلیه در نقطه مرزی یا گمرک اختصاصی مقصد آماده تخلیه',
    molaResponsibility: 'صادرات مبدا، حمل بین‌المللی چندوجهی، بیمه کامل و رساندن محموله تا پایانه گمرکی کارخانه شما',
    clientResponsibility: 'صرفاً پرداخت حقوق و عوارض گمرکی واردات و تخلیه نهایی',
    freightMultiplier: 1.12,
    insuranceIncluded: true,
    clearanceIncluded: false,
    recommendedFor: 'پروژه‌های نیروگاهی و خطوط تولید سنگین با حمل ترکیبی دریایی-زمینی',
    stages: {
      factoryPickup: 'mola',
      exportClearance: 'mola',
      mainCarriage: 'mola',
      marineInsurance: 'mola',
      importClearance: 'client',
      finalDelivery: 'mola',
    },
  },
  {
    code: 'DDP',
    latinTitle: 'Delivered Duty Paid',
    persianTitle: 'تحویل درب کارخانه مشتری با تصفیه کامل گمرکی',
    riskTransferPoint: 'درب انبار یا خط تولید کارخانه خریدار در سراسر ایران پس از ترخیص کامل',
    molaResponsibility: 'صفر تا صد زنجیره: خرید ارزی، بازرسی SGS، حمل بین‌المللی، ثبت سفارش، ترخیص گمرکی، پرداخت حقوق ورودی و تحویل درب کارخانه',
    clientResponsibility: 'تحویل گرفتن محموله نهایی در انبار کارخانه با فاکتور رسمی ریالی یا ارزی',
    freightMultiplier: 1.16,
    insuranceIncluded: true,
    clearanceIncluded: true,
    recommendedFor: 'صنایع تولیدی و کارخانجات بزرگ که خواهان برون‌سپاری ۱۰۰٪ ریسک ارزی، لجستیکی و گمرکی هستند',
    stages: {
      factoryPickup: 'mola',
      exportClearance: 'mola',
      mainCarriage: 'mola',
      marineInsurance: 'mola',
      importClearance: 'mola',
      finalDelivery: 'mola',
    },
  },
];

export interface CommodityCategory {
  id: string;
  name: string;
  hsPrefix: string;
  dutyRatePercent: number;
  inspectionStandard: string;
  baseClearanceDays: number;
}

export const COMMODITY_CATEGORIES: CommodityCategory[] = [
  {
    id: 'steel-alloys',
    name: 'ورق استنلس استیل و مقاطع فولادی آلیاژی',
    hsPrefix: '7219.34 / 7225.40',
    dutyRatePercent: 5,
    inspectionStandard: 'SGS + گواهی آنالیز متالورژی (MTC 3.1)',
    baseClearanceDays: 6,
  },
  {
    id: 'petrochemical-polymers',
    name: 'پلیمرهای مهندسی، گرانول و مواد شیمیایی صنعتی',
    hsPrefix: '3902.10 / 2905.31',
    dutyRatePercent: 4,
    inspectionStandard: 'SGS + برگ اطلاعات ایمنی (MSDS & COA)',
    baseClearanceDays: 5,
  },
  {
    id: 'industrial-machinery',
    name: 'ماشین‌آلات خطوط تولید، اتوماسیون و ژنراتور',
    hsPrefix: '8479.89 / 8502.13',
    dutyRatePercent: 4,
    inspectionStandard: 'Bureau Veritas + گواهی انطباق اجباری (COI)',
    baseClearanceDays: 8,
  },
  {
    id: 'electronics-precision',
    name: 'تجهیزات ابزار دقیق، سنسور و بردهای صنعتی',
    hsPrefix: '9032.89 / 8537.10',
    dutyRatePercent: 10,
    inspectionStandard: 'TUV Rheinland + تست اصالت قطعه',
    baseClearanceDays: 4,
  },
  {
    id: 'agro-strategic',
    name: 'نهاده‌های استراتژیک، غلات و روغن‌های خام صنعتی',
    hsPrefix: '1005.90 / 1511.10',
    dutyRatePercent: 1,
    inspectionStandard: 'قرنطینه نباتی + بازرسی کمی و کیفی مبدا',
    baseClearanceDays: 3,
  },
];

export interface OriginHub {
  id: string;
  city: string;
  country: string;
  portCode: string;
  seaFreightRatePercent: number;
  airFreightRatePercent: number;
  seaTransitDays: number;
  airTransitDays: number;
}

export const ORIGIN_HUBS: OriginHub[] = [
  {
    id: 'shanghai',
    city: 'شانگهای و شنژن',
    country: 'چین',
    portCode: 'CNSHA / CNSZX',
    seaFreightRatePercent: 4.8,
    airFreightRatePercent: 11.5,
    seaTransitDays: 18,
    airTransitDays: 3,
  },
  {
    id: 'jebel-ali',
    city: 'جبل‌علی (دبی)',
    country: 'امارات متحده عربی',
    portCode: 'AEJEA / DXB',
    seaFreightRatePercent: 2.2,
    airFreightRatePercent: 5.4,
    seaTransitDays: 4,
    airTransitDays: 1,
  },
  {
    id: 'hamburg',
    city: 'هامبورگ و روتردام',
    country: 'آلمان / هلند',
    portCode: 'DEHAM / NLRTM',
    seaFreightRatePercent: 6.4,
    airFreightRatePercent: 13.8,
    seaTransitDays: 24,
    airTransitDays: 4,
  },
  {
    id: 'istanbul',
    city: 'استانبول و مرسین',
    country: 'ترکیه',
    portCode: 'TRIST / TRMER',
    seaFreightRatePercent: 3.9,
    airFreightRatePercent: 7.2,
    seaTransitDays: 9,
    airTransitDays: 2,
  },
  {
    id: 'busan',
    city: 'بوسان و اینچئون',
    country: 'کره جنوبی',
    portCode: 'KRPUS / KRICN',
    seaFreightRatePercent: 5.5,
    airFreightRatePercent: 12.4,
    seaTransitDays: 21,
    airTransitDays: 4,
  },
];

export interface CapabilityItem {
  id: string;
  index: string;
  title: string;
  latinSubtitle: string;
  summary: string;
  colSpan: 'col-span-1' | 'lg:col-span-2';
  image: string;
  metricsLine: string;
  deliverables: string[];
  requiredDocs: string[];
  corridorHighlight: string;
}

export const CORE_CAPABILITIES: CapabilityItem[] = [
  {
    id: 'strategic-sourcing',
    index: '۰۱',
    title: 'تامین استراتژیک مواد اولیه و خطوط تولید از مبدا',
    latinSubtitle: 'Global OEM & Raw Material Procurement',
    summary:
      'دسترسی مستقیم و بدون واسطه به کارخانجات تراز اول آسیا و اروپا در حوزه فولاد آلیاژی، پلیمرهای مهندسی، مواد شیمیایی و ماشین‌آلات صنعتی با بازرسی فنی SGS پیش از حمل.',
    colSpan: 'lg:col-span-2',
    image: GENERATED_IMAGES.petrochemical,
    metricsLine: 'بازرسی فنی SGS در مبدا · تضمین اصالت MTC 3.1 · حذف واسطه‌های منطقه‌ای',
    deliverables: [
      'مذاکره فنی و بازرگانی مستقیم با تولیدکنندگان اصلی (Tier-1 Manufacturers)',
      'نمونه‌برداری آزمایشگاهی و صدور گواهی بازرسی کمی و کیفی (SGS / Bureau Veritas) پیش از بارگیری',
      'تامین ورق‌های استنلس استیل، کاتالیست‌های پتروشیمی و تجهیزات ابزار دقیق تحت تحریم یا کمیاب',
      'انعقاد قراردادهای تامین سالانه (Frame Contracts) با تثبیت قیمت پایه فلزات جهانی (LME)',
    ],
    requiredDocs: ['Proforma Invoice (PI)', 'Mill Test Certificate (MTC 3.1)', 'SGS Pre-Shipment Inspection', 'Certificate of Origin (CO)'],
    corridorHighlight: 'شانگهای · بوسان · هامبورگ · مرسین',
  },
  {
    id: 'treasury-finance',
    index: '۰۲',
    title: 'مهندسی مالی، تسویه ارزی و گشایش اعتبارات بین‌المللی',
    latinSubtitle: 'Cross-Border Treasury & Trade Finance',
    summary:
      'ساختاردهی امن تراکنش‌های کلان تجاری از طریق شبکه صرافی‌ها و کارگزاران بانکی هلدینگ مَلا در دبی، استانبول، شانگهای و فرانکفورت بدون توقف زنجیره تامین.',
    colSpan: 'col-span-1',
    image: GENERATED_IMAGES.headquarters,
    metricsLine: 'تسویه T+1 در ۴ هاب مالی · پوشش ریسک نوسان نرخ ارز · گشایش LC و SBLC',
    deliverables: [
      'حواله‌های ارزی مستقیم (TT) به حساب تولیدکنندگان به یورو، دلار، درهم و یوان چین (CNY)',
      'تامین مالی زنجیره تامین (Supply Chain Finance) و خرید اعتباری برای صنایع معتبر داخلی',
      'تهاتر ارزی صادرات در برابر واردات با کمترین کارمزد تبدیل نرخ (Spread) در بازار نیما و آزاد',
      'صدور ضمانت‌نامه‌های حسن انجام تعهدات بازرگانی بین‌المللی از کارگزاران امارات و ترکیه',
    ],
    requiredDocs: ['Commercial Contract', 'Swift MT103 / LC Draft', 'Escrow Settlement Agreement', 'Beneficiary Compliance Audit'],
    corridorHighlight: 'دبی (DIFC) · استانبول · شانگهای · زوریخ',
  },
  {
    id: 'customs-clearance',
    index: '۰۳',
    title: 'ترخیص اختصاصی گمرکی از مسیر سبز و مدیریت تعرفه',
    latinSubtitle: 'Green-Corridor Customs & Tariff Engineering',
    summary:
      'حضور مستقیم تیم حق‌العمل‌کاران رسمی گمرک مَلا در بندر شهید رجایی، فرودگاه امام خمینی، بوشهر و بازرگان با استفاده از تسهیلات فعالان مجاز اقتصادی (AEO).',
    colSpan: 'col-span-1',
    image: GENERATED_IMAGES.airCargo,
    metricsLine: 'میانگین ترخیص ۴ تا ۷ روز کاری · حمل یکسره · معافیت حقوق ورودی خطوط تولید',
    deliverables: [
      'ثبت سفارش بازرگانی در سامانه جامع تجارت (NTSW) و اخذ مجوزهای فنی، استاندارد و قرنطینه',
      'کارشناسی دقیق کد تعرفه (HS Code) جهت جلوگیری از جرایم مغایرت گمرکی و بهینه‌سازی حقوق ورودی',
      'ترخیص درصدی (۹۰ درصدی) و حمل یکسره شبانه‌روزی مواد اولیه فاسدشدنی یا حیاتی خطوط تولید',
      'دفاعیه تخصصی در کمیسیون‌های رسیدگی به اختلافات گمرکی و استرداد حقوق ورودی صادراتی',
    ],
    requiredDocs: ['Packing List & Commercial Invoice', 'Bill of Lading (B/L) or AWB', 'NTSW Registration Code', 'Standard COI Certificate'],
    corridorHighlight: 'شهید رجایی · فرودگاه امام (IKA) · بازرگان · انزلی',
  },
  {
    id: 'multimodal-logistics',
    index: '۰۴',
    title: 'لجستیک چندوجهی، چارتر دریایی و حمل هوایی فوریتی',
    latinSubtitle: 'Multimodal Freight, Vessel Chartering & Air Cargo',
    summary:
      'مدیریت یکپارچه کانتینرهای اختصاصی (FCL/LCL)، اجاره کشتی‌های فله‌بر (Bulk Chartering) و پروازهای کارگو برای قطعات اورژانسی با رصد لحظه‌ای موقعیت محموله.',
    colSpan: 'lg:col-span-2',
    image: GENERATED_IMAGES.heroPort,
    metricsLine: 'قرارداد مستقیم با ۱۲ خط کشتیرانی · انبارهای باندد در جبل‌علی و مرسین · بیمه تمام‌خطر کلوز A',
    deliverables: [
      'حمل کانتینری یخچالی (Reefer)، ایزوتانک (ISO Tank) و تجهیزات ترافیکی فوق‌سنگین (Project Cargo)',
      'عملیات Cross-Stuffing و تعویض اسناد حمل در منطقه آزاد جبل‌علی و بندر مرسین با حفظ محرمانگی کامل',
      'چارتر پروازهای باری اختصاصی برای اورهال کارخانجات، صنایع دارویی و قطعات حساس الکترونیک',
      'تحویل Door-to-Door از خط تولید فروشنده خارجی تا باسکول کارخانه شما در سراسر کشور',
    ],
    requiredDocs: ['Ocean Bill of Lading (Master/House)', 'Cargo Manifest', 'Clause A Marine Insurance Policy', 'CMR / TIR Carnet'],
    corridorHighlight: 'خلیج فارس · کریدور شمال-جنوب · دریای مدیترانه · شرق آسیا',
  },
];

export interface SourcingCatalogItem {
  id: string;
  title: string;
  sector: 'all' | 'petrochemical' | 'metals' | 'machinery' | 'air-express';
  sectorLabel: string;
  hsCode: string;
  origin: string;
  moq: string;
  incotermDefault: 'FOB' | 'CIF' | 'CFR' | 'DDP';
  leadTime: string;
  specSummary: string;
  estimatedUnitRange: string;
}

export const SOURCING_CATALOG: SourcingCatalogItem[] = [
  {
    id: 'ss-304-316-coils',
    title: 'کویل و ورق استنلس استیل 304L و 316L صنایع غذایی و نفت',
    sector: 'metals',
    sectorLabel: 'فلزات و آلیاژها',
    hsCode: '7219.33.00',
    origin: 'پوسکو کره‌جنوبی / تیسکو چین',
    moq: '25 Metric Tons (1x20\' FCL)',
    incotermDefault: 'CIF',
    leadTime: '۱۶ تا ۲۲ روز تا بندرعباس',
    specSummary: 'ضخامت ۰.۵ تا ۱۲ میلی‌متر · فینیش 2B و BA · همراه با گواهی متالورژی MTC 3.1 و تاییدیه SGS',
    estimatedUnitRange: '$2,180 - $3,450 / MT',
  },
  {
    id: 'pp-copolymer-granules',
    title: 'گرانول پلی‌پروپیلن کوپلیمر ضربه‌پذیر و پلی‌اتیلن سنگین (HDPE)',
    sector: 'petrochemical',
    sectorLabel: 'پتروشیمی و پلیمر',
    hsCode: '3902.30.00',
    origin: 'امارات / عربستان / کره‌جنوبی',
    moq: '48 Metric Tons (2x40\' HC)',
    incotermDefault: 'CFR',
    leadTime: '۷ تا ۱۲ روز کاری',
    specSummary: 'گرید تزریقی و فیلم بسته‌بندی دارویی و خودرویی · MFI استاندارد · کیسه جامبوبگ ۲۵ و ۱۰۰۰ کیلویی',
    estimatedUnitRange: '$1,090 - $1,340 / MT',
  },
  {
    id: 'siemens-abb-drives',
    title: 'درایوهای صنعتی، PLC، سروو موتور و تجهیزات اتوماسیون خطوط تولید',
    sector: 'air-express',
    sectorLabel: 'حمل هوایی و ابزار دقیق',
    hsCode: '8537.10.90',
    origin: 'هامبورگ آلمان / دبی امارات',
    moq: 'ارزش حداقل $15,000',
    incotermDefault: 'DDP',
    leadTime: '۴ تا ۶ روز (کارگو هوایی IKA)',
    specSummary: 'تامین اورجینال از توزیع‌کنندگان رسمی اروپا با سریال نامبر قابل استعلام، ترخیص فوری فرودگاه امام',
    estimatedUnitRange: 'بر اساس پارت‌نامبر فنی',
  },
  {
    id: 'cnc-injection-line',
    title: 'خطوط کامل تزریق پلاستیک، اکسترودر و مراکز ماشین‌کاری ۵ محور CNC',
    sector: 'machinery',
    sectorLabel: 'ماشین‌آلات صنعتی',
    hsCode: '8477.10.00',
    origin: 'آلمان / تایوان / چین (Tier-1)',
    moq: '۱ خط کامل یا ۱ دستگاه',
    incotermDefault: 'DDP',
    leadTime: '۳۰ تا ۴۵ روز (شامل نصب و ترخیص)',
    specSummary: 'اخذ معافیت گمرکی ماشین‌آلات خط تولید از وزارت صمت، بازرسی COI مبدا و حمل ترافیکی تا کارخانه',
    estimatedUnitRange: '$65,000 - $480,000 / Unit',
  },
  {
    id: 'titanium-dioxide-rutile',
    title: 'دی‌اکسید تیتانیوم روتایل (TiO2) و افزودنی‌های تخصصی رنگ و رزین',
    sector: 'petrochemical',
    sectorLabel: 'پتروشیمی و پلیمر',
    hsCode: '3206.11.00',
    origin: 'شانگهای چین / استانبول ترکیه',
    moq: '20 Metric Tons',
    incotermDefault: 'CIF',
    leadTime: '۱۵ تا ۲۰ روز کاری',
    specSummary: 'خلوص بالای ۹۴٪ · مقاومت نوری بالا · مناسب صنایع مستربچ، پوشش‌های صنعتی و مرکب چاپ',
    estimatedUnitRange: '$2,390 - $2,750 / MT',
  },
  {
    id: 'seamless-boiler-tubes',
    title: 'لوله‌های مانیسمان بدون درز آتش‌خوار و مبدل حرارتی (ASTM A106 / A179)',
    sector: 'metals',
    sectorLabel: 'فلزات و آلیاژها',
    hsCode: '7304.31.90',
    origin: 'چین / اروپای غربی',
    moq: '50 Metric Tons',
    incotermDefault: 'CIF',
    leadTime: '۲۰ تا ۲۵ روز کاری',
    specSummary: 'تست هیدرواستاتیک و اولتراسونیک ۱۰۰٪ در کارخانه مبدا · تاییدیه وندور لیست نفت، گاز و پتروشیمی',
    estimatedUnitRange: '$1,420 - $1,980 / MT',
  },
];

export type Product3DShowcaseType =
  | 'steel-coils'
  | 'petro-drums'
  | 'machinery-core'
  | 'iso-containers';

export interface ShowcaseProductItem {
  id: string;
  catalogId: string;
  code: string;
  title: string;
  latinGrade: string;
  category: 'metals' | 'petrochemical' | 'machinery' | 'electronics';
  categoryLabel: string;
  image: string;
  stockStatus: 'ready-warehouse' | 'on-water' | 'factory-order';
  stockBadgeText: string;
  availableLotQty: string;
  warehouseLocation: string;
  brandAndOrigin: string;
  packagingSpec: string;
  moq: string;
  priceIndication: string;
  paymentTerms: string;
  samplePolicy: string;
  technicalSpecs: { label: string; value: string }[];
  certificates: string[];
  model3DType: Product3DShowcaseType;
}

export const SHOWCASE_PRODUCTS: ShowcaseProductItem[] = [
  {
    id: 'prod-ss316-coil',
    catalogId: 'ss-304-316-coils',
    code: 'MOLA-SKU-101',
    title: 'کویل و ورق استنلس استیل 304L / 316L نورد سرد',
    latinGrade: 'AISI 304L & 316L Cold Rolled Stainless Steel Coils',
    category: 'metals',
    categoryLabel: 'فلزات و مقاطع آلیاژی',
    image: GENERATED_IMAGES.heroPort,
    stockStatus: 'ready-warehouse',
    stockBadgeText: 'موجود در انبار تهران و بندرعباس (تحویل فوری)',
    availableLotQty: '۱۷۵ تن آماده بارگیری فوری',
    warehouseLocation: 'انبار اختصاصی مَلا در شورآباد تهران و منطقه ویژه شهید رجایی',
    brandAndOrigin: 'POSCO کره‌جنوبی / TISCO چین (درجه یک صادراتی)',
    packagingSpec: 'کویل‌های ۵ تا ۸ تنی با روکش PVC لیزری، کاغذ ضدزنگ VCI و پالت چوبی تقویت‌شده',
    moq: 'حداقل ۵ تن (از موجودی انبار) / ۲۵ تن (سفارش کانتینری)',
    priceIndication: '$2,180 - $3,450 / MT',
    paymentTerms: 'نقدی ریالی (فاکتور رسمی) · اعتباری اسنادی (LC داخلی) · ارزی CIF',
    samplePolicy: 'امکان ارسال برگه آنالیز متالورژی (MTC 3.1) و نمونه ورق A4 پیش از تسویه',
    technicalSpecs: [
      { label: 'ضخامت قابل عرضه', value: '۰.۵ الی ۶.۰ میلی‌متر (تلرانس دقیق استاندارد ASTM A240)' },
      { label: 'عرض کویل و فینیش سطحی', value: '۱۰۰۰، ۱۲۱۹ و ۱۵۰۰ میلی‌متر · فینیش 2B / BA / No.4' },
      { label: 'کاربرد صنعتی', value: 'مخازن صنایع لبنی و دارویی، مبدل‌های حرارتی، صنایع نفت و پتروشیمی' },
    ],
    certificates: ['MTC 3.1 EN 10204', 'SGS Pre-Shipment', 'گواهی مبدا و برگ سبز گمرکی'],
    model3DType: 'steel-coils',
  },
  {
    id: 'prod-hdpe-pp-granule',
    catalogId: 'pp-copolymer-granules',
    code: 'MOLA-SKU-204',
    title: 'گرانول پلی‌پروپیلن کوپلیمر ضربه‌پذیر و پلی‌اتیلن سنگین',
    latinGrade: 'Impact Copolymer PP (EP440G) & Film/Pipe Grade HDPE',
    category: 'petrochemical',
    categoryLabel: 'پلیمر و مواد شیمیایی',
    image: GENERATED_IMAGES.petrochemical,
    stockStatus: 'on-water',
    stockBadgeText: 'محموله روی آب · تحویل ۸ روزه در بندرعباس',
    availableLotQty: '۱۹۲ تن (۸ کانتینر ۴۰ فوت در مسیر جبل‌علی به بندرعباس)',
    warehouseLocation: 'قابل واگذاری پشت گمرک (پروفرما/قبض انبار) یا تحویل DDP درب کارخانه',
    brandAndOrigin: 'Borouge امارات / SABIC عربستان / Lotte کره‌جنوبی',
    packagingSpec: 'کیسه‌های ۲۵ کیلوگرمی لمینت ضد رطوبت روی پالت شیرینگ‌شده یا جامبوبگ ۱۰۰۰ کیلویی',
    moq: '۲۴ تن (۱ کانتینر) یا پیش‌خرید پارت کامل با تخفیف روی آب',
    priceIndication: '$1,090 - $1,340 / MT',
    paymentTerms: 'پیش‌پرداخت ۳۰٪ هنگام رزرو بارنامه + تسویه همزمان با ترخیص',
    samplePolicy: 'ارسال کیسه نمونه ۲۵ کیلویی آزمایشگاهی جهت تست خط تزریق یا اکسترودر',
    technicalSpecs: [
      { label: 'شاخص جریان مذاب (MFI)', value: '۶.۰ الی ۱۲.۰ g/10min (پایداری حرارتی و ضربه‌پذیری بالا)' },
      { label: 'گریدهای موجود در پارت', value: 'گرید تزریقی قطعات خودرو، فیلم بسته‌بندی دارویی و لوله تحت فشار' },
      { label: 'استاندارد بهداشتی', value: 'دارای تاییدیه Food Contact (FDA) و برگه آنالیز COA هر بچ' },
    ],
    certificates: ['COA Batch Analysis', 'MSDS Safety Sheet', 'FDA Food Grade'],
    model3DType: 'petro-drums',
  },
  {
    id: 'prod-tio2-rutile',
    catalogId: 'titanium-dioxide-rutile',
    code: 'MOLA-SKU-209',
    title: 'دی‌اکسید تیتانیوم روتایل (TiO2) و پیگمنت‌های تخصصی پوشش و مستربچ',
    latinGrade: 'Rutile Titanium Dioxide Pigment R-996 / R-2195',
    category: 'petrochemical',
    categoryLabel: 'پلیمر و مواد شیمیایی',
    image: GENERATED_IMAGES.petrochemical,
    stockStatus: 'ready-warehouse',
    stockBadgeText: 'موجود در انبار تهران (تحویل ۲۴ ساعته)',
    availableLotQty: '۶۰ تن موجود در انبار کهریزک و شهریار',
    warehouseLocation: 'انبار مرکزی مواد شیمیایی هلدینگ مَلا (تهران)',
    brandAndOrigin: 'Lomon Billions چین / کرونوس اروپا',
    packagingSpec: 'کیسه‌های ۲۵ کیلوگرمی کاغذی چندلایه روی پالت ۱ تنی',
    moq: '۲ تن (خرید از انبار تهران) / ۲۰ تن (واردات مستقیم CIF)',
    priceIndication: '$2,390 - $2,750 / MT',
    paymentTerms: 'نقدی ریالی با فاکتور رسمی ارزش افزوده یا تسویه اعتباری ۶۰ روزه ویژه مشتریان ثابت',
    samplePolicy: 'ارسال نمونه رایگان ۱ کیلوگرمی به آزمایشگاه کنترل کیفیت کارخانه شما',
    technicalSpecs: [
      { label: 'درصد خلوص TiO2 و روتایل', value: 'خلوص بالای ۹۴.۵٪ · محتوای فاز روتایل ۹۸.۵٪ با پوشش زیرکونیوم-آلومینا' },
      { label: 'قدرت پوشانندگی و سفیدی', value: 'مقاومت فوق‌العاده در برابر زردشدگی UV و پراکندگی عالی در رزین و پلیمر' },
      { label: 'صنایع هدف', value: 'تولیدکنندگان رنگ‌های صنعتی، مستربچ سفید، پروفیل UPVC و مرکب چاپ' },
    ],
    certificates: ['COA Lab Report', 'SGS Quality Seal', 'ISO 591-1 Type R2'],
    model3DType: 'petro-drums',
  },
  {
    id: 'prod-seamless-tubes',
    catalogId: 'seamless-boiler-tubes',
    code: 'MOLA-SKU-108',
    title: 'لوله‌های مانیسمان بدون درز آتش‌خوار و مبدل حرارتی (A106 / A179)',
    latinGrade: 'ASTM A106 Gr.B & A179 Seamless Boiler & Heat Exchanger Tubes',
    category: 'metals',
    categoryLabel: 'فلزات و مقاطع آلیاژی',
    image: GENERATED_IMAGES.heroPort,
    stockStatus: 'on-water',
    stockBadgeText: 'در حال ترخیص در گمرک شهید رجایی (تحویل ۵ روزه)',
    availableLotQty: '۱۲۰ تن در سایزهای ۱/۲ تا ۸ اینچ (رده ۴۰ و ۸۰)',
    warehouseLocation: 'محوطه کانتینری بندر شهید رجایی (آماده حمل یکسره به سراسر کشور)',
    brandAndOrigin: 'TPCO / Baosteel چین (مورد تایید وندور لیست نفت و گاز)',
    packagingSpec: 'بندیل‌های شش‌ضلعی تسمه‌کشی شده با درپوش پلاستیکی دو سر (Beveled Ends) و پوشش وارنیش',
    moq: '۱۰ تن (از پارت بندرعباس) / ۵۰ تن (سفارش تولید کارخانه)',
    priceIndication: '$1,420 - $1,980 / MT',
    paymentTerms: 'قرارداد رسمی DDP یا واگذاری مستقیم کوتاژ گمرکی',
    samplePolicy: 'ارائه گواهی تست هیدرواستاتیک، اولتراسونیک (UT) و Eddy Current پیش از خرید',
    technicalSpecs: [
      { label: 'استاندارد ساخت و متریال', value: 'ASTM A106 Grade B / ASME SA179 · کشش سرد و نورد گرم بدون درز' },
      { label: 'آزمون‌های غیرمخرب (NDT)', value: '۱۰۰٪ تست هیدرواستاتیک و اولتراسونیک تحت نظارت بازرس مقیم SGS' },
      { label: 'طول شاخه‌ها', value: '۶ متری و ۱۲ متری دقیق (Fixed Length) طبق نقشه مبدل حرارتی' },
    ],
    certificates: ['MTC 3.2 Third-Party', 'NACE MR0175', 'API 5L / ASTM Certified'],
    model3DType: 'steel-coils',
  },
  {
    id: 'prod-siemens-abb-automation',
    catalogId: 'siemens-abb-drives',
    code: 'MOLA-SKU-302',
    title: 'درایوهای صنعتی، اینورتر، PLC و شیرآلات کنترلی اورجینال اروپا',
    latinGrade: 'Industrial VFD Drives, PLC Modules & Actuated Control Valves',
    category: 'electronics',
    categoryLabel: 'ابزار دقیق و اتوماسیون',
    image: GENERATED_IMAGES.airCargo,
    stockStatus: 'ready-warehouse',
    stockBadgeText: 'موجودی انبار تهران + تامین هوایی ۴ روزه از دبی/آلمان',
    availableLotQty: '۸۵۰ قطعه پرمصرف در انبار تهران + تامین فوری پارت‌نامبرهای خاص',
    warehouseLocation: 'انبار فنی ستاد مرکزی تهران و هاب فرودگاهی دبی (DXB)',
    brandAndOrigin: 'تامین مستقیم از توزیع‌کنندگان رسمی آلمان، ایتالیا و امارات',
    packagingSpec: 'بسته‌بندی اورجینال کارخانه با هولوگرام اصالت، پالت ضدالکتریسیته ساکن و بیمه هوایی',
    moq: 'تامین از ۱ قطعه اورژانسی (اورهال) تا پکیج کامل اتوماسیون کارخانه',
    priceIndication: 'بر اساس پارت‌نامبر فنی (تحویل DDP)',
    paymentTerms: 'تسویه ریالی یا ارزی با ضمانت اصالت ۱۲ ماهه هلدینگ مَلا',
    samplePolicy: 'ارائه سریال‌نامبر قابل استعلام در سامانه سازنده پیش از تحویل فیزیکی',
    technicalSpecs: [
      { label: 'تضمین اصالت (Anti-Counterfeit)', value: 'خرید مستقیم از شبکه توزیع رسمی اروپا با گواهی اصالت و ترکینگ کد' },
      { label: 'سرعت تامین پارت‌های اورژانسی', value: 'حمل هوایی اکسپرس از فرانکفورت و دبی و ترخیص ۴۸ ساعته فرودگاه امام' },
      { label: 'دامنه تجهیزات', value: 'سروو موتور، اینورتر توان بالا، سنسورهای فشار/دما و شیرآلات پنوماتیک' },
    ],
    certificates: ['OEM Serial Verification', 'CE / TUV Rheinland', '۱۲ ماه گارانتی اصالت مَلا'],
    model3DType: 'machinery-core',
  },
  {
    id: 'prod-cnc-injection-machinery',
    catalogId: 'cnc-injection-line',
    code: 'MOLA-SKU-401',
    title: 'ماشین‌آلات تزریق پلاستیک، اکسترودر و مراکز ماشین‌کاری CNC',
    latinGrade: 'High-Speed Servo Injection Molding & 5-Axis CNC Centers',
    category: 'machinery',
    categoryLabel: 'ماشین‌آلات خطوط تولید',
    image: GENERATED_IMAGES.headquarters,
    stockStatus: 'factory-order',
    stockBadgeText: 'تامین مستقیم از سازنده با معافیت گمرکی خط تولید',
    availableLotQty: '۲ دستگاه آماده بارگیری در گمرک + سفارش‌گذاری اختصاصی',
    warehouseLocation: 'تحویل و نصب در سایت کارخانه خریدار (DDP سراسر ایران)',
    brandAndOrigin: 'برترین سازندگان Tier-1 تایوان، چین و آلمان',
    packagingSpec: 'بسته‌بندی وکیوم آلومینیومی ضد رطوبت دریایی در کانتینرهای Open-Top و Flat-Rack',
    moq: '۱ دستگاه یا ۱ خط کامل تولید با تجهیزات جانبی',
    priceIndication: '$65,000 - $480,000 / Unit',
    paymentTerms: 'گشایش اعتبار اسنادی (LC) · تامین مالی یوزانس ۱۸۰ روزه · تهاتر با صادرات',
    samplePolicy: 'هماهنگی بازدید و تست گرم دستگاه (FAT) در کارخانه سازنده یا ویدیوکنفرانس زنده',
    technicalSpecs: [
      { label: 'معافیت حقوق ورودی', value: 'اخذ مجوز معافیت گمرکی ماشین‌آلات خط تولید از وزارت صمت توسط تیم مَلا' },
      { label: 'خدمات مهندسی و نصب', value: 'شامل بازرسی COI مبدا، حمل ترافیکی، ترخیص و راه‌اندازی کامل در کارخانه' },
      { label: 'تامین قطعات یدکی', value: 'تضمین تامین قطعات یدکی و قالب‌ها به مدت ۵ سال پس از نصب' },
    ],
    certificates: ['Bureau Veritas COI', 'Factory Acceptance Test (FAT)', 'معافیت گمرکی صمت'],
    model3DType: 'machinery-core',
  },
];


export interface CaseStudyItem {
  id: string;
  projectCode: string;
  title: string;
  industry: string;
  primaryMetric: string;
  metricContext: string;
  contractValue: string;
  route: string;
  incoterm: string;
  challengeAndOutcome: string;
  testimonialQuote: string;
  clientName: string;
  clientRole: string;
  clientOrganization: string;
}

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    id: 'case-steel-supply',
    projectCode: 'MOLA-PRJ-409',
    title: 'تامین و واردات مستمر ۱,۸۰۰ تن ورق استنلس استیل صنایع لبنی و دارویی',
    industry: 'صنایع فلزی و تجهیزات فرآیندی',
    primaryMetric: '۲۱.۵٪ کاهش بهای تمام‌شده',
    metricContext: 'در مقایسه با خرید از واسطه‌های منطقه‌ای طی ۲ فصل متوالی',
    contractValue: '$4,650,000',
    route: 'پوهانگ کره‌جنوبی ← جبل‌علی ← بندر شهید رجایی',
    incoterm: 'DDP اصفهان',
    challengeAndOutcome:
      'با حذف دو لایه بروکر میانی و عقد قرارداد مستقیم فریم‌ورک با تولیدکننده مبدا، زمان خواب سرمایه از ۶۵ روز به ۲۴ روز کاهش یافت و ترخیص ۹۰ درصدی در بندرعباس ظرف ۴ روز کاری انجام شد.',
    testimonialQuote:
      '«پیش از همکاری با هلدینگ مَلا، نوسانات تخصیص ارز و توقف محموله‌ها در بندرعباس برنامه تولید ما را مختل می‌کرد. اکنون کل فرآیند از بازرسی SGS در کره‌جنوبی تا تخلیه در انبار اصفهان با قیمت قطعی و بدون یک روز تاخیر مدیریت می‌شود.»',
    clientName: 'مهندس کسری طاهریان',
    clientRole: 'معاون زنجیره تامین و تدارکات خارجی',
    clientOrganization: 'گروه صنعتی تجهیزات فرآیندی پارس‌استیل',
  },
  {
    id: 'case-turbine-aircargo',
    projectCode: 'MOLA-PRJ-518',
    title: 'چارتر هوایی و ترخیص ۵۴ ساعته روتور و سیستم کنترل نیروگاه سیکل ترکیبی',
    industry: 'انرژی، نیروگاه و پتروشیمی',
    primaryMetric: '۵۴ ساعت از مبدا تا سایت',
    metricContext: 'جلوگیری از توقف خط تولید به ارزش روزانه ۱۸۰ هزار دلار',
    contractValue: '$1,920,000',
    route: 'فرانکفورت / استانبول ← گمرک فرودگاه امام خمینی (IKA)',
    incoterm: 'DAP عسلویه',
    challengeAndOutcome:
      'در شرایط اورهال اضطراری، هماهنگی همزمان پرواز کارگو، اخذ مجوز حمل یکسره گمرک فرودگاه امام و اسکورت ترافیکی تا عسلویه بدون توقف در انبارهای عمومی اجرا گردید.',
    testimonialQuote:
      '«سرعت عمل تیم گمرکی و لجستیک مَلا در ترخیص شبانه تجهیزات حساس ابزار دقیق و هماهنگی پرواز چارتر از استانبول، رکورد سریع‌ترین تامین اضطراری ۱۰ سال اخیر مجتمع ما را ثبت کرد.»',
    clientName: 'دکتر فرهاد رستگار',
    clientRole: 'مدیر ارشد بازرگانی و مهندسی خرید',
    clientOrganization: 'هلدینگ پتروپالایش جنوب',
  },
  {
    id: 'case-polymer-export',
    projectCode: 'MOLA-PRJ-604',
    title: 'صادرات ۴۲,۰۰۰ تن گرانول پلیمری و تهاتر ارزی با ماشین‌آلات بسته‌بندی',
    industry: 'صادرات پتروشیمی و مهندسی مالی',
    primaryMetric: '$48.4M گردش ارزی موفق',
    metricContext: 'تسویه ۱۰۰٪ تعهدات ارزی و واردات ۴ خط تولید تمام‌اتوماتیک در مقابل صادرات',
    contractValue: '$48,400,000',
    route: 'بندر امام خمینی ← مرسین ترکیه / چینگدائو چین',
    incoterm: 'CFR / CIF',
    challengeAndOutcome:
      'طراحی سازوکار تهاتر مستقیم کوپن‌های صادراتی با خطوط تولید اروپایی، کارمزد تبدیل و انتقال ارز را ۳.۴ درصد کاهش داد و ریسک بلوکه شدن منابع ارزی را به صفر رساند.',
    testimonialQuote:
      '«اشراف حقوقی و بانکی هلدینگ مَلا بر مقررات تجارت فرامرزی و تهاتر ارزی، امکان نوسازی کل ناوگان ماشین‌آلات کارخانه ما را بدون فشار نقدینگی ریالی فراهم ساخت.»',
    clientName: 'مهندس شهرام نوری‌زاد',
    clientRole: 'عضو هیئت‌مدیره و مدیرعامل',
    clientOrganization: 'مجتمع صنایع پلیمری و بسته‌بندی پیشرو',
  },
];

export interface TradeCorridor {
  id: string;
  title: string;
  latinCode: string;
  originHubs: string;
  entryCustoms: string;
  avgTransitDays: string;
  bankingInstrument: string;
  specialEngineering: string;
  description: string;
  checkpoints: {
    step: string;
    location: string;
    duration: string;
    detail: string;
  }[];
}

export const GLOBAL_TRADE_CORRIDORS: TradeCorridor[] = [
  {
    id: 'east-asia-maritime',
    title: 'کریدور دریایی خاور دور و هاب جبل‌علی',
    latinCode: 'CORRIDOR 01 · CN / KR → JAFZA → BND',
    originHubs: 'شانگهای، شنژن، نینگبو، بوسان',
    entryCustoms: 'مجتمع بندری شهید رجایی (بندرعباس)',
    avgTransitDays: '۱۶ تا ۲۱ روز تقویمی',
    bankingInstrument: 'یوان مستقیم (CNY) · درهم امارات (AED) · SBLC',
    specialEngineering: 'عملیات Cross-Stuffing، تعویض بارنامه (Switch B/L) در جبل‌علی و حمل یکسره کانتینری',
    description:
      'اصلی‌ترین شریان واردات ورق‌های فولادی، گرانول‌های پلیمری و خطوط تولید آسیایی با امکان تجمیع خرده‌بارها (LCL) در انبار اختصاصی مَلا در منطقه آزاد جبل‌علی و شانگهای.',
    checkpoints: [
      {
        step: '۰۱',
        location: 'کارخانه مبدا (چین / کره‌جنوبی)',
        duration: 'روز ۱ تا ۳',
        detail: 'نمونه‌برداری آزمایشگاهی SGS، کنترل ابعاد و صدور گواهی متالورژی MTC 3.1 پیش از پلمپ کانتینر',
      },
      {
        step: '۰۲',
        location: 'بندر شانگهای / بوسان',
        duration: 'روز ۴ تا ۱۵',
        detail: 'ترخیص صادراتی مبدا و حرکت با خطوط مستقیم کشتیرانی به سمت خلیج فارس',
      },
      {
        step: '۰۳',
        location: 'منطقه آزاد جبل‌علی (JAFZA)',
        duration: 'روز ۱۶ تا ۱۷',
        detail: 'تنظیم اسناد تجاری، صدور گواهی مبدا ثانویه در صورت نیاز و فیدر مستقیم به بندرعباس',
      },
      {
        step: '۰۴',
        location: 'گمرک شهید رجایی و حمل تا کارخانه',
        duration: 'روز ۱۸ تا ۲۱',
        detail: 'ترخیص ۹۰ درصدی از مسیر سبز گمرکی AEO و بارگیری مستقیم روی تریلی به مقصد کارخانه',
      },
    ],
  },
  {
    id: 'europe-mersin-land',
    title: 'کریدور صنعتی اروپا و ترانزیت مرسین - بازرگان',
    latinCode: 'CORRIDOR 02 · DE / IT → MERSIN → BAZARGAN',
    originHubs: 'هامبورگ، میلان، روتردام، استانبول',
    entryCustoms: 'گمرک بازرگان / منطقه آزاد ماکو / سهلان تبریز',
    avgTransitDays: '۱۲ تا ۱۶ روز تقویمی',
    bankingInstrument: 'حواله یورویی SEPA از کارگزار استانبول و فرانکفورت',
    specialEngineering: 'ترانزیت دووجهی دریایی-زمینی یا کامیون دربست (FTL) با کارنه تیر (TIR) بدون تخلیه میانی',
    description:
      'مسیر طلایی تامین ماشین‌آلات دقیق اروپایی، قطعات خطوط تولید، شیرآلات نفت و گاز و مواد شیمیایی تخصصی با تسویه مستقیم یورویی از طریق دفتر استانبول هلدینگ مَلا.',
    checkpoints: [
      {
        step: '۰۱',
        location: 'هاب جمع‌آوری هامبورگ / میلان',
        duration: 'روز ۱ تا ۲',
        detail: 'تحویل EXW از کارخانه سازنده اروپایی، بسته‌بندی ضدضربه و اخذ تاییدیه انطباق COI',
      },
      {
        step: '۰۲',
        location: 'پایانه باندد استانبول / بندر مرسین',
        duration: 'روز ۳ تا ۸',
        detail: 'تکمیل تشریفات ترانزیت خارجی، پلمپ کارنه تیر و صدور اسناد حمل CMR بین‌المللی',
      },
      {
        step: '۰۳',
        location: 'مرز بازرگان و گمرک تخصصی سهلان',
        duration: 'روز ۹ تا ۱۳',
        detail: 'ورود بدون نوبت کامیون‌های ترانزیتی و اعمال معافیت حقوق ورودی ماشین‌آلات خط تولید',
      },
      {
        step: '۰۴',
        location: 'تخلیه در سایت صنعتی خریدار',
        duration: 'روز ۱۴ تا ۱۶',
        detail: 'تحویل روی باسکول کارخانه به همراه برگ سبز گمرکی و فاکتور رسمی',
      },
    ],
  },
  {
    id: 'air-charter-ika',
    title: 'کریدور چارتر هوایی و اورهال اضطراری (IKA Express)',
    latinCode: 'CORRIDOR 03 · FRA / DXB / PVG → IKA AIRPORT',
    originHubs: 'فرانکفورت، دبی (DXB)، شانگهای (Pudong)',
    entryCustoms: 'گمرک فرودگاه بین‌المللی امام خمینی (ره)',
    avgTransitDays: '۴۸ تا ۹۶ ساعت (۲ تا ۴ روز)',
    bankingInstrument: 'تسویه آنی T+0 از تنخواه ارزی مستقر در دبی و استانبول',
    specialEngineering: 'ترخیص شبانه‌روزی قطعات اورژانسی، دارو و بردهای ابزار دقیق با مجوز حمل یکسره',
    description:
      'طراحی‌شده برای صنایع پیوسته (پتروشیمی، فولاد، نیروگاه و داروسازی) در زمان توقف خط تولید که هر ساعت تاخیر زیان سنگینی به همراه دارد.',
    checkpoints: [
      {
        step: '۰۱',
        location: 'تحویل فوری از وندور مبدا',
        duration: 'ساعت ۱ تا ۱۲',
        detail: 'تست اصالت قطعه، بسته‌بندی استاندارد یاتا (IATA DG/Safe) و انتقال به ترمینال کارگو فرودگاه مبدا',
      },
      {
        step: '۰۲',
        location: 'پرواز مستقیم کارگو به تهران',
        duration: 'ساعت ۱۳ تا ۳۶',
        detail: 'صدور بارنامه هوایی (Master AWB) روی اولین پرواز باری یا مسافری پهن‌پیکر',
      },
      {
        step: '۰۳',
        location: 'ترخیص فوری گمرک فرودگاه امام',
        duration: 'ساعت ۳۷ تا ۶۰',
        detail: 'ارزیابی در محل و خروج محموله با ضمانت‌نامه بانکی مَلا بدون رسوب در انبار فرودگاه',
      },
      {
        step: '۰۴',
        location: 'ارسال اختصاصی تا اتاق کنترل کارخانه',
        duration: 'ساعت ۶۱ تا ۷۲',
        detail: 'حمل با خودروی اختصاصی بیمه شده تا محل نصب در کارخانه یا نیروگاه',
      },
    ],
  },
  {
    id: 'caspian-north-south',
    title: 'کریدور شمال-جنوب و دریای خزر (غلات، چوب و فلزات)',
    latinCode: 'CORRIDOR 04 · RU / KZ → CASPIAN → ANZALI / AMIRABAD',
    originHubs: 'آستراخان، ماخاچ‌قلعه، آکتائو',
    entryCustoms: 'مجتمع بندری کاسپین (انزلی) و بندر امیرآباد',
    avgTransitDays: '۸ تا ۱۲ روز تقویمی',
    bankingInstrument: 'روبل روسیه (RUB) · تهاتر صادراتی · درهم',
    specialEngineering: 'چارتر کشتی‌های فله‌بر ۳,۰۰۰ تا ۵,۰۰۰ تنی خزری و تخلیه مستقیم در سیلو یا واگن ریلی',
    description:
      'بهینه‌ترین مسیر تامین نهاده‌های دامی، غلات استراتژیک، الوار و کاغذ صنعتی، فروآلیاژها و شمش‌های فلزی از اتحادیه اقتصادی اوراسیا با تعرفه ترجیحی.',
    checkpoints: [
      {
        step: '۰۱',
        location: 'سیلو و انبار بنادر آستراخان / آکتائو',
        duration: 'روز ۱ تا ۳',
        detail: 'بازرسی قرنطینه، رطوبت‌سنجی و صدور گواهی بهداشت و مبدا اوراسیا (EAEU)',
      },
      {
        step: '۰۲',
        location: 'حمل دریایی با کشتی چارتری مَلا',
        duration: 'روز ۴ تا ۸',
        detail: 'حرکت مستقیم در دریای خزر به سمت بندر امیرآباد یا منطقه آزاد انزلی',
      },
      {
        step: '۰۳',
        location: 'تخلیه یکسره (Direct Discharge)',
        duration: 'روز ۹ تا ۱۰',
        detail: 'تخلیه مستقیم از خن کشتی روی کامیون یا واگن ریلی با اعمال تعرفه ترجیحی اوراسیا',
      },
      {
        step: '۰۴',
        location: 'تحویل در کارخانه یا سیلوی مقصد',
        duration: 'روز ۱۱ تا ۱۲',
        detail: 'تصفیه نهایی باسکول گمرکی و تحویل کامل محموله فله',
      },
    ],
  },
];

export interface PartnershipModel {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  idealFor: string;
  financialStructure: string;
  collateralType: string;
  keyAdvantage: string;
  steps: string[];
}

export const PARTNERSHIP_MODELS: PartnershipModel[] = [
  {
    id: 'turnkey-ddp',
    code: 'MODEL 01 · TURNKEY DDP',
    title: 'پیمانکاری تامین و تحویل قطعی درب کارخانه (DDP ریالی / ارزی)',
    subtitle: 'برون‌سپاری ۱۰۰٪ ریسک خرید خارجی، تخصیص ارز، حمل و ترخیص گمرکی',
    idealFor: 'کارخانجات تولیدی و صنعتی که می‌خواهند بدون درگیری با بروکراسی سامانه جامع تجارت و گمرک، کالا را در انبار خود تحویل بگیرند.',
    financialStructure: 'انعقاد قرارداد رسمی داخلی؛ پیش‌پرداخت مرحله‌ای و تسویه نهایی همزمان با تحویل در باسکول کارخانه',
    collateralType: 'ضمانت‌نامه بانکی یا اعتبار اسنادی داخلی (LC ریالی)',
    keyAdvantage: 'تثبیت سقف هزینه‌های تمام‌شده و حذف کامل ریسک دموراژ (حق توقف کانتینر) و جرایم گمرکی برای خریدار',
    steps: [
      'ارائه مشخصات فنی یا نمونه کالا توسط کارخانه شما',
      'استعلام از ۳ تولیدکننده تراز اول جهانی و ارائه جدول مقایسه فنی-مالی',
      'انجام ثبت سفارش، تامین ارز، حمل و ترخیص کامل با کارت بازرگانی AEO مَلا',
      'تحویل محموله در انبار کارخانه شما همراه با فاکتور رسمی و برگ سبز گمرکی',
    ],
  },
  {
    id: 'barter-fx-netting',
    code: 'MODEL 02 · EXPORT-IMPORT NETTING',
    title: 'مهندسی تهاتر صادرات در برابر واردات و رفع تعهد ارزی',
    subtitle: 'تبدیل مستقیم عواید صادراتی به مواد اولیه و ماشین‌آلات بدون صف انتظار ارز',
    idealFor: 'صادرکنندگان محصولات پتروشیمی، معدنی، فولادی و غذایی یا واردکنندگانی که نیازمند تامین ارز سریع با نرخ رقابتی هستند.',
    financialStructure: 'تهاتر دوطرفه یا چندجانبه کوپن‌های صادراتی با پرونده‌های ثبت سفارش وارداتی در چارچوب قوانین بانک مرکزی',
    collateralType: 'قرارداد سه‌جانبه حقوقی و مسدودی اسناد حمل تا لحظه تایید حواله ارزی',
    keyAdvantage: 'کاهش ۲.۵ تا ۴ درصدی کارمزدهای صرافی و حذف زمان انتظار در صف تخصیص ارز نیمایی',
    steps: [
      'بررسی کد تعرفه و اولویت کالایی پرونده ثبت سفارش واردات',
      'تخصیص پروانه صادراتی منطبق از سبد صادرکنندگان طرف قرارداد مَلا',
      'پرداخت مستقیم بهای کالا به فروشنده خارجی از محل حساب‌های ارزی صادراتی در دبی یا شانگهای',
      'ثبت رفع تعهد ارزی رسمی در سامانه جامع تجارت و ترخیص محموله',
    ],
  },
  {
    id: 'supply-chain-finance',
    code: 'MODEL 03 · DEFERRED USANCE FINANCE',
    title: 'تامین مالی زنجیره تامین و خرید اعتباری (Refinance / Usance)',
    subtitle: 'واردات مواد اولیه امروز، تسویه بهای کالا ۹۰ تا ۱۸۰ روز بعد از محل فروش محصول',
    idealFor: 'واحدهای صنعتی بزرگ با گردش مالی مستمر که قصد دارند سرمایه در گردش خود را صرف توسعه تولید کنند.',
    financialStructure: 'پرداخت نقدی به کارخانه فروشنده خارجی توسط خطوط اعتباری دفاتر مَلا در دبی و استانبول و اعطای مهلت تسویه به خریدار داخلی',
    collateralType: 'ضمانت‌نامه تعهد پرداخت بانکی، LC دیداری/مدت‌دار داخلی یا وثایق ملکی/صنعتی معتبر',
    keyAdvantage: 'دریافت تخفیف خرید نقدی (Cash Discount) از فروشنده خارجی تا ۸٪ در کنار تنفس پرداخت تا ۶ ماه',
    steps: [
      'اعتبارسنجی مالی مجموعه متقاضی در کمیته سرمایه‌گذاری هلدینگ مَلا',
      'تایید پروفرما و پرداخت ۱۰۰٪ وجه به تولیدکننده خارجی توسط کارگزار مالی مَلا',
      'حمل، ترخیص و تحویل مواد اولیه به خط تولید کارخانه',
      'تسویه اصل و کارمزد تامین مالی در سررسید توافق‌شده (۳ یا ۶ ماهه)',
    ],
  },
  {
    id: 'offshore-buying-desk',
    code: 'MODEL 04 · DEDICATED OFFSHORE DESK',
    title: 'تاسیس میز خرید برون‌مرزی اختصاصی (دفتر نمایندگی شما در شانگهای و دبی)',
    subtitle: 'اختصاص تیم مهندسی خرید دوزبانه مقیم مبدا بدون هزینه‌های سنگین اجاره دفتر خارجی',
    idealFor: 'هلدینگ‌ها و صنایع مونتاژی که ماهانه بیش از ۵ کانتینر یا ۵۰۰ هزار دلار خرید مستمر از چین، امارات یا ترکیه دارند.',
    financialStructure: 'حق اشتراک مدیریت ماهانه ثابت + کارمزد شفاف و پلکانی بر اساس حجم خرید واقعی',
    collateralType: 'قرارداد نمایندگی انحصاری خرید و توافق‌نامه عدم افشای اطلاعات تجاری (NDA)',
    keyAdvantage: 'حذف کامل کمیسیون‌های پنهان بروکرها، ممیزی حضوری کارخانجات و دسترسی به قیمت‌های بومی بازار چین و امارات',
    steps: [
      'تعریف لیست تامین‌کنندگان فعلی و پارت‌نامبرهای مصرفی سالانه شرکت شما',
      'استقرار کارشناس فنی اختصاصی در دفتر شانگهای یا دبی مَلا به نام برند شما',
      'بازرسی حین تولید (DPI) و تجمیع خریدهای خرد از چندین کارخانه در یک کانتینر',
      'گزارش‌دهی هفتگی نوسانات قیمت مواد اولیه جهانی (LME / ICIS) برای خرید در کف قیمت',
    ],
  },
];
