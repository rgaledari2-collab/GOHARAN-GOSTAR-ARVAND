import React from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import {
  BUNDLED_STUDIO_ASSETS,
  type SiteLanguage,
} from '../config/siteConfig';
import type { TradeHouseRoute } from './TradeHouseHeader';
import { ResilientImage } from './ResilientImage';
import { tr } from '../utils/i18nCatalog';

interface HomeEditorialHighlightsProps {
  language: SiteLanguage;
  onNavigate: (route: TradeHouseRoute) => void;
}

interface EditorialSpecItem {
  label: string;
  value: string;
}

interface PearlVarietyItem {
  name: string;
  origin: string;
  sizeShape: string;
  lustre: string;
  idealUse: string;
}

interface EditorialStoryCard {
  id: string;
  indexLabel: string;
  kicker: string;
  title: string;
  image: string;
  imageAlt: string;
  imageAspectClass: string;
  imageBgClass: string;
  imageObjectClass: string;
  imageWidth: number;
  imageHeight: number;
  paragraphs: string[];
  specs?: EditorialSpecItem[];
  pearlVarieties?: PearlVarietyItem[];
  ctaLabel: string;
  targetRoute: TradeHouseRoute;
}

export const HomeEditorialHighlights: React.FC<HomeEditorialHighlightsProps> = ({
  language,
  onNavigate,
}) => {
  const isLtr = language === 'en' || language === 'fr';
  const t = (fa: string, en: string, fr: string) => tr(fa, en, fr, language);

  const stories: EditorialStoryCard[] = [
    {
      id: 'story-demantoid',
      indexLabel: t('۰۱', '01', '01'),
      kicker: t('گوهرهای کمیاب ایران', 'RARE IRANIAN GEMSTONES', 'GEMMES RARES D’IRAN'),
      title: t(
        'گارنت دمانتوئید ایران، گوهری کمیاب با درخششی خیره‌کننده',
        'Iranian Demantoid Garnet, a Rare Gem of Extraordinary Brilliance',
        'Grenat démantoïde d’Iran, une gemme rare à l’éclat saisissant'
      ),
      image: BUNDLED_STUDIO_ASSETS.realDemantoidRow,
      imageAlt: t(
        'هشت نگین گارنت دمانتوئید سبز و زیتونی تراش‌خورده ایران در کنار شکوفه‌های بنفش',
        'Eight graduated faceted Iranian demantoid garnets on mother-of-pearl with purple blossoms',
        'Huit grenats démantoïdes facettés d’Iran posés sur nacre avec fleurs mauves'
      ),
      imageAspectClass: 'aspect-[3/2]',
      imageBgClass: 'bg-[#DCE5E6]',
      imageObjectClass: 'object-cover object-center',
      imageWidth: 1487,
      imageHeight: 1058,
      paragraphs: [
        t(
          'دمانتوئید، گونه‌ای کمیاب و ارزشمند از گارنت آندرادیت به رنگ سبز زنده تا سبز متمایل به زرد است که به‌دلیل ضریب شکست نور بالا و پراکندگی استثنایی، درخشندگی و بازی رنگی خیره‌کننده‌ای دارد. اینکلوژن‌های الیافی Horsetail شاخص‌ترین نشانه طبیعی و متمایزکننده آن است.',
          'Demantoid is a rare and prized variety of andradite garnet ranging from vivid green to yellowish-green. Its high refractive index and remarkable dispersion produce unmistakable fire and brilliance, distinguished naturally by fibrous horsetail inclusions.',
          'Le démantoïde est une variété rare d’andradite allant du vert vif au vert jaunâtre. Son indice de réfraction élevé et sa dispersion exceptionnelle offrent un feu saisissant, naturellement signé par les inclusions en queue de cheval (horsetail).'
        ),
        t(
          'بلورهای شفاف با کیفیت گوهری، به‌ویژه از منطقه کرمان و در وزن‌های بالا، کمیاب و بسیار کلکسیونی‌اند. GPA Universe با تمرکز بر عرضه دمانتوئید طبیعی ایران، مجموعه‌ای از نگین‌های منتخب و بدون بهسازی را ارائه می‌دهد.',
          'Transparent gem-grade crystals—particularly from Kerman in larger carat weights—are scarce and highly collectible. GPA Universe curates natural, untreated Iranian demantoids for connoisseurs and fine jewelers.',
          'Les cristaux transparents de qualité joaillière, notamment de Kerman en grands poids, sont rares et prisés des collectionneurs. GPA Universe propose une sélection de démantoïdes naturels non traités d’Iran.'
        ),
      ],
      specs: [
        {
          label: t('ضریب شکست (RI)', 'Refractive Index (RI)', 'Indice de réfraction'),
          value: '1.88 – 1.94',
        },
        {
          label: t('پراکندگی نور', 'Dispersion', 'Dispersion'),
          value: '0.057',
        },
        {
          label: t('شاخصه طبیعی', 'Signature Inclusion', 'Inclusion signature'),
          value: t('اینکلوژن الیافی Horsetail', 'Horsetail inclusions', 'Inclusions Horsetail'),
        },
        {
          label: t('خاستگاه شاخص', 'Notable Origin', 'Origine notable'),
          value: t('منطقه کرمان، ایران', 'Kerman, Iran', 'Kerman, Iran'),
        },
      ],
      ctaLabel: t(
        'مشاهده کلکسیون دمانتوئید',
        'Explore Demantoid Selection',
        'Explorer la sélection démantoïde'
      ),
      targetRoute: { page: 'search', query: 'Demantoid' },
    },
    {
      id: 'story-afghanistan',
      indexLabel: t('۰۲', '02', '02'),
      kicker: t('خاستگاه‌های تاریخی هندوکش', 'HINDU KUSH ORIGINS', 'ORIGINES DE L’HINDOU KOUCH'),
      title: t(
        'افغانستان؛ بهشت گوهرسنگ‌های جهان',
        'Afghanistan: Paradise of the World’s Gemstones',
        'Afghanistan : paradis des gemmes du monde'
      ),
      image: BUNDLED_STUDIO_ASSETS.realAfghanistanParadise,
      imageAlt: t(
        'بلورهای زمرد پنجشیر، تورمالین، روبی، اسپینل و لاجورد افغانستان در برابر کوه‌های هندوکش',
        'Afghanistan — A Paradise of Gemstones featuring rough emerald, tourmaline, ruby, spinel, and lapis lazuli',
        'Afghanistan — Un paradis de gemmes avec émeraude, tourmaline, rubis, spinelle et lapis-lazuli'
      ),
      imageAspectClass: 'aspect-[3/2]',
      imageBgClass: 'bg-[#E3E0DB]',
      imageObjectClass: 'object-cover object-center',
      imageWidth: 1536,
      imageHeight: 1024,
      paragraphs: [
        t(
          'در دل رشته‌کوه‌های هندوکش، گنجینه‌ای کهن از گوهرسنگ‌ها نهفته است: از زمردهای دره پنجشیر (میکنی و خنج) و یاقوت سرخ و سافایر جگدلک تا اسپینل و لاجورد بدخشان، تورمالین ایندیکولایت و روبی‌لایت نورستان و کنر، آکوامارین، کونزایت و افغانایت.',
          'Within the Hindu Kush lies an ancient treasury of fine gems: Panjshir emeralds (Mikeni & Khanj), Jagdalak rubies and sapphires, Badakhshan spinels and lapis lazuli, Nuristan and Kunar indicolite and rubellite tourmalines, aquamarine, kunzite, and afghanite.',
          'Au cœur de l’Hindou Kouch repose un trésor millénaire : émeraudes du Panjshir (Mikeni & Khanj), rubis et saphirs de Jagdalak, spinelles et lapis-lazuli du Badakhchan, tourmalines indicolites et rubellites du Nouristan et de Kunar, aigue-marine, kunzite et afghanite.'
        ),
        t(
          'رسالت ما در GPA Universe معرفی حرفه‌ای و مستند این ظرفیت کم‌نظیر به بازار جهانی است؛ از ارزیابی گوهرشناسی و ارائه گزارش‌های معتبر بین‌المللی تا ثبت منشأ جغرافیایی و پاسداشت داستان اصیل هر گوهر.',
          'GPA Universe’s mission is to introduce this heritage professionally to the global market through expert gemological evaluation, independent laboratory reports, and transparent documentation of each stone’s geographic origin.',
          'La mission de GPA Universe est de présenter ce patrimoine avec exigence sur le marché international grâce à une expertise gemmologique rigoureuse, des rapports de laboratoires indépendants et la traçabilité d’origine.'
        ),
      ],
      specs: [
        {
          label: t('دره پنجشیر', 'Panjshir Valley', 'Vallée du Panjshir'),
          value: t('زمرد (میکنی و خنج)', 'Emerald (Mikeni & Khanj)', 'Émeraude (Mikeni & Khanj)'),
        },
        {
          label: t('جگدلک، کابل', 'Jagdalak, Kabul', 'Jagdalak, Kaboul'),
          value: t('روبی و سافایر', 'Ruby & Sapphire', 'Rubis & Saphir'),
        },
        {
          label: t('بدخشان', 'Badakhshan', 'Badakhchan'),
          value: t('اسپینل و لاجورد', 'Spinel & Lapis Lazuli', 'Spinelle & Lapis-lazuli'),
        },
        {
          label: t('نورستان و کنر', 'Nuristan & Kunar', 'Nouristan & Kunar'),
          value: t(
            'تورمالین، کونزایت و افغانایت',
            'Tourmaline, Kunzite & Afghanite',
            'Tourmaline, Kunzite & Afghanite'
          ),
        },
      ],
      ctaLabel: t(
        'مشاهده راف‌ها و بلورهای معدنی',
        'View Rough Crystals',
        'Voir les cristaux bruts'
      ),
      targetRoute: { page: 'category-landing', slug: 'rough-gemstones' },
    },
    {
      id: 'story-turquoise',
      indexLabel: t('۰۳', '03', '03'),
      kicker: t('میراث معدنی ایران کهن', 'ANCIENT PERSIAN HERITAGE', 'PATRIMOINE PERSAN'),
      title: t(
        'فیروزه‌ی نیشابور؛ میراثی ماندگار از ایران کهن',
        'Neyshabur Turquoise: An Enduring Legacy of Ancient Persia',
        'Turquoise de Neyshabur : un héritage impérissable d’Iran'
      ),
      image: BUNDLED_STUDIO_ASSETS.realTurquoiseShowcase,
      imageAlt: t(
        'سه نگین کابوشن فیروزه شجری اصیل نیشابور روی زمینه سرمه‌ای تیره',
        'Three Neyshabur turquoise cabochons presented on a deep midnight backdrop',
        'Trois cabochons de turquoise de Neyshabur sur fond bleu nuit profond'
      ),
      imageAspectClass: 'aspect-square',
      imageBgClass: 'bg-[#0B1117]',
      imageObjectClass: 'object-cover object-center',
      imageWidth: 1280,
      imageHeight: 1280,
      paragraphs: [
        t(
          'فیروزه نیشابور از نام‌آشناترین گوهرهای ایران، میراثی دیرینه از هنر طبیعت و تاریخ تمدن ایرانی است که قرن‌ها از دل کوه‌های خراسان استخراج شده است. طیف رنگی آن از آبی آسمانی و زنده تا سبزآبی امتداد می‌یابد و رگه‌ها و بافت طبیعی هر قطعه به آن هویتی مستقل می‌بخشد.',
          'Mined for centuries in the mountains of Khorasan, Neyshabur turquoise is Iran’s most iconic gemstone. Its palette spans vivid sky blue to blue-green, where natural matrix patterns lend every single cabochon an unmistakable identity.',
          'Extraite depuis des siècles des montagnes du Khorasan, la turquoise de Neyshabur est la gemme emblématique d’Iran. Sa palette va du bleu ciel intense au bleu-vert, chaque matrice naturelle offrant une identité singulière.'
        ),
        t(
          'کیفیت این گوهر بر اساس شدت و یکنواختی رنگ، بافت، میزان تخلخل و استحکام سنجیده می‌شود. در GPA Universe، فیروزه نیشابور به‌عنوان جلوه‌ای اصیل از گنجینه معدنی و فرهنگی ایران به بازارهای جهانی معرفی می‌گردد.',
          'Its value is judged by color saturation and uniformity, texture, porosity, and durability. At GPA Universe, we present Neyshabur turquoise as an authentic emblem of Iran’s mineral and cultural heritage.',
          'Sa qualité s’apprécie selon l’intensité et l’uniformité de la couleur, la texture, la porosité et la solidité. GPA Universe présente la turquoise de Neyshabur comme un joyau authentique du patrimoine iranien.'
        ),
      ],
      specs: [
        {
          label: t('طیف رنگی', 'Color Spectrum', 'Palette de couleurs'),
          value: t('آبی آسمانی تا سبزآبی', 'Sky blue to blue-green', 'Bleu ciel à bleu-vert'),
        },
        {
          label: t('معیارهای ارزیابی', 'Quality Criteria', 'Critères de qualité'),
          value: t(
            'شدت رنگ، بافت، تخلخل و استحکام',
            'Color, texture, porosity & strength',
            'Couleur, texture, porosité & solidité'
          ),
        },
        {
          label: t('هویت بصری', 'Visual Identity', 'Signature visuelle'),
          value: t(
            'رگه‌ها و شجر طبیعی منحصربه‌فرد',
            'Distinctive natural matrix patterns',
            'Matrice naturelle unique'
          ),
        },
        {
          label: t('خاستگاه', 'Origin', 'Origine'),
          value: t('کوه‌های نیشابور، ایران', 'Neyshabur, Iran', 'Neyshabur, Iran'),
        },
      ],
      ctaLabel: t(
        'مشاهده فیروزه نیشابور و کابوشن',
        'Explore Neyshabur Turquoise',
        'Découvrir la turquoise de Neyshabur'
      ),
      targetRoute: { page: 'category-landing', slug: 'cabochon-gemstones' },
    },
    {
      id: 'story-pearls',
      indexLabel: t('۰۴', '04', '04'),
      kicker: t('مرواریدهای نفیس و پرورشی', 'CULTURED PEARL VARIETIES', 'PERLES DE CULTURE'),
      title: t(
        'مرواریدهای پرورشی و گونه‌های جواهری',
        'Cultured Pearls & Fine Jewelry Varieties',
        'Perles de culture & variétés joaillières'
      ),
      image: BUNDLED_STUDIO_ASSETS.realPearlsQuartet,
      imageAlt: t(
        'چهار گونه مروارید پرورشی: آب شیرین، آکویا ژاپن، دریای جنوب و تاهیتی',
        'Four cultured pearl varieties side by side: Freshwater, Akoya Japan, South Sea, and Tahitian',
        'Quatre variétés de perles de culture : Eau douce, Akoya Japon, Mers du Sud et Tahiti'
      ),
      imageAspectClass: 'aspect-square',
      imageBgClass: 'bg-[#1B1B1D]',
      imageObjectClass: 'object-cover object-center',
      imageWidth: 1254,
      imageHeight: 1254,
      paragraphs: [
        t(
          'مرور چهار گونه شاخص مرواریدهای پرورشی در جواهرسازی کلاسیک و مدرن؛ هر یک با خاستگاه، جلاء و کاربرد متمایز.',
          'Four cornerstone varieties of cultured pearls in classic and contemporary fine jewelry, each distinguished by origin, lustre, and silhouette.',
          'Quatre grandes familles de perles de culture en joaillerie classique et contemporaine, distinguées par leur origine, leur lustre et leur usage.'
        ),
      ],
      pearlVarieties: [
        {
          name: t('آکویا (Akoya)', 'Akoya', 'Akoya'),
          origin: t('ژاپن و چین', 'Japan & China', 'Japon & Chine'),
          sizeShape: t('۳–۱۰ میلی‌متر · عمدتاً کروی', '3–10 mm · Mostly round', '3–10 mm · Surtout rondes'),
          lustre: t('جلاء بسیار درخشان آینه‌ای', 'High mirror-like lustre', 'Lustre miroir intense'),
          idealUse: t(
            'گوشواره‌های میخی و گردنبند کلاسیک',
            'Stud earrings & classic strands',
            'Puces d’oreilles & colliers classiques'
          ),
        },
        {
          name: t('آب شیرین (Freshwater)', 'Freshwater', 'Eau douce'),
          origin: t('رودخانه‌های چین', 'China (freshwater)', 'Chine (eau douce)'),
          sizeShape: t(
            '۲–۱۵ میلی‌متر · گرد، بیضی و باروک',
            '2–15 mm · Round, oval & baroque',
            '2–15 mm · Rondes, ovales & baroques'
          ),
          lustre: t('جلاء ملایم و لطیف', 'Soft, gentle lustre', 'Lustre doux et soyeux'),
          idealUse: t(
            'زیورآلات متنوع و مقرون‌به‌صرفه',
            'Versatile everyday jewelry',
            'Bijoux variés & accessibles'
          ),
        },
        {
          name: t('دریای جنوب (South Sea)', 'South Sea', 'Mers du Sud'),
          origin: t(
            'استرالیا، اندونزی و فیلیپین',
            'Australia, Indonesia & Philippines',
            'Australie, Indonésie & Philippines'
          ),
          sizeShape: t(
            '۱۰–۲۰ میلی‌متر · گرد، قطره‌ای و باروک',
            '10–20 mm · Round, drop & baroque',
            '10–20 mm · Rondes, gouttes & baroques'
          ),
          lustre: t('جلاء عمیق و درخشان', 'Deep, luminous lustre', 'Lustre profond et lumineux'),
          idealUse: t(
            'جواهرات چشمگیر و لوکس',
            'Statement luxury jewelry',
            'Haute joaillerie spectaculaire'
          ),
        },
        {
          name: t('تاهیتی (Tahitian)', 'Tahitian', 'Tahiti'),
          origin: t('پلی‌نزی فرانسه', 'French Polynesia', 'Polynésie française'),
          sizeShape: t(
            '۸–۱۶ میلی‌متر · طیف‌های رنگی تیره',
            '8–16 mm · Dark overtones',
            '8–16 mm · Nuances sombres'
          ),
          lustre: t(
            'بازتاب فلزی و چندرنگی',
            'Metallic & iridescent orient',
            'Reflets métalliques & iridescents'
          ),
          idealUse: t(
            'تضادهای رنگی در طراحی مدرن',
            'Contrast-driven modern design',
            'Créations modernes contrastées'
          ),
        },
      ],
      ctaLabel: t(
        'مشاهده کلکسیون مرواریدهای پرورشی',
        'Explore Cultured Pearls',
        'Explorer les perles de culture'
      ),
      targetRoute: { page: 'category-landing', slug: 'pearls-and-accessories' },
    },
  ];

  const renderStoryCard = (story: EditorialStoryCard) => (
    <article
      key={story.id}
      className="group bg-white rounded-2xl border border-[#E9E6E0]/90 overflow-hidden flex flex-col transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgba(14,23,36,0.18)]"
    >
      {/* تصویر اول با نسبت طبیعی هم‌تراز برای جلوگیری از برش متن یا نگین‌ها */}
      <button
        type="button"
        onClick={() => onNavigate(story.targetRoute)}
        className="block w-full p-2.5 sm:p-3 pb-0 text-start cursor-pointer"
        aria-label={story.title}
      >
        <div
          className={`${story.imageAspectClass} w-full rounded-xl overflow-hidden ${story.imageBgClass}`}
        >
          <ResilientImage
            src={story.image}
            alt={story.imageAlt}
            width={story.imageWidth}
            height={story.imageHeight}
            className={`w-full h-full ${story.imageObjectClass} transition-transform duration-700 ease-out group-hover:scale-[1.02]`}
          />
        </div>
      </button>

      {/* متن زیر تصویر */}
      <div className="p-5 sm:p-7 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-[#B08246] mb-2">
          <span className="tabular-nums">{story.indexLabel}</span>
          <span aria-hidden="true" className="text-[#D4C8B4]">
            ·
          </span>
          <span className={isLtr ? 'tracking-[0.14em] uppercase' : 'tracking-normal'}>
            {story.kicker}
          </span>
        </div>

        <h3
          className="font-heading-doran text-lg sm:text-xl font-extrabold text-[#0E1724] leading-[1.4] mb-3.5"
          style={{ textWrap: 'balance' }}
        >
          {story.title}
        </h3>

        <div className="space-y-2.5 text-[13px] sm:text-sm text-[#4A5565] leading-[1.85]">
          {story.paragraphs.map((paragraph, pIdx) => (
            <p key={pIdx}>{paragraph}</p>
          ))}
        </div>

        {/* مشخصات ساختاریافته با خط جداکننده بدون باکس اضافه */}
        {story.specs && (
          <dl className="mt-5 pt-4 border-t border-[#ECE7DD] grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
            {story.specs.map((spec) => (
              <div key={spec.label} className="space-y-0.5">
                <dt className="text-[#7C8594]">{spec.label}</dt>
                <dd className="text-[#0E1724] font-semibold tabular-nums">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* راهنمای ۴ گونه مروارید پرورشی بدون کپسول و باکس تودرتو */}
        {story.pearlVarieties && (
          <div className="mt-5 pt-4 border-t border-[#ECE7DD] grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            {story.pearlVarieties.map((pearl, idx) => (
              <div
                key={pearl.name}
                className="pb-3 sm:pb-0 border-b sm:border-b-0 border-[#F2EFE8] last:border-b-0 last:pb-0 space-y-1"
              >
                <h4 className="font-heading-doran text-[13px] font-bold text-[#0E1724]">
                  <span className="text-[#B08246] tabular-nums me-1.5">
                    {isLtr ? `${idx + 1}.` : `${['۱', '۲', '۳', '۴'][idx]}.`}
                  </span>
                  {pearl.name}
                </h4>
                <p className="text-[11px] sm:text-xs text-[#6E7787] leading-relaxed">
                  <span className="text-[#0E1724] font-medium">{pearl.origin}</span>
                  <span aria-hidden="true" className="mx-1.5 text-[#C9C1B4]">
                    ·
                  </span>
                  <span className="tabular-nums">{pearl.sizeShape}</span>
                </p>
                <p className="text-[11px] sm:text-xs text-[#5A6473] leading-relaxed">
                  {pearl.lustre}
                  <span aria-hidden="true" className="mx-1.5 text-[#C9C1B4]">
                    ·
                  </span>
                  {pearl.idealUse}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* اقدام انتهایی هم‌تراز در پایین کارت‌ها */}
        <div className="mt-auto pt-6">
          <div className="pt-4 flex items-center justify-between border-t border-[#F2EFE8]">
            <button
              type="button"
              onClick={() => onNavigate(story.targetRoute)}
              className="min-h-[40px] text-xs sm:text-sm font-bold text-[#0E1724] hover:text-[#B08246] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>{story.ctaLabel}</span>
              <ArrowLeft
                className={`w-4 h-4 text-[#B08246] transition-transform duration-200 ${
                  isLtr
                    ? 'rotate-180 group-hover:translate-x-0.5'
                    : 'group-hover:-translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  );

  const gemologicalPlates = [
    {
      id: 'plate-igi-pair',
      kicker: t('جفت کالیبره با گواهی رسمی', 'CERTIFIED MATCHED PAIR', 'UNE PAIRE IMPECCABLE'),
      title: t(
        'جفت بی‌نقص دمانتوئید با گزارش IGI',
        'Matched Demantoid Pair · IGI Certified',
        'Une paire impeccable de démantoïdes · IGI'
      ),
      image: BUNDLED_STUDIO_ASSETS.realDemantoidIgiPair,
      imageAlt: t(
        'جفت نگین دمانتوئید سبز تراش گرد با شماره‌های گزارش IGI 587394172 و 587394157',
        'Matched round faceted green demantoid pair with IGI Reports 587394172 (0.66 ct, 5.1 mm) and 587394157 (0.65 ct, 5.1 mm)',
        'Paire assortie de démantoïdes verts ronds avec rapports IGI 587394172 (0,66 ct - 5,1 mm) et 587394157 (0,65 ct - 5,1 mm)'
      ),
      bgClass: 'bg-[#F8F3E8]',
      width: 1407,
      height: 1118,
      description: t(
        'جفت هماهنگ از گارنت دمانتوئید طبیعی تراش گرد به قطر ۵.۱ میلی‌متر؛ همراه با دو گزارش مجزا از مؤسسه بین‌المللی گوهرشناسی IGI.',
        'A precisely matched round-cut pair of natural demantoid garnets (5.1 mm diameter), accompanied by two individual International Gemological Institute (IGI) reports.',
        'Une paire parfaitement assortie de grenats démantoïdes naturels taillés en rond (5,1 mm), accompagnée de deux rapports individuels de l’IGI.'
      ),
      igiSpecs: [
        { reportNo: '587394172', spec: '0.66 ct · 5.1 mm' },
        { reportNo: '587394157', spec: '0.65 ct · 5.1 mm' },
      ],
      ctaLabel: t('مشاهده پرونده تراش فست', 'View Faceted Collection', 'Voir la collection facettée'),
      targetRoute: {
        page: 'product-detail',
        slug: 'certified-faceted-gemstones-collection',
      } as TradeHouseRoute,
    },
    {
      id: 'plate-horsetail',
      kicker: t('نشانه طبیعی اصالت', 'SIGNATURE INCLUSION', 'INCLUSION SIGNATURE'),
      title: t(
        'اینکلوژن‌های دُم‌اسبی (Horsetail) در دمانتوئید ایران',
        '“Horsetail” Inclusions in Iranian Demantoid Garnet',
        'Inclusions « Horsetail » du démantoïde d’Iran'
      ),
      image: BUNDLED_STUDIO_ASSETS.realDemantoidHorsetailPlate,
      imageAlt: t(
        'نمای بزرگنمایی‌شده اینکلوژن‌های شعاعی دُم‌اسبی در گارنت دمانتوئید ایران',
        'Magnified radial horsetail inclusions unique to Iranian demantoid garnets',
        'Macro des inclusions radiales en queue de cheval propres au démantoïde d’Iran'
      ),
      bgClass: 'bg-[#FCF7DB]',
      width: 1920,
      height: 1920,
      description: t(
        'این اینکلوژن‌های الیافی منحصربه‌فرد مختص گارنت دمانتوئید هستند و گواهی زنده بر میلیون‌ها سال شکل‌گیری طبیعی و اصالت گوهر به شمار می‌روند.',
        'Unique to demantoid garnets, these radiant fibrous inclusions testify to the gemstone’s several-million-year natural geological formation.',
        'Propres aux grenats démantoïdes, ces inclusions fibreuses uniques témoignent de plusieurs millions d’années de formation naturelle.'
      ),
      ctaLabel: t('جست‌وجوی دمانتوئیدها', 'Browse Demantoids', 'Parcourir les démantoïdes'),
      targetRoute: { page: 'search', query: 'Demantoid' } as TradeHouseRoute,
    },
    {
      id: 'plate-demantoid-profile',
      kicker: t('شناسنامه گوهرشناسی', 'GEMOLOGICAL PROFILE', 'FICHE GEMMOLOGIQUE'),
      title: t(
        'گارنت دمانتوئید؛ درخشش و آتش نوری کمیاب',
        'Demantoid Garnet: Fire, Brilliance & Collectibility',
        'Grenat démantoïde : feu, brillance et rareté'
      ),
      image: BUNDLED_STUDIO_ASSETS.realDemantoidCardPlate,
      imageAlt: t(
        'کارت معرفی گارنت دمانتوئید همراه با نمای نگین سبز و اینکلوژن دُم‌اسبی',
        'Demantoid garnet showcase card detailing its rare green color, natural brilliance, and fire',
        'Fiche de présentation du grenat démantoïde soulignant sa couleur verte intense et son feu'
      ),
      bgClass: 'bg-[#FFFFFF]',
      width: 3072,
      height: 3072,
      description: t(
        'دمانتوئید یکی از کمیاب‌ترین و ارزشمندترین گوهرسنگ‌های سبز جهان است که رنگ سبز پرقدرت، درخشش طبیعی و آتش نوری چشمگیرش آن را در زمره محبوب‌ترین آثار کلکسیونی قرار می‌دهد.',
        'Among the world’s most exceptional green gemstones, demantoid pairs intense natural color with remarkable brilliance and fire—making it deeply prized by collectors.',
        'Parmi les gemmes vertes les plus exceptionnelles au monde, le démantoïde allie couleur intense, éclat naturel et feu remarquable, très recherché des collectionneurs.'
      ),
      ctaLabel: t('مشاهده گوهرهای فست', 'Explore Faceted Gems', 'Explorer les gemmes facettées'),
      targetRoute: {
        page: 'product-detail',
        slug: 'certified-faceted-gemstones-collection',
      } as TradeHouseRoute,
    },
    {
      id: 'plate-panjshir-emerald',
      kicker: t('زمرد طبیعی و اصیل', 'NATURAL & AUTHENTIC', 'NATURELLE & AUTHENTIQUE'),
      title: t(
        'زمرد دره پنجشیر؛ آتش سبز ماندگار',
        'Panjshir Emerald: Pure, Natural & Timeless',
        'Émeraude du Panjshir : pure, naturelle et intemporelle'
      ),
      image: BUNDLED_STUDIO_ASSETS.realPanjshirEmeraldPlate,
      imageAlt: t(
        'جفت زمرد طبیعی برش امرالد از معادن پنجشیر با رنگ سبز خالص',
        'Matched pair of emerald-cut natural Panjshir emeralds on a pale backdrop',
        'Paire d’émeraudes naturelles du Panjshir taille émeraude'
      ),
      bgClass: 'bg-[#ECF7FC]',
      width: 1920,
      height: 1920,
      description: t(
        'از دل کوه‌های سرسخت پنجشیر، شعله‌ای سبز، خالص، طبیعی و جاودانه؛ نمادی اصیل از میراث معدنی هندوکش.',
        'From the rugged mountains of Panjshir comes a green fire—pure, natural, and timeless—embodying the mineral heritage of the Hindu Kush.',
        'Des montagnes escarpées du Panjshir jaillit un feu vert pur, naturel et intemporel, emblème du patrimoine minéral de l’Hindou Kouch.'
      ),
      ctaLabel: t('مشاهده گوهرهای افغانستان و راف', 'View Rough & Panjshir Origins', 'Voir les origines & bruts'),
      targetRoute: { page: 'category-landing', slug: 'rough-gemstones' } as TradeHouseRoute,
    },
  ];

  return (
    <section
      data-catalog-section="editorial-highlights"
      aria-labelledby="home-editorial-heading"
      className="bg-[#FAF9F6] border-b border-[#E9E6E0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        {/* هدر بخش معرفی گوهرها و میراث */}
        <div className="max-w-3xl mb-8 sm:mb-12">
          <p
            className={`text-[11px] font-semibold text-[#B08246] mb-2 ${
              isLtr ? 'tracking-[0.18em] uppercase' : 'tracking-normal'
            }`}
          >
            {t(
              'گوهرهای شاخص و میراث معدنی',
              'Signature Gems & Mineral Heritage',
              'Gemmes Signatures & Patrimoine Minéral'
            )}
          </p>
          <h2
            id="home-editorial-heading"
            className="font-heading-doran text-xl sm:text-2xl lg:text-[30px] font-extrabold text-[#0E1724] leading-snug"
            style={{ textWrap: 'balance' }}
          >
            {t(
              'شناخت عمیق خاستگاه، اصالت و زیبایی ماندگار',
              'Origin, Authenticity & Enduring Beauty',
              'Origine, authenticité et beauté intemporelle'
            )}
          </h2>
        </div>

        {/* ردیف اول: دو تصویر عریض (۳:۲) — دمانتوئید ایران و افغانستان */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">
          {stories.slice(0, 2).map(renderStoryCard)}
        </div>

        {/* ردیف دوم: دو تصویر مربعی (۱:۱) — فیروزه نیشابور و ۴ گونه مروارید پرورشی */}
        <div className="mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">
          {stories.slice(2, 4).map(renderStoryCard)}
        </div>

        {/* بخش تکمیلی: برگه‌های گوهرشناسی، اینکلوژن دُم‌اسبی، زمرد پنجشیر و جفت گواهی‌دار IGI */}
        <div className="mt-14 sm:mt-20 pt-10 sm:pt-12 border-t border-[#E6E0D4]">
          <div className="max-w-3xl mb-7 sm:mb-10">
            <p
              className={`text-[11px] font-semibold text-[#B08246] mb-2 ${
                isLtr ? 'tracking-[0.18em] uppercase' : 'tracking-normal'
              }`}
            >
              {t(
                'مستندات گوهرشناسی و نمونه‌های شناسنامه‌دار',
                'Gemological Plates & Certified Pairs',
                'Planches gemmologiques & paires certifiées'
              )}
            </p>
            <h3
              className="font-heading-doran text-lg sm:text-xl lg:text-2xl font-extrabold text-[#0E1724] leading-snug"
              style={{ textWrap: 'balance' }}
            >
              {t(
                'جزئیات میکروسکوپی، اصالت طبیعی و جفت‌های همسان دارای گزارش آزمایشگاهی',
                'Microscopic Signatures, Natural Origin & Lab-Certified Pairs',
                'Signatures microscopiques, origine naturelle et paires certifiées'
              )}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-stretch">
            {gemologicalPlates.map((plate) => (
              <article
                key={plate.id}
                className="group bg-white rounded-2xl border border-[#E9E6E0]/90 overflow-hidden flex flex-col transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgba(14,23,36,0.18)]"
              >
                <button
                  type="button"
                  onClick={() => onNavigate(plate.targetRoute)}
                  aria-label={plate.title}
                  className="block w-full p-2.5 sm:p-3 pb-0 cursor-pointer text-start"
                >
                  <div
                    className={`aspect-square w-full rounded-xl overflow-hidden ${plate.bgClass} border border-[#EFEAE0]/70 flex items-center justify-center`}
                  >
                    <ResilientImage
                      src={plate.image}
                      alt={plate.imageAlt}
                      width={plate.width}
                      height={plate.height}
                      className="w-full h-full object-contain object-center transition-transform duration-700 ease-out group-hover:scale-[1.015]"
                    />
                  </div>
                </button>

                <div className="p-5 sm:p-6 flex-1 flex flex-col">
                  <p
                    className={`text-[11px] font-semibold text-[#B08246] mb-1.5 ${
                      isLtr ? 'tracking-[0.14em] uppercase' : 'tracking-normal'
                    }`}
                  >
                    {plate.kicker}
                  </p>
                  <h4
                    className="font-heading-doran text-base sm:text-lg font-extrabold text-[#0E1724] leading-[1.42] mb-2.5"
                    style={{ textWrap: 'balance' }}
                  >
                    {plate.title}
                  </h4>
                  <p className="text-[13px] sm:text-sm text-[#4A5565] leading-[1.8]">
                    {plate.description}
                  </p>

                  {plate.igiSpecs && (
                    <dl className="mt-4 pt-3.5 border-t border-[#ECE7DD] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {plate.igiSpecs.map((item) => (
                        <div key={item.reportNo} className="space-y-0.5">
                          <dt className="text-[#7C8594]">IGI Report</dt>
                          <dd className="text-[#0E1724] font-semibold font-mono-index tabular-nums dir-ltr text-start">
                            {item.reportNo}
                            <span className="text-[#8B93A1] font-normal mx-1.5">·</span>
                            <span>{item.spec}</span>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <div className="mt-auto pt-5">
                    <div className="pt-3.5 border-t border-[#F2EFE8] flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate(plate.targetRoute)}
                        className="min-h-[38px] text-xs sm:text-sm font-bold text-[#0E1724] hover:text-[#B08246] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>{plate.ctaLabel}</span>
                        <ArrowLeft
                          className={`w-4 h-4 text-[#B08246] transition-transform duration-200 ${
                            isLtr
                              ? 'rotate-180 group-hover:translate-x-0.5'
                              : 'group-hover:-translate-x-0.5'
                          }`}
                        />
                      </button>

                      {plate.igiSpecs && (
                        <a
                          href="https://www.igi.org/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[36px] text-xs font-semibold text-[#B08246] hover:text-[#0E1724] inline-flex items-center gap-1 transition-colors"
                        >
                          <span>{t('استعلام در IGI', 'Verify at IGI', 'Vérifier chez IGI')}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
