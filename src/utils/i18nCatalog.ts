import {
  CategoryItem,
  AttributeDefinition,
  BrandItem,
  SupplierItem,
  ProductItem,
  SupplyOfferItem,
  ProductDocumentItem,
  IndustryItem,
  ServiceItem,
  KnowledgeArticle,
  IranProvinceHub,
  InquiryLineItem,
  AvailabilityStatus,
} from '../data/tradeHouseData';
import { SiteLanguage } from '../config/siteConfig';

/**
 * تشخیص زنده زبان فعلی سایت
 */
export function getDocumentLang(): SiteLanguage {
  if (typeof document !== 'undefined') {
    const lang = document.documentElement.lang;
    if (lang === 'en' || lang === 'fr' || lang === 'fa') return lang;
  }
  return 'fa';
}

export function isDocumentEn(): boolean {
  return getDocumentLang() === 'en';
}

export function isDocumentLtr(): boolean {
  return getDocumentLang() !== 'fa';
}

export function tr(fa: string, en: string, fr: string, lang?: SiteLanguage): string {
  const active = lang ?? getDocumentLang();
  if (active === 'en') return en;
  if (active === 'fr') return fr;
  return fa;
}

export const EN_AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
  available: 'Verified Authenticity · Ready to Supply',
  on_request: 'Vault Inquiry Required',
  limited: 'Limited Collector Edition',
  discontinued: 'Temporarily Paused',
  unknown: 'Pending Verification',
};

export const FR_AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
  available: 'Authenticité vérifiée · Prêt à expédier',
  on_request: 'Sur demande au coffre',
  limited: 'Édition limitée de collection',
  discontinued: 'Momentanément suspendu',
  unknown: 'Vérification en cours',
};

const CATEGORY_EN_MAP: Record<
  string,
  {
    name: string;
    shortDescription: string;
    description: string;
    selectionCriteria: string[];
  }
> = {
  'cat-faceted-gemstones': {
    name: 'Faceted Gemstones',
    shortDescription:
      '31 curated natural faceted gemstone species including Demantoid Garnet, Diamond, Emerald, Ruby, Sapphire, Spinel, Tourmaline, Tanzanite, Tsavorite, Aquamarine, and Afghanite with GIA / IGI / GRS / HRD / AGSI reports.',
    description:
      'Precision-cut natural faceted gemstones in international proportions (Brilliant, Emerald, Oval, Cushion, etc.) accompanied by official gemological certification and tamper-evident vault sealing.',
    selectionCriteria: [
      'Select gemstone species and color tone (e.g., Kerman Demantoid green or Colombian Emerald)',
      'Choose International (GIA / IGI / GRS / HRD) or Iranian (AGSI) certification',
      'Specify carat weight and single collector stone vs. calibrated jewelry parcel',
    ],
  },
  'cat-cabochon-gemstones': {
    name: 'Cabochon Gemstones',
    shortDescription:
      '16 cabochon gemstone varieties featuring natural Nishapur Turquoise, Opal, Agate, Lapis Lazuli, Labradorite, Tiger Eye, and Moonstone.',
    description:
      'Mirror-polished symmetrical cabochon gemstones with natural untreated color and optical phenomena, hand-selected from Nishapur and premier origins.',
    selectionCriteria: [
      'Choose smooth Ajami or matrix Shajari Nishapur Turquoise and natural opaque gems',
      'Verify untreated natural coloration with zero resin stabilization',
      'Order single statement ring stones or matched pairs for earrings',
    ],
  },
  'cat-rough-gemstones': {
    name: 'Rough Gemstones & Mineral Specimens',
    shortDescription:
      'Natural uncut crystals (Demantoid Garnet, Emerald, Tourmaline, Garnet) and museum-grade mineral specimens with documented mine origin.',
    description:
      'Mine-direct facet-grade and cabochon-grade rough parcels sorted for lapidary studios, alongside matrix crystal specimens for collectors and museums.',
    selectionCriteria: [
      'Select Facet Grade, Cabochon Grade, or Museum Crystal Specimen',
      'Evaluate internal clarity and lot weight in carats or grams',
      'Confirm documented mine provenance (Kerman, Nishapur, or international mines)',
    ],
  },
  'cat-fine-jewelry': {
    name: 'Fine Jewelry',
    shortDescription:
      'Eight bespoke 18K gold and platinum collections: Rings, Engagement & Wedding Rings, Earrings, Necklaces & Pendants, Bracelets, Anklets, Brooches, and complete Jewelry Sets.',
    description:
      'Bespoke creations from the GPA UNIVERSE Fine Jewelry Atelier uniting master craftsmanship with certified natural gemstones in ceremonial presentation boxes.',
    selectionCriteria: [
      'Choose from eight core lines: Rings, Engagement & Wedding Rings, Earrings, Necklaces, Bracelets, Anklets, Brooches, or Suites',
      'Select 18K yellow/white/rose gold or platinum setting with your preferred gemstone',
      'Request bespoke sizing and custom private-commission designs',
    ],
  },
  'cat-pearls-accessories': {
    name: 'Cultured Pearls & Luxury Accessories',
    shortDescription:
      'Cultured Persian Gulf and South Sea pearls with mirror luster and 18K gold clasps, alongside handcrafted jewelry accessories.',
    description:
      'AAA+ graded cultured pearls in silvery white and champagne gold paired with formal accessories including cufflinks, brooches, and fine clasps.',
    selectionCriteria: [
      'Specify pearl diameter (7–14 mm), overtone, and necklace length',
      'Request official Cultured Pearl Identification Reports',
      'Select coordinated formal accessories for gifting or ceremonial wear',
    ],
  },
  'cat-gemological-services': {
    name: 'Gemological Services & Education',
    shortDescription:
      'Coordination of International (GIA / IGI / GRS / HRD) & domestic (AGSI) laboratory reports, origin testing, and specialized Gemology Education.',
    description:
      'Coordination of non-destructive spectroscopic identification, geographic origin determination, treatment detection, official lab reports, and professional gemology workshops.',
    selectionCriteria: [
      'Choose International Reports (GIA / IGI / GRS / HRD) or Iranian AGSI Reports',
      'Specify required tests (species ID, geographic origin, heat/clarity treatment)',
      'Schedule private or gallery-team Gemology Education sessions',
    ],
  },
  'cat-persian-collections': {
    name: 'Persian Heritage Collections',
    shortDescription:
      'Super Negin Persian Saffron, premium nuts & dried fruits, handwoven carpets & kilims, Persian miniature art, mineral specimens, and corporate gifts.',
    description:
      'GPA UNIVERSE curated heritage collections celebrating Iran’s finest artisanal and culinary treasures in bespoke presentation chests with official provenance.',
    selectionCriteria: [
      'Select collection line: Saffron, Nuts, Carpets & Kilims, Miniature Art, or Corporate Gifts',
      'Review ISO 3632 laboratory reports or master artisan provenance certificates',
      'Request custom brass plaques and diplomatic packaging for corporate gifting',
    ],
  },
};

const CATEGORY_FR_MAP: Record<
  string,
  {
    name: string;
    shortDescription: string;
    description: string;
    selectionCriteria: string[];
  }
> = {
  'cat-faceted-gemstones': {
    name: 'Pierres facettées',
    shortDescription:
      '31 espèces gemmologiques facettées naturelles dont le grenat démantoïde, le diamant, l’émeraude, le rubis, le saphir, la spinelle, la tourmaline, la tanzanite, la tsavorite, l’aigue-marine et l’afghanite avec rapports GIA / IGI / GRS / HRD / AGSI.',
    description:
      'Gemmes naturelles taillées avec précision aux proportions internationales (Brillant, Émeraude, Ovale, Coussin), accompagnées d’une certification gemmologique officielle et d’un scellement inviolable.',
    selectionCriteria: [
      'Choisir l’espèce et la nuance de couleur (ex. démantoïde vert de Kerman ou émeraude de Colombie)',
      'Opter pour une certification internationale (GIA / IGI / GRS) ou iranienne (Rapports GPA)',
      'Préciser le poids en carats et le choix entre pierre solitaire de collection ou lot calibré',
    ],
  },
  'cat-cabochon-gemstones': {
    name: 'Pierres cabochon',
    shortDescription:
      '16 variétés de cabochons naturels incluant la turquoise naturelle de Nichapour, l’opale, l’agate, le lapis-lazuli, la labradorite, l’œil-de-tigre et la pierre de lune.',
    description:
      'Cabochons symétriques au poli miroir dotés d’une couleur naturelle non traitée et de phénomènes optiques remarquables, sélectionnés à Nichapour et dans les meilleurs gisements.',
    selectionCriteria: [
      'Choisir entre turquoise Ajami unie ou Shajari veinée de Nichapour et gemmes opaques naturelles',
      'Vérifier l’absence totale de coloration artificielle ou de stabilisation à la résine',
      'Commander en pierre de bague solitaire ou en paires appariées pour boucles d’oreilles',
    ],
  },
  'cat-rough-gemstones': {
    name: 'Pierres brutes & Spécimens minéraux',
    shortDescription:
      'Cristaux bruts naturels non taillés (grenat démantoïde, émeraude, tourmaline, grenat) et spécimens de musée à provenance minière documentée.',
    description:
      'Lots de cristaux bruts qualité taille facettée ou cabochon issus directement des mines pour les ateliers lapidaires, ainsi que des cristaux sur matrice pour musées et collectionneurs.',
    selectionCriteria: [
      'Sélectionner la qualité Facet Grade, Cabochon Grade ou Spécimen de musée',
      'Évaluer la pureté interne et le poids du lot en carats ou en grammes',
      'Confirmer la provenance minière documentée (Kerman, Nichapour ou gisements internationaux)',
    ],
  },
  'cat-fine-jewelry': {
    name: 'Haute Joaillerie',
    shortDescription:
      'Huit lignes sur mesure en or 18 carats et platine : Bagues, Bagues de fiançailles & Alliances, Boucles d’oreilles, Colliers & Pendentifs, Bracelets, Chaînes de cheville, Broches et Parures complètes.',
    description:
      'Créations sur mesure de l’Atelier de Haute Joaillerie GPA UNIVERSE unissant le savoir-faire des maîtres orfèvres et des pierres naturelles certifiées dans des coffrets d’apparat.',
    selectionCriteria: [
      'Choisir parmi huit lignes signature : Bagues, Fiançailles & Alliances, Boucles d’oreilles, Colliers, Bracelets, Cheville, Broches ou Parures',
      'Sélectionner la monture en or jaune/blanc/rose 18 carats (750) ou platine',
      'Demander une mise à taille ou une création sur commande privée',
    ],
  },
  'cat-pearls-accessories': {
    name: 'Perles de culture & Accessoires de luxe',
    shortDescription:
      'Perles de culture du Golfe Persique et des mers du Sud à orient miroir avec fermoirs en or 18 carats, ainsi que des accessoires joailliers artisanaux.',
    description:
      'Perles de culture classées AAA+ aux nuances blanc argenté et champagne or, associées à des accessoires de prestige tels que boutons de manchette, broches et fermoirs précieux.',
    selectionCriteria: [
      'Préciser le diamètre des perles (7 à 14 mm), l’orient et la longueur du collier',
      'Demander les rapports officiels d’identification de perles',
      'Sélectionner des accessoires assortis pour cadeaux d’apparat ou cérémonies',
    ],
  },
  'cat-gemological-services': {
    name: 'Services gemmologiques & Formation',
    shortDescription:
      'Certification internationale (GIA / IGI / GRS), Rapports officiels du laboratoire GPA, détermination d’origine et formation gemmologique spécialisée.',
    description:
      'Identification spectroscopique non destructive, détermination de l’origine géographique, détection des traitements, rapports officiels et ateliers professionnels de gemmologie.',
    selectionCriteria: [
      'Choisir entre rapports internationaux (GIA / IGI / GRS) ou rapports iraniens GPA',
      'Spécifier les analyses souhaitées (espèce, origine géographique, détection thermique ou clarté)',
      'Planifier des séances de formation gemmologique privées ou pour équipes de galerie',
    ],
  },
  'cat-persian-collections': {
    name: 'Collections patrimoniales persanes',
    shortDescription:
      'Safran Super Negin de Perse, pistaches et fruits secs nobles, tapis et kilims noués main, art de la miniature persane, spécimens minéraux et cadeaux d’affaires.',
    description:
      'Collections patrimoniales sélectionnées par GPA UNIVERSE célébrant les trésors artisanaux et gastronomiques d’Iran dans des coffrets d’apparat avec certificat d’authenticité.',
    selectionCriteria: [
      'Choisir la ligne : Safran, Fruits secs, Tapis & Kilims, Miniature persane ou Cadeaux d’affaires',
      'Consulter les bulletins d’analyse ISO 3632 ou certificats d’origine des maîtres artisans',
      'Demander une plaque en laiton gravée et un coffret diplomatique personnalisé',
    ],
  },
};

const PRODUCT_EN_MAP: Record<
  string,
  {
    name: string;
    shortDescription: string;
    description: string;
    keyFeatures: string[];
    applications: string[];
    originInfo: string;
    packagingSummary: string;
    updatedAt: string;
    attributes: Record<string, string>;
  }
> = {
  'prod-gpa-faceted-gemstones': {
    name: 'Certified Faceted Gemstones (Demantoid Garnet, Diamond, Emerald, Ruby, Sapphire & 31-Species Portfolio)',
    shortDescription:
      'Curated collection of 31 precision-cut natural Faceted Gemstones including Demantoid Garnet, Diamond, Emerald, Ruby, Sapphire, Spinel, Tourmaline, Tanzanite, Tsavorite, Aquamarine & Afghanite with GIA, IGI, GRS, HRD & AGSI reports.',
    description:
      'GPA UNIVERSE supplies authentic, natural faceted gemstones in international standard cuts (Brilliant, Emerald, Oval, Cushion, etc.) accompanied by official International (GIA, IGI, GRS, HRD) and domestic (AGSI) Gemological Reports.',
    keyFeatures: [
      'Accompanied by International (GIA / IGI / GRS / HRD) & domestic (AGSI) Lab Reports',
      'Precision faceted cuts delivering superior brilliance, fire, and export symmetry',
      'Complete 31-species portfolio sourced from Iranian (Kerman, Nishapur) and world mines',
      'Tamper-evident sealed packaging with lab verification code for collectors & jewelers',
    ],
    applications: [
      'Haute Joaillerie bespoke rings, necklaces, and high-jewelry suites',
      'Investment-grade certified natural gemstone portfolios',
      'Calibrated stone parcels for international fine jewelry ateliers',
    ],
    originInfo: 'Iran (Kerman, Nishapur, Hamedan) & select mines in Colombia, Burma & Sri Lanka',
    packagingSummary: 'Tamper-evident vacuum seal with authenticity hologram & official lab certificate',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'GIA / GPA Certified Gem Grade',
      'attr-form': 'Faceted Gemstone',
      'attr-purity-spec': 'VVS / VS Clarity · Natural Untreated',
      'attr-dimensions': '0.5 to 25 Carats (Single Stones & Calibrated Parcels)',
      'attr-unit-weight': 'Carat / Certified Stone',
      'attr-inspection': 'Official GIA / IGI / GRS / GPA Report',
    },
  },
  'prod-gpa-cabochon-turquoise': {
    name: 'Premium Cabochon Gemstones (Nishapur Turquoise, Opal, Agate, Lapis & 16-Species Collection)',
    shortDescription:
      '16 natural Cabochon gemstone varieties featuring Persian Ajami & Shajari Nishapur Turquoise, Corundum, Fire Opal, Agate, Lapis Lazuli, Labradorite, Tiger Eye & Moonstone.',
    description:
      'Masterfully shaped domed cabochon gemstones exhibiting mirror polish, deep natural color saturation, and authentic optical phenomena for bespoke rings, jewelry houses, and collectors.',
    keyFeatures: [
      'Symmetrical cabochon dome with mirror polish preserving maximum natural color depth',
      'Includes authentic Ajami & Shajari Nishapur Turquoise, Opal, Lapis Lazuli & Labradorite',
      '100% natural untreated stones free of synthetic dyeing or polymer stabilization',
      'Matched pairs available for fine earrings and coordinated jewelry sets',
    ],
    applications: [
      'Heritage signet rings, bespoke pendants, and fine cocktail jewelry',
      'Artisanal high jewelry featuring opaque and translucent natural gemstones',
      'Direct supply to private collectors and international jewelry galleries',
    ],
    originInfo: 'Nishapur (Khorasan), Kerman & premier international gemstone origins',
    packagingSummary: 'Midnight navy velvet showcase box with authenticity seal & gemology card',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'Museum & Jewelry Cabochon Grade',
      'attr-form': 'Polished Cabochon',
      'attr-purity-spec': '100% Natural Untreated Color · Mirror Polish',
      'attr-dimensions': '4 to 40 Carats (Single & Matched Pairs)',
      'attr-unit-weight': 'Carat / Certified Stone',
      'attr-inspection': 'GPA Authenticity Report',
    },
  },
  'prod-gpa-fine-jewelry-collection': {
    name: 'Handcrafted Fine Jewelry Collection (Rings, Earrings, Necklaces, Bracelets, Anklets & Sets)',
    shortDescription:
      '18K gold and platinum fine jewelry set with certified natural gemstones across 6 signature lines: Rings, Earrings, Necklaces & Pendants, Bracelets, Anklets & Full Jewelry Sets.',
    description:
      'GPA UNIVERSE Fine Jewelry blends Persian goldsmith artistry with contemporary global haute joaillerie. Every piece is crafted in hallmarked 18K gold (750) or platinum and set with lab-certified gemstones.',
    keyFeatures: [
      'Complete 6-line architecture: Rings, Earrings, Necklaces & Pendants, Bracelets, Anklets & Sets',
      'Set with natural certified gemstones carrying traceable laboratory codes',
      'Bespoke private commissions and wholesale curation for international galleries',
      'Ceremonial wood & velvet presentation chest with brass plaque and certificate',
    ],
    applications: [
      'Luxury fine jewelry galleries and international boutiques',
      'Heirloom gifts, ceremonial occasions, and private collections',
      'Official insured export of handcrafted fine jewelry',
    ],
    originInfo: 'Designed & handcrafted at the GPA UNIVERSE Fine Jewelry Atelier',
    packagingSummary: 'Luxury navy velvet & leather jewelry chest with gold & gemstone certificate',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': '18K Gold / Platinum Fine Jewelry',
      'attr-form': 'Handcrafted Fine Jewelry',
      'attr-purity-spec': '750 (18K) Gold + Certified Natural Gemstones',
      'attr-dimensions': 'One-of-a-Kind & Boutique Editions',
      'attr-unit-weight': 'Piece / Jewelry Suite',
      'attr-inspection': 'Gold & Gemstone Authenticity Certificate',
    },
  },
  'prod-gpa-natural-pearls-accessories': {
    name: 'Cultured Persian Gulf & South Sea Pearls (Pearls & Luxury Accessories)',
    shortDescription:
      'Lustrous cultured Persian Gulf and South Sea pearl strands fitted with 18K gold clasps alongside bespoke jewelry accessories.',
    description:
      'Hand-matched AAA+ cultured pearls in silvery white and champagne gold overtones paired with luxury formal accessories including handcrafted cufflinks, brooches, and fine clasps.',
    keyFeatures: [
      'Cultured Persian Gulf & South Sea pearls exhibiting mirror-like orient and high luster',
      'Rigorously graded for surface cleanliness, color harmony, and spherical symmetry',
      'Handcrafted 18K gold clasps and formal collector accessories',
      'Supplied with official Pearl Identification Report',
    ],
    applications: [
      'Ceremonial pearl necklaces, heirloom strands, and matching earrings',
      'Formal executive accessories (cufflinks, brooches, and lapel pins)',
      'Private collections and diplomatic gifting',
    ],
    originInfo: 'Persian Gulf & premier South Sea cultured pearl sources',
    packagingSummary: 'Silk-lined pearl protection chest with official laboratory report',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'AAA+ Cultured Pearl & Luxury Accessories',
      'attr-form': 'Pearl Strand & Luxury Accessory',
      'attr-purity-spec': 'Mirror Luster · 18K Gold Clasp',
      'attr-dimensions': '7 to 14 mm Diameter · 40–45 cm Strands',
      'attr-unit-weight': 'Strand / Piece',
      'attr-inspection': 'Pearl Identification Report',
    },
  },
  'prod-gpa-gem-rough-specimens': {
    name: 'Natural Gem Rough & Collector Mineral Specimens (Rough Gemstones)',
    shortDescription:
      'Uncut natural crystal rough (Demantoid Garnet, Emerald, Tourmaline & Garnet) and museum-grade mineral specimens with verified mine provenance.',
    description:
      'Sourced directly from premier mines and sorted by cutting yield (Facet Grade & Cabochon Grade) for master lapidaries, museums, and mineral collectors worldwide.',
    keyFeatures: [
      'Sorted by yield into Facet Grade and Cabochon Grade rough parcels',
      'Covers all 5 core rough groups: Demantoid Garnet, Emerald, Tourmaline, Garnet & Other',
      'Aesthetic crystal-on-matrix specimens for museums and private mineral cabinets',
      'Mine-direct provenance documentation backed by GPA Gemological Lab',
    ],
    applications: [
      'Raw crystal supply for master lapidary and gemstone cutting studios',
      'Natural history museums, exhibitions, and private mineral collections',
      'Reference specimens for Gemology Education programs',
    ],
    originInfo: 'Iranian mines (Kerman, Nishapur, Hamedan, Khorasan) & select global mines',
    packagingSummary: 'Shock-absorbent specimen display boxes & weighed lapidary parcels',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'Facet & Collector Grade Rough',
      'attr-form': 'Natural Crystal Rough & Mineral Specimen',
      'attr-purity-spec': 'Hand-selected transparent & translucent crystal structures',
      'attr-dimensions': 'By Carat, Gram, or Single Museum Specimen',
      'attr-unit-weight': 'Carat / Gram / Specimen',
      'attr-inspection': 'GPA Authenticity Report',
    },
  },
  'prod-gpa-gemological-reports': {
    name: 'Gemological Services & Accredited Lab Reports (GIA, IGI, GRS, HRD & AGSI)',
    shortDescription:
      'Coordination of gem identification, geographic origin determination, treatment detection, and official International (GIA, IGI, GRS, HRD) & domestic (AGSI) reports plus Gemology Education.',
    description:
      'GPA UNIVERSE coordinates advanced non-destructive spectroscopic analysis with premier global laboratories (GIA, IGI, GRS, HRD) and domestic accredited laboratory reports (AGSI) with QR verification, alongside Gemology Education workshops.',
    keyFeatures: [
      'Official coordination for International Gemological Reports: GIA, IGI, GRS & HRD',
      'Certified Iranian Gemological Reports (AGSI) with digital QR verification',
      'Precise detection of heat treatments, clarity enhancements, and geographic mine origin',
      'Specialized Gemology Education workshops for jewelers and collectors',
    ],
    applications: [
      'Authenticity verification for gemstones and fine jewelry prior to acquisition or export',
      'Geographic origin certification for rare stones (Kerman Demantoid, Colombian Emerald)',
      'Professional training for galleries, buyers, and collectors',
    ],
    originInfo: 'Accredited international and domestic partner laboratories (GIA · IGI · GRS · HRD · AGSI)',
    packagingSummary: 'Hologram-sealed printed security report with online verification code',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'GIA / GPA Certified Gem Grade',
      'attr-form': 'Official Report & Laboratory Service',
      'attr-purity-spec': 'Species ID, Geographic Origin, Carat Weight & Treatment Status',
      'attr-dimensions': 'Printed Security Report + Online QR Verification',
      'attr-unit-weight': 'Report / Dossier',
      'attr-inspection': 'Official GIA / IGI / GRS / GPA Report',
    },
  },
  'prod-gpa-persian-saffron-nuts': {
    name: 'Persian Saffron & Gourmet Nuts Collection (ISO 3632 Super Negin)',
    shortDescription:
      'Export-grade Super Negin & Sargol Persian Saffron (ISO 3632 Grade I, Crocin > 270) paired with hand-selected Iranian pistachios and gourmet dried fruits.',
    description:
      'Curated from Khorasan and Rafsanjan, GPA UNIVERSE Persian Saffron & Nuts presents Iran’s finest culinary heritage in Khatam inlay and crystal gift chests with official ISO 3632 lab analysis.',
    keyFeatures: [
      'Qaenat Super Negin Saffron certified to ISO 3632 Grade I (Crocin > 270)',
      'Hand-selected Akbari pistachios and sun-dried fruits in Khatam & crystal packaging',
      'Available in diplomatic and executive gift configurations with brass GPA plaque',
      'Insured nationwide and international luxury boutique dispatch',
    ],
    applications: [
      'Executive corporate gifting, summits, and diplomatic delegations',
      'Official export to international gourmet boutiques',
      'Complementary heritage pieces within GPA UNIVERSE Collections',
    ],
    originInfo: 'Iran (Qaenat, Khorasan & Rafsanjan)',
    packagingSummary: 'Khatam marquetry, crystal jars, and leather-wood ceremonial chests',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'ISO 3632 Grade I & Heritage Masterpiece',
      'attr-form': 'Persian Heritage Collection & Luxury Gift',
      'attr-purity-spec': 'Crocin > 270 · 100% Pure Natural Harvest',
      'attr-dimensions': '1g to 100g Saffron Editions & Custom Gift Sets',
      'attr-unit-weight': 'Luxury Box / Ceremonial Set',
      'attr-inspection': 'ISO 3632 Lab Analysis & Provenance Certificate',
    },
  },
  'prod-gpa-persian-carpets-art-gifts': {
    name: 'Persian Kilims & Carpets, Miniature Art & Corporate Gifts Collection',
    shortDescription:
      'Handwoven silk & wool Persian carpets and nomadic kilims, master Persian miniature paintings, and bespoke executive Corporate Gifts.',
    description:
      'Bringing together three timeless Iranian artistic lineages—Handwoven Persian Kilims & Carpets, Persian Miniature Art, and bespoke Corporate Gifts—each accompanied by a certificate of artistic provenance.',
    keyFeatures: [
      'Handwoven silk and natural-dyed wool carpets & kilims from master weaving regions',
      'Signed Persian miniature and illumination paintings by renowned Isfahan masters',
      'Bespoke executive Corporate Gifts pairing gemstones, saffron, and fine crafts',
      'Official certificate of provenance and international exhibition packaging',
    ],
    applications: [
      'Executive corporate gifting, international summits, and diplomatic delegations',
      'Luxury interior architecture, private galleries, and collections',
      'Global export of authentic Iranian heritage arts',
    ],
    originInfo: 'Iran (Isfahan, Tabriz, Kashan, Shiraz & Kerman)',
    packagingSummary: 'Ceremonial leather & wood chest with brass plaque and GPA Certificate',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'ISO 3632 Grade I & Heritage Masterpiece',
      'attr-form': 'Persian Heritage Collection & Luxury Gift',
      'attr-purity-spec': '100% Handwoven / Handcrafted with Master Signature',
      'attr-dimensions': 'Gallery Dimensions & Custom Corporate Editions',
      'attr-unit-weight': 'Luxury Box / Ceremonial Set',
      'attr-inspection': 'ISO 3632 Lab Analysis & Provenance Certificate',
    },
  },
};

const PRODUCT_FR_MAP: Record<
  string,
  {
    name: string;
    shortDescription: string;
    description: string;
    keyFeatures: string[];
    applications: string[];
    originInfo: string;
    packagingSummary: string;
    updatedAt: string;
    attributes: Record<string, string>;
  }
> = {
  'prod-gpa-faceted-gemstones': {
    name: 'Pierres facettées certifiées (Grenat démantoïde, Diamant, Émeraude, Rubis, Saphir & 31 espèces)',
    shortDescription:
      'Collection de 31 variétés de pierres facettées naturelles taillées avec précision : grenat démantoïde, diamant, émeraude, rubis, saphir, spinelle, tourmaline, tanzanite, tsavorite, aigue-marine et afghanite avec rapports GIA, IGI, GRS, HRD et AGSI.',
    description:
      'GPA UNIVERSE propose des pierres précieuses naturelles facettées dans des tailles internationales (Brillant, Émeraude, Ovale, Coussin), accompagnées des certificats gemmologiques internationaux (GIA, IGI, GRS, HRD) et des rapports AGSI.',
    keyFeatures: [
      'Accompagnées des rapports internationaux (GIA / IGI / GRS / HRD) et nationaux (AGSI)',
      'Tailles de haute précision offrant brillance, dispersion et symétrie d’exportation',
      'Portefeuille complet de 31 espèces issues des mines d’Iran (Kerman, Nichapour) et du monde',
      'Scellage inviolable avec code de vérification numérique pour collectionneurs et joailliers',
    ],
    applications: [
      'Haute Joaillerie : bagues sur mesure, colliers et parures d’apparat',
      'Portefeuilles de pierres naturelles certifiées à valeur patrimoniale',
      'Lots calibrés pour maisons et ateliers internationaux de joaillerie',
    ],
    originInfo: 'Iran (Kerman, Nichapour, Hamedan) & gisements sélectionnés de Colombie, Birmanie et Sri Lanka',
    packagingSummary: 'Scellement sous vide inviolable avec hologramme et certificat officiel de laboratoire',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'Qualité Gemme Certifiée GIA / GPA',
      'attr-form': 'Pierre facettée',
      'attr-purity-spec': 'Pureté VVS / VS · Naturelle non traitée',
      'attr-dimensions': '0,5 à 25 carats (Pierres uniques & Lots calibrés)',
      'attr-unit-weight': 'Carat / Pierre certifiée',
      'attr-inspection': 'Rapport officiel GIA / IGI / GRS / GPA',
    },
  },
  'prod-gpa-cabochon-turquoise': {
    name: 'Pierres cabochon d’exception (Turquoise de Nichapour, Opale, Agate, Lapis & 16 espèces)',
    shortDescription:
      '16 variétés de pierres cabochon naturelles mettant à l’honneur la turquoise de Nichapour Ajami et Shajari, le corindon, l’opale de feu, l’agate, le lapis-lazuli, la labradorite et la pierre de lune.',
    description:
      'Cabochons bombés façonnés par des maîtres lapidaires, révélant un poli miroir, une saturation naturelle profonde et des effets optiques authentiques pour joailliers et collectionneurs.',
    keyFeatures: [
      'Dôme symétrique au poli miroir préservant toute la profondeur chromatique naturelle',
      'Inclut turquoise authentique Ajami & Shajari de Nichapour, opale, lapis-lazuli et labradorite',
      '100 % naturelles et non traitées, sans teinture ni stabilisation par résine polymère',
      'Disponibles en pièces solitaires ou paires appariées pour boucles d’oreilles',
    ],
    applications: [
      'Chevalières de caractère, pendentifs sur mesure et haute joaillerie contemporaine',
      'Créations joaillières mettant en valeur des gemmes opaques et translucides',
      'Approvisionnement direct pour collectionneurs privés et galeries internationales',
    ],
    originInfo: 'Nichapour (Khorasan), Kerman et gisements gemmologiques majeurs',
    packagingSummary: 'Écrin en velours bleu nuit avec sceau d’authenticité et fiche gemmologique',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'Cabochon Qualité Musée & Joaillerie',
      'attr-form': 'Cabochon poli miroir',
      'attr-purity-spec': '100 % Couleur naturelle non traitée · Poli miroir',
      'attr-dimensions': '4 à 40 carats (Solitaires & Paires appariées)',
      'attr-unit-weight': 'Carat / Pierre certifiée',
      'attr-inspection': 'Rapport d’authenticité GPA',
    },
  },
  'prod-gpa-fine-jewelry-collection': {
    name: 'Collection Haute Joaillerie Artisanale (Bagues, Boucles d’oreilles, Colliers, Bracelets & Parures)',
    shortDescription:
      'Joaillerie en or 18 carats et platine sertie de pierres naturelles certifiées à travers 6 lignes signature : Bagues, Boucles d’oreilles, Colliers & Pendentifs, Bracelets, Chaînes de cheville et Parures.',
    description:
      'La Haute Joaillerie GPA UNIVERSE associe l’orfèvrerie persane à l’esthétique contemporaine. Chaque pièce est réalisée en or 18 carats poinçonné (750) ou platine et sertie de gemmes certifiées.',
    keyFeatures: [
      'Architecture complète en 6 lignes : Bagues, Boucles d’oreilles, Colliers, Bracelets, Cheville et Parures',
      'Sertie de pierres naturelles certifiées munies de codes de traçabilité laboratoire',
      'Commandes privées sur mesure et curation pour galeries internationales',
      'Coffret d’apparat en bois et velours avec plaque en laiton et certificat officiel',
    ],
    applications: [
      'Maisons de haute joaillerie et boutiques de luxe internationales',
      'Cadeaux patrimoniaux, cérémonies et collections privées',
      'Exportation officielle assurée de haute joaillerie artisanale',
    ],
    originInfo: 'Conçue et réalisée à l’Atelier de Haute Joaillerie GPA UNIVERSE',
    packagingSummary: 'Coffret précieux en cuir et velours bleu nuit avec certificat or & gemmes',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'Haute Joaillerie Or 18K / Platine',
      'attr-form': 'Joaillerie artisanale',
      'attr-purity-spec': 'Or 750 (18 carats) + Gemmes naturelles certifiées',
      'attr-dimensions': 'Pièces uniques & Éditions boutique',
      'attr-unit-weight': 'Pièce / Parure de joaillerie',
      'attr-inspection': 'Certificat d’authenticité Or & Gemmes',
    },
  },
  'prod-gpa-natural-pearls-accessories': {
    name: 'Perles de Culture du Golfe Persique & des Mers du Sud (Perles & Accessoires)',
    shortDescription:
      'Rangs de perles de culture lumineuses du Golfe Persique et des mers du Sud avec fermoirs en or 18 carats et accessoires de prestige.',
    description:
      'Perles de culture classées AAA+ rigoureusement appariées dans des reflets blanc argenté et or champagne, accompagnées de boutons de manchette, broches et fermoirs précieux.',
    keyFeatures: [
      'Perles de culture du Golfe Persique et des mers du Sud à orient miroir intense',
      'Triées selon la pureté de nacre, l’harmonie chromatique et la symétrie',
      'Fermoirs en or 18 carats travaillés à la main et accessoires de prestige',
      'Livrées avec rapport officiel d’identification perlière',
    ],
    applications: [
      'Colliers de cérémonie, rangs patrimoniaux et boucles d’oreilles assorties',
      'Accessoires formels de prestige (boutons de manchette, broches)',
      'Collections privées et cadeaux diplomatiques',
    ],
    originInfo: 'Golfe Persique & principaux bassins perliers des mers du Sud',
    packagingSummary: 'Coffret protecteur doublé de soie avec rapport officiel de laboratoire',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'Perles de culture AAA+ & Accessoires de luxe',
      'attr-form': 'Rang de perles & Accessoire de luxe',
      'attr-purity-spec': 'Lustre miroir · Fermoir or 18 carats',
      'attr-dimensions': 'Diamètre 7 à 14 mm · Rangs 40–45 cm',
      'attr-unit-weight': 'Rang / Pièce',
      'attr-inspection': 'Rapport d’identification perlière',
    },
  },
  'prod-gpa-gem-rough-specimens': {
    name: 'Cristaux Bruts Naturels & Spécimens Minéraux de Collection (Pierres brutes)',
    shortDescription:
      'Cristaux naturels non taillés (grenat démantoïde, émeraude, tourmaline et grenat) et spécimens minéraux de musée à provenance minière vérifiée.',
    description:
      'Sélectionnés directement dans des mines de référence et classés selon le rendement de taille (Facet Grade & Cabochon Grade) pour lapidaires, musées et collectionneurs minéralogiques.',
    keyFeatures: [
      'Triés selon le rendement en lots Facet Grade et Cabochon Grade',
      'Couvre les 5 groupes bruts principaux : Démantoïde, Émeraude, Tourmaline, Grenat et Autres',
      'Spécimens esthétiques sur matrice destinés aux musées et cabinets de curiosités',
      'Traçabilité minière directe appuyée par le laboratoire GPA',
    ],
    applications: [
      'Approvisionnement en cristaux bruts pour ateliers lapidaires et tailleurs experts',
      'Muséums d’histoire naturelle, expositions et collections minérales privées',
      'Échantillons de référence pour programmes de formation gemmologique',
    ],
    originInfo: 'Mines d’Iran (Kerman, Nichapour, Hamedan, Khorasan) & gisements choisis',
    packagingSummary: 'Coffrets antichocs d’exposition minérale et lots lapidaires pesés',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'Bruts Qualité Taille & Collection',
      'attr-form': 'Cristal brut naturel & Spécimen minéral',
      'attr-purity-spec': 'Structures cristallines transparentes et translucides triées à la main',
      'attr-dimensions': 'Au carat, au gramme ou spécimen de musée unique',
      'attr-unit-weight': 'Carat / Gramme / Spécimen',
      'attr-inspection': 'Rapport d’authenticité GPA',
    },
  },
  'prod-gpa-gemological-reports': {
    name: 'Services Gemmologiques & Rapports Internationaux (GIA, IGI, GRS & Rapports GPA)',
    shortDescription:
      'Identification gemmologique, détermination d’origine géographique, détection des traitements, rapports internationaux (GIA, IGI, GRS) et iraniens (Rapports GPA) avec formation spécialisée.',
    description:
      'Les Services Gemmologiques GPA UNIVERSE assurent des analyses spectroscopiques non destructives, la coordination avec les plus grands laboratoires mondiaux (GIA, IGI, GRS), l’émission des Rapports GPA avec vérification QR et des ateliers de formation.',
    keyFeatures: [
      'Coordination officielle des rapports internationaux GIA, IGI et GRS',
      'Émission de rapports gemmologiques GPA avec vérification numérique par QR code',
      'Détection précise des traitements thermiques, résines et origine géographique',
      'Ateliers de formation gemmologique pour joailliers et collectionneurs',
    ],
    applications: [
      'Vérification d’authenticité de gemmes et bijoux avant acquisition ou exportation',
      'Certification d’origine pour pièces rares (démantoïde de Kerman, émeraude de Colombie)',
      'Formation professionnelle des équipes de galeries et acheteurs',
    ],
    originInfo: 'Laboratoire Gemmologique GPA & laboratoires internationaux accrédités',
    packagingSummary: 'Rapport sécurisé plastifié avec hologramme et code de vérification en ligne',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'Qualité Gemme Certifiée GIA / GPA',
      'attr-form': 'Rapport officiel & Prestation laboratoire',
      'attr-purity-spec': 'Identification d’espèce, origine, poids en carats et traitements',
      'attr-dimensions': 'Rapport sécurisé imprimé + Vérification QR en ligne',
      'attr-unit-weight': 'Rapport / Dossier',
      'attr-inspection': 'Rapport officiel GIA / IGI / GRS / GPA',
    },
  },
  'prod-gpa-persian-saffron-nuts': {
    name: 'Collection Safran de Perse & Fruits Secs Nobles (Super Negin ISO 3632)',
    shortDescription:
      'Safran de Perse Super Negin et Sargol d’exportation (ISO 3632 Grade I, Crocin > 270) accompagné de pistaches d’Iran triées à la main et de fruits secs gastronomiques.',
    description:
      'Sélectionnée au Khorasan et à Rafsanjan, cette collection GPA UNIVERSE met à l’honneur la haute gastronomie persane dans des écrins de marqueterie Khatam et cristal avec analyse ISO 3632.',
    keyFeatures: [
      'Safran Super Negin de Qaenat certifié ISO 3632 Grade I (Crocin > 270)',
      'Pistaches Akbari sélectionnées et fruits séchés en coffrets Khatam et cristal',
      'Configurations cadeaux diplomatiques et d’affaires avec plaque en laiton GPA',
      'Expédition assurée vers les épiceries fines et boutiques de luxe internationales',
    ],
    applications: [
      'Cadeaux d’affaires prestigieux, sommets et délégations diplomatiques',
      'Exportation officielle vers les maisons gastronomiques internationales',
      'Pièces complémentaires des Collections Patrimoniales GPA UNIVERSE',
    ],
    originInfo: 'Iran (Qaenat, Khorasan & Rafsanjan)',
    packagingSummary: 'Marqueterie Khatam, flacons en cristal et coffrets cuir-bois d’apparat',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'ISO 3632 Grade I & Chef-d’œuvre patrimonial',
      'attr-form': 'Collection patrimoniale & Coffret de luxe',
      'attr-purity-spec': 'Crocin > 270 · Récolte naturelle 100 % pure',
      'attr-dimensions': 'Éditions Safran 1 g à 100 g & Coffrets sur mesure',
      'attr-unit-weight': 'Coffret de luxe / Ensemble d’apparat',
      'attr-inspection': 'Analyse ISO 3632 & Certificat de provenance',
    },
  },
  'prod-gpa-persian-carpets-art-gifts': {
    name: 'Collection Tapis & Kilims Persans, Miniature Persane & Cadeaux d’Affaires',
    shortDescription:
      'Tapis de soie et laine noués main, kilims traditionnels, peintures miniatures signées de maîtres d’Ispahan et cadeaux d’affaires exécutifs sur mesure.',
    description:
      'Réunissant trois lignées d’art persan — tapis et kilims noués main, miniature persane et cadeaux d’affaires de prestige — chaque œuvre est accompagnée d’un certificat de provenance artistique.',
    keyFeatures: [
      'Tapis de soie et kilims teints naturellement issus des grandes régions tisserandes',
      'Miniatures et enluminures persanes signées par des maîtres reconnus d’Ispahan',
      'Coffrets sur mesure associant gemmes, safran et artisanat d’art',
      'Certificat officiel d’origine artistique et emballage d’exposition international',
    ],
    applications: [
      'Cadeaux d’affaires de haut rang, sommets internationaux et délégations',
      'Architecture intérieure de luxe, galeries privées et collections d’art',
      'Exportation mondiale du patrimoine artistique persan authentique',
    ],
    originInfo: 'Iran (Ispahan, Tabriz, Kashan, Chiraz & Kerman)',
    packagingSummary: 'Coffret d’apparat en cuir et bois avec plaque gravée et certificat GPA',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'ISO 3632 Grade I & Chef-d’œuvre patrimonial',
      'attr-form': 'Collection patrimoniale & Coffret de luxe',
      'attr-purity-spec': '100 % Noué main / Façonné à la main avec signature du maître',
      'attr-dimensions': 'Formats galerie & Éditions d’affaires sur mesure',
      'attr-unit-weight': 'Coffret de luxe / Ensemble d’apparat',
      'attr-inspection': 'Analyse ISO 3632 & Certificat de provenance',
    },
  },
};

export function localizeCatalogBundle(
  lang: SiteLanguage,
  bundle: {
    categories: CategoryItem[];
    attributes: AttributeDefinition[];
    brands: BrandItem[];
    suppliers: SupplierItem[];
    products: ProductItem[];
    supplyOffers: SupplyOfferItem[];
    documents: ProductDocumentItem[];
    industries: IndustryItem[];
    services: ServiceItem[];
    articles: KnowledgeArticle[];
    hubs: IranProvinceHub[];
    inquiryItems: InquiryLineItem[];
  }
) {
  if (lang === 'fa') return bundle;

  const isFr = lang === 'fr';
  const catMap = isFr ? CATEGORY_FR_MAP : CATEGORY_EN_MAP;
  const prodMap = isFr ? PRODUCT_FR_MAP : PRODUCT_EN_MAP;

  const categories: CategoryItem[] = bundle.categories.map((cat) => {
    const localized = catMap[cat.id];
    if (!localized) return cat;
    return {
      ...cat,
      name: localized.name,
      shortDescription: localized.shortDescription,
      description: localized.description,
      selectionCriteria: localized.selectionCriteria,
    };
  });

  const attributes: AttributeDefinition[] = bundle.attributes.map((attr) => {
    const map: Record<string, { name: string; unit: string; filterOptions?: string[] }> = isFr
      ? {
          'attr-grade': {
            name: 'Grade de qualité & Standard',
            unit: 'Standard',
            filterOptions: [
              'Qualité Gemme Certifiée GIA / GPA',
              'Cabochon Qualité Musée & Joaillerie',
              'Haute Joaillerie Or 18K / Platine',
              'Perles de culture AAA+ & Accessoires de luxe',
              'Bruts Qualité Taille & Collection',
              'ISO 3632 Grade I & Chef-d’œuvre patrimonial',
            ],
          },
          'attr-form': {
            name: 'Taille & Présentation',
            unit: 'Forme',
            filterOptions: [
              'Pierre facettée',
              'Cabochon poli miroir',
              'Cristal brut naturel & Spécimen minéral',
              'Joaillerie artisanale',
              'Rang de perles & Accessoire de luxe',
              'Rapport officiel & Prestation laboratoire',
              'Collection patrimoniale & Coffret de luxe',
            ],
          },
          'attr-purity-spec': {
            name: 'Pureté, Couleur & Authenticité',
            unit: 'Spéc. gemmologique',
          },
          'attr-dimensions': {
            name: 'Poids en carats / Dimensions',
            unit: 'ct / mm',
          },
          'attr-unit-weight': {
            name: 'Unité & Écrin',
            unit: 'Unité',
            filterOptions: [
              'Carat / Pierre certifiée',
              'Pièce / Parure de joaillerie',
              'Rang / Pièce',
              'Carat / Gramme / Spécimen',
              'Rapport / Dossier',
              'Coffret de luxe / Ensemble d’apparat',
            ],
          },
          'attr-inspection': {
            name: 'Rapport gemmologique & Certificat',
            unit: 'Certificat',
            filterOptions: [
              'Rapport officiel GIA / IGI / GRS / GPA',
              'Rapport d’authenticité GPA',
              'Certificat d’authenticité Or & Gemmes',
              'Rapport d’identification perlière',
              'Analyse ISO 3632 & Certificat de provenance',
            ],
          },
        }
      : {
          'attr-grade': {
            name: 'Quality Grade & Standard',
            unit: 'Standard',
            filterOptions: [
              'GIA / GPA Certified Gem Grade',
              'Museum & Jewelry Cabochon Grade',
              '18K Gold / Platinum Fine Jewelry',
              'AAA+ Cultured Pearl & Luxury Accessories',
              'Facet & Collector Grade Rough',
              'ISO 3632 Grade I & Heritage Masterpiece',
            ],
          },
          'attr-form': {
            name: 'Cut & Presentation Form',
            unit: 'Form',
            filterOptions: [
              'Faceted Gemstone',
              'Polished Cabochon',
              'Natural Crystal Rough & Mineral Specimen',
              'Handcrafted Fine Jewelry',
              'Pearl Strand & Luxury Accessory',
              'Official Report & Laboratory Service',
              'Persian Heritage Collection & Luxury Gift',
            ],
          },
          'attr-purity-spec': {
            name: 'Clarity, Color & Authenticity',
            unit: 'Gemological Spec',
          },
          'attr-dimensions': {
            name: 'Carat Weight / Dimensions',
            unit: 'ct / mm',
          },
          'attr-unit-weight': {
            name: 'Supply Unit & Packaging',
            unit: 'Unit',
            filterOptions: [
              'Carat / Certified Stone',
              'Piece / Jewelry Suite',
              'Strand / Piece',
              'Carat / Gram / Specimen',
              'Report / Dossier',
              'Luxury Box / Ceremonial Set',
            ],
          },
          'attr-inspection': {
            name: 'Gemological Report & Certificate',
            unit: 'Certificate',
            filterOptions: [
              'Official GIA / IGI / GRS / GPA Report',
              'GPA Authenticity Report',
              'Gold & Gemstone Authenticity Certificate',
              'Pearl Identification Report',
              'ISO 3632 Lab Analysis & Provenance Certificate',
            ],
          },
        };
    const m = map[attr.id];
    return m ? { ...attr, ...m } : attr;
  });

  const brands: BrandItem[] = bundle.brands.map((b) => {
    const relationshipMap: Record<BrandItem['ownershipType'], string> = isFr
      ? {
          own: 'Maison propriétaire GPA',
          third_party: 'Partenaire certifié',
        }
      : {
          own: 'Official GPA Brand',
          third_party: 'Verified Partner Brand',
        };
    const map: Record<
      string,
      {
        name: string;
        originCountry: string;
        description: string;
        verificationStatus: string;
        relationshipLabel: BrandItem['relationshipLabel'];
      }
    > = isFr
      ? {
          'brand-gpa-universe': {
            name: 'GPA UNIVERSE',
            originCountry: 'Iran · Réseau international',
            relationshipLabel: relationshipMap[b.ownershipType] as BrandItem['relationshipLabel'],
            verificationStatus: 'Maison vérifiée GPA',
            description:
              'Maison signature de gemmologie et de haute joaillerie proposant pierres facettées et cabochons certifiés, cristaux bruts, perles de culture et collections patrimoniales persanes.',
          },
          'brand-gpa-lab': {
            name: 'Laboratoire Gemmologique GPA (Rapports GPA)',
            originCountry: 'Iran (Téhéran)',
            relationshipLabel: relationshipMap[b.ownershipType] as BrandItem['relationshipLabel'],
            verificationStatus: 'Laboratoire accrédité',
            description:
              'Laboratoire dédié à l’analyse et à la certification gemmologique émettant les Rapports officiels GPA par spectroscopie avec vérification numérique QR.',
          },
          'brand-gia-grs-selection': {
            name: 'Sélection Certifiée GIA / IGI / GRS',
            originCountry: 'Suisse · États-Unis · Belgique',
            relationshipLabel: relationshipMap[b.ownershipType] as BrandItem['relationshipLabel'],
            verificationStatus: 'Certification internationale',
            description:
              'Pierres de collection et d’investissement accompagnées des certificats officiels GIA, IGI et GRS Swissgemlab.',
          },
          'brand-persian-heritage': {
            name: 'Atelier du Patrimoine Persan',
            originCountry: 'Iran (Ispahan · Tabriz · Khorasan)',
            relationshipLabel: relationshipMap[b.ownershipType] as BrandItem['relationshipLabel'],
            verificationStatus: 'Maîtres artisans certifiés',
            description:
              'Maison dédiée aux tapis de soie noués main, miniatures persanes signées, safran Super Negin ISO 3632 et cadeaux d’apparat.',
          },
        }
      : {
          'brand-gpa-universe': {
            name: 'GPA UNIVERSE',
            originCountry: 'Iran · International Network',
            relationshipLabel: relationshipMap[b.ownershipType] as BrandItem['relationshipLabel'],
            verificationStatus: 'Official GPA House',
            description:
              'Signature gemstone and fine jewelry house curating certified faceted & cabochon gemstones, natural rough crystals, cultured pearls, and authentic Persian heritage collections.',
          },
          'brand-gpa-lab': {
            name: 'Accredited Lab Reports (GIA / IGI / GRS / HRD / AGSI)',
            originCountry: 'Switzerland · USA · Belgium · Iran',
            relationshipLabel: relationshipMap[b.ownershipType] as BrandItem['relationshipLabel'],
            verificationStatus: 'Accredited Partner Labs',
            description:
              'Independent gemological testing and certification reports from GIA, IGI, GRS, HRD, and AGSI with spectroscopic verification and digital QR lookup.',
          },
          'brand-gia-grs-selection': {
            name: 'GIA / IGI / GRS Certified Selection',
            originCountry: 'Switzerland · USA · Belgium',
            relationshipLabel: relationshipMap[b.ownershipType] as BrandItem['relationshipLabel'],
            verificationStatus: 'International Lab Verified',
            description:
              'Investment-grade and collector gemstones accompanied by official certificates from GIA, IGI, and GRS Swissgemlab.',
          },
          'brand-persian-heritage': {
            name: 'Persian Heritage Atelier',
            originCountry: 'Iran (Isfahan · Tabriz · Khorasan)',
            relationshipLabel: relationshipMap[b.ownershipType] as BrandItem['relationshipLabel'],
            verificationStatus: 'Verified Master Guild',
            description:
              'Curated house of handwoven silk carpets, Persian miniature art, ISO 3632 Super Negin saffron, and ceremonial corporate gifts.',
          },
        };
    const m = map[b.id];
    return m ? { ...b, ...m } : b;
  });

  const suppliers: SupplierItem[] = bundle.suppliers.map((s) => {
    const supplierTypeLabel = isFr
      ? s.supplierType === 'internal'
        ? 'Coffre & Division directe GPA'
        : 'Partenaire minier / atelier certifié'
      : s.supplierType === 'internal'
        ? 'Direct GPA Vault Unit'
        : 'Verified Partner Network';

    const verificationStatus = isFr
      ? 'Agrément et contrôle qualité vérifiés'
      : 'Verified Authenticity & Quality Control';

    const map: Record<
      string,
      {
        name: string;
        specialty: string;
        description: string;
        serviceRegions: string[];
        capabilities: string[];
        certificationRecords: string[];
        publicContact: string;
      }
    > = isFr
      ? {
          'sup-gpa-vault': {
            name: 'Coffre Central GPA & Laboratoire Gemmologique',
            specialty: 'Approvisionnement direct du coffre en gemmes certifiées, joaillerie, perles & rapports GPA',
            description:
              'Division interne de coffre et laboratoire gemmologique de GPA UNIVERSE à Téhéran assurant l’expertise, le scellement inviolable et l’expédition internationale assurée.',
            serviceRegions: ['Téhéran & National', 'Genève & Paris', 'Dubaï', 'Hong Kong & Bangkok'],
            capabilities: [
              'Coordination officielle GIA / IGI / GRS / HRD et rapports AGSI',
              'Lots calibrés et paires appariées pour maisons de haute joaillerie',
              'Expédition aérienne sécurisée et assurée vers galeries et collectionneurs',
            ],
            certificationRecords: ['Rapports de laboratoires accrédités', 'Certification joaillière internationale'],
            publicContact: 'Bureau gemmologique GPA UNIVERSE (coordonnées à communiquer)',
          },
          'sup-mine-sourcing': {
            name: 'Réseau Minier Direct Kerman & Nichapour',
            specialty: 'Sourçage direct à la mine en grenat démantoïde de Kerman, turquoise de Nichapour & bruts',
            description:
              'Partenaires miniers audités à Kerman et au Khorasan fournissant turquoise non traitée, bruts de taille et spécimens de musée directement au coffre GPA.',
            serviceRegions: ['Mines de Kerman', 'Mines de Nichapour', 'Coffre central de Téhéran'],
            capabilities: [
              'Tri primaire par rendement en lots Facet Grade et Cabochon Grade',
              'Traçabilité documentée de la mine au coffre pour chaque lot',
              'Approvisionnement continu en cristaux bruts pour lapidaires et musées',
            ],
            certificationRecords: ['Traçabilité minière vérifiée GPA', 'Contrôle d’origine naturelle non traitée'],
            publicContact: 'Présentation privée de lots bruts via le bureau gemmologique GPA',
          },
          'sup-jewelry-atelier': {
            name: 'Atelier de Haute Joaillerie & Patrimoine Persan',
            specialty: 'Joaillerie sur mesure en or 18K, miniature persane, tapis noués main & cadeaux d’affaires',
            description:
              'Maîtres orfèvres, miniaturistes et tisserands à Téhéran, Ispahan et Tabriz créant pièces uniques et coffrets d’apparat sous supervision GPA.',
            serviceRegions: ['Téhéran', 'Ispahan', 'Tabriz', 'Galeries internationales'],
            capabilities: [
              'Modélisation 3D et fabrication artisanale de bagues, colliers et parures',
              'Sertissage de précision des gemmes rares et perles sur or 18K & platine',
              'Coffrets exécutifs et diplomatiques personnalisés avec plaques gravées',
            ],
            certificationRecords: ['Poinçon officiel Or 750 (18 carats)', 'Sceau d’origine des maîtres artisans'],
            publicContact: 'Consultation création sur mesure via l’Atelier GPA',
          },
        }
      : {
          'sup-gpa-vault': {
            name: 'GPA UNIVERSE Central Vault',
            specialty: 'Direct vault supply of certified gemstones, bespoke jewelry, cultured pearls & accredited lab reports',
            description:
              'Internal vault division of GPA UNIVERSE overseeing authenticity verification, accredited report matching, tamper-evident sealing, and insured international dispatch.',
            serviceRegions: ['Nationwide Iran', 'Geneva & Paris', 'Dubai', 'Hong Kong & Bangkok'],
            capabilities: [
              'Official GIA / IGI / GRS / HRD and AGSI report coordination',
              'Calibrated parcels and matched pairs for fine jewelry houses',
              'Insured international air vault delivery to galleries and collectors',
            ],
            certificationRecords: ['Accredited Laboratory Reports', 'International Jewelry Certification'],
            publicContact: 'GPA UNIVERSE Central Vault Desk (contact details to be announced)',
          },
          'sup-mine-sourcing': {
            name: 'Kerman & Nishapur Direct Mine Network',
            specialty: 'Mine-direct sourcing of Kerman Demantoid Garnet, Nishapur Turquoise & natural crystal rough',
            description:
              'Audited mining and primary sorting partners in Kerman and Khorasan supplying untreated turquoise, facet-grade rough, and museum mineral specimens directly to the GPA Vault.',
            serviceRegions: ['Kerman Demantoid Mines', 'Nishapur Turquoise Mines', 'Tehran Central Vault'],
            capabilities: [
              'Primary yield sorting into Facet Grade and Cabochon Grade lots',
              'Documented mine-to-vault provenance for every lot',
              'Consistent raw crystal supply for lapidary studios and collectors',
            ],
            certificationRecords: ['GPA Mine Provenance Verification', 'Untreated Natural Origin Control'],
            publicContact: 'Private rough parcel viewing via GPA Gemology Desk',
          },
          'sup-jewelry-atelier': {
            name: 'Fine Jewelry & Persian Heritage Atelier',
            specialty: 'Bespoke 18K gold fine jewelry, miniature art, handwoven carpets & corporate gifts',
            description:
              'Master goldsmiths, miniaturists, and carpet weavers across Tehran, Isfahan, and Tabriz crafting one-of-a-kind jewelry and ceremonial gift editions under GPA supervision.',
            serviceRegions: ['Tehran', 'Isfahan', 'Tabriz', 'International Galleries'],
            capabilities: [
              '3D CAD & bespoke craftsmanship for rings, necklaces, and full suites',
              'Precision setting of rare gemstones and cultured pearls in 18K gold & platinum',
              'Custom corporate and diplomatic gift boxes with engraved plaques',
            ],
            certificationRecords: ['Hallmarked 750 (18K) Gold Standard', 'Master Artisan Provenance Seal'],
            publicContact: 'Bespoke design consultation via GPA Atelier Desk',
          },
        };
    const m = map[s.id];
    return m
      ? {
          ...s,
          ...m,
          supplierTypeLabel,
          verificationStatus,
        }
      : { ...s, supplierTypeLabel, verificationStatus };
  });

  const products: ProductItem[] = bundle.products.map((p) => {
    const localized = prodMap[p.id];
    if (!localized) return p;
    return {
      ...p,
      name: localized.name,
      shortDescription: localized.shortDescription,
      description: localized.description,
      keyFeatures: localized.keyFeatures,
      applications: localized.applications,
      originInfo: localized.originInfo,
      packagingSummary: localized.packagingSummary,
      updatedAt: localized.updatedAt,
      attributes: { ...p.attributes, ...localized.attributes },
    };
  });

  const supplyOffers: SupplyOfferItem[] = bundle.supplyOffers.map((o) => {
    const cleanMin = o.minimumQuantity
      .replace(/۰/g, '0')
      .replace(/۱/g, '1')
      .replace(/۲/g, '2')
      .replace(/۵/g, '5');

    if (isFr) {
      return {
        ...o,
        supplyChannelLabel:
          o.supplyChannel === 'direct'
            ? 'Approvisionnement direct Coffre GPA'
            : 'Réseau de partenaires agréés',
        minimumQuantity: cleanMin,
        quantityUnit: o.quantityUnit
          .replace('نگین شناسنامه‌دار / پارت کالیبره', 'Pierre certifiée / Lot calibré')
          .replace('نگین کابوشن یا جفت کالیبره', 'Cabochon / Paire appariée')
          .replace('قطعه / سرویس جواهر', 'Pièce / Parure')
          .replace('رشته / قطعه اکسسوری', 'Rang / Accessoire')
          .replace('قیراط (راف) / ۱ نمونه کانی کلکسیونی', 'Carats (Brut) / 1 Spécimen minéral')
          .replace('گزارش گوهرشناسی', 'Rapport gemmologique')
          .replace('پکیج تشریفاتی / کارتن صادراتی', 'Coffret d’apparat / Caisse export')
          .replace('تخته / اثر هنری / ست هدیه سازمانی', 'Pièce / Œuvre / Coffret d’affaires'),
        packaging:
          o.productId === 'prod-gpa-gemological-reports'
            ? 'Rapport sécurisé plastifié inviolable avec vérification QR numérique'
            : 'Écrin de présentation en velours de luxe avec sceau d’authenticité et certificat',
        deliveryRegions:
          'Coffre central de Téhéran, national & expédition mondiale assurée (Genève, Paris, Dubaï, Hong Kong)',
        estimatedLeadTime:
          o.productId === 'prod-gpa-gemological-reports'
            ? 'Rapports GPA : 2–4 jours ouvrés | GIA / IGI / GRS : 10–21 jours ouvrés'
            : 'Expédition immédiate du coffre (24–48 h) ou création sur mesure (7–14 jours)',
        publicNote:
          'Rapport gemmologique officiel (GIA / IGI / GRS / GPA) ou certificat de provenance fourni avant expédition.',
        lastVerifiedAt: '2026-11-28',
      };
    }

    return {
      ...o,
      supplyChannelLabel:
        o.supplyChannel === 'direct' ? 'Direct GPA Vault Supply' : 'Authorized Partner Network',
      minimumQuantity: cleanMin,
      quantityUnit: o.quantityUnit
        .replace('نگین شناسنامه‌دار / پارت کالیبره', 'Certified Stone / Calibrated Parcel')
        .replace('نگین کابوشن یا جفت کالیبره', 'Cabochon Stone / Matched Pair')
        .replace('قطعه / سرویس جواهر', 'Piece / Jewelry Suite')
        .replace('رشته / قطعه اکسسوری', 'Strand / Accessory Piece')
        .replace('قیراط (راف) / ۱ نمونه کانی کلکسیونی', 'Carats (Rough) / 1 Mineral Specimen')
        .replace('گزارش گوهرشناسی', 'Gemological Report')
        .replace('پکیج تشریفاتی / کارتن صادراتی', 'Ceremonial Box / Export Case')
        .replace('تخته / اثر هنری / ست هدیه سازمانی', 'Piece / Artwork / Corporate Gift Set'),
      packaging:
        o.productId === 'prod-gpa-gemological-reports'
          ? 'Tamper-evident laminated security report with digital QR verification'
          : 'Luxury velvet vault presentation box with authenticity seal & certificate',
      deliveryRegions: 'Tehran Central Vault, Nationwide & Insured Global Dispatch (Geneva, Dubai, Hong Kong)',
      estimatedLeadTime:
        o.productId === 'prod-gpa-gemological-reports'
          ? 'AGSI: 2–4 Business Days | GIA / IGI / GRS / HRD: 10–21 Business Days'
          : 'Immediate Vault Dispatch (24–48h) or Bespoke Crafting (7–14 Days)',
      publicNote: 'Official Gemological Report (GIA / IGI / GRS / HRD / AGSI) or provenance certificate provided prior to dispatch.',
      lastVerifiedAt: '2026-11-28',
    };
  });

  const documents: ProductDocumentItem[] = bundle.documents.map((d) => {
    const docTypeFr =
      d.documentType === 'کاتالوگ PDF'
        ? 'Catalogue PDF'
        : d.documentType === 'گزارش گوهرشناسی (GIA/IGI/GRS/HRD/AGSI)' || d.documentType === 'گزارش گوهرشناسی (GIA/GRS/GPA)'
          ? 'Rapport gemmologique (GIA/IGI/GRS/HRD/AGSI)'
          : d.documentType === 'راهنمای درجه‌بندی و اصالت'
            ? 'Guide de classification et d’authenticité'
            : d.documentType === 'دفترچه کلکسیون (Lookbook)'
              ? 'Lookbook Collection'
              : d.documentType;

    const docTypeEn =
      d.documentType === 'کاتالوگ PDF'
        ? 'PDF Catalog'
        : d.documentType === 'گزارش گوهرشناسی (GIA/IGI/GRS/HRD/AGSI)' || d.documentType === 'گزارش گوهرشناسی (GIA/GRS/GPA)'
          ? 'Gemological Report (GIA/IGI/GRS/HRD/AGSI)'
          : d.documentType === 'راهنمای درجه‌بندی و اصالت'
            ? 'Grading & Authenticity Guide'
            : d.documentType === 'دفترچه کلکسیون (Lookbook)'
              ? 'Collection Lookbook'
              : d.documentType;

    return {
      ...d,
      documentType: isFr ? docTypeFr : docTypeEn,
      title: isFr
        ? d.id === 'doc-gpa-faceted-cat'
          ? 'Catalogue Général 2026 : 31 Espèces de Pierres Facettées Certifiées'
          : d.id === 'doc-gpa-cabochon-guide'
            ? 'Guide d’Expertise : Turquoise de Nichapour & 16 Espèces Cabochon'
            : d.id === 'doc-gpa-jewelry-lookbook'
              ? 'Lookbook Officiel Haute Joaillerie & Perles d’Exception GPA UNIVERSE'
              : d.id === 'doc-gpa-lab-sample'
                ? 'Modèles de Rapports Internationaux (GIA / IGI / GRS) & Laboratoire AGSI'
                : d.id === 'doc-gpa-rough-cat'
                  ? 'Catalogue Pierres Brutes de Mine & Spécimens Minéraux de Collection'
                  : 'Lookbook Collections Patrimoniales Persanes (Safran, Tapis, Miniature & Cadeaux)'
        : d.id === 'doc-gpa-faceted-cat'
          ? '2026 Master Catalogue: 31 Certified Faceted Gemstone Species'
          : d.id === 'doc-gpa-cabochon-guide'
            ? 'Nishapur Turquoise & 16-Species Cabochon Grading & Authenticity Guide'
            : d.id === 'doc-gpa-jewelry-lookbook'
              ? 'GPA UNIVERSE Fine Jewelry & Exquisite Pearls Official Lookbook'
              : d.id === 'doc-gpa-lab-sample'
                ? 'Sample International (GIA / IGI / GRS / HRD) & AGSI Gemological Reports'
                : d.id === 'doc-gpa-rough-cat'
                  ? 'Mine-Direct Rough Gemstones & Collector Mineral Specimens Catalogue'
                  : 'Persian Heritage Collections Lookbook (Saffron, Carpets, Miniature Art & Corporate Gifts)',
      publishedAt: '2026-11-28',
    };
  });

  const industries: IndustryItem[] = bundle.industries.map((ind) => {
    const map: Record<
      string,
      {
        name: string;
        shortDescription: string;
        challengesAndNeeds: string;
        providedServices: string[];
      }
    > = isFr
      ? {
          'ind-jewelry-houses': {
            name: 'Maisons de Joaillerie & Boutiques',
            shortDescription:
              'Pierres facettées calibrées, cabochons de Nichapour, perles appariées et haute joaillerie 18K certifiée.',
            challengesAndNeeds:
              'Les maisons joaillières exigent une constance chromatique rigoureuse, une provenance garantie non traitée et des certificats gemmologiques reconnus.',
            providedServices: [
              'Lots calibrés et paires appariées pour boucles d’oreilles et parures',
              'Rapports du laboratoire GPA et coordination GIA / IGI / GRS',
              'Accompagnement création sur mesure et expédition assurée vers galeries',
            ],
          },
          'ind-collectors-investors': {
            name: 'Collectionneurs & Gemmes d’Investissement',
            shortDescription:
              'Gemmes rares non traitées (démantoïde de Kerman, émeraude de Colombie, rubis), perles de culture et spécimens muséaux.',
            challengesAndNeeds:
              'Les collectionneurs privilégient une origine géographique attestée, l’absence de traitement thermique et des certificats internationaux majeurs.',
            providedServices: [
              'Pierres rares avec certificats d’origine GIA et GRS Swissgemlab',
              'Rendez-vous privés au coffre et conseil en constitution patrimoniale',
              'Présentation sous scellé inviolable avec vérification numérique',
            ],
          },
          'ind-lapidary-ateliers': {
            name: 'Ateliers Lapidaires & Créateurs',
            shortDescription:
              'Cristaux bruts de Kerman et Nichapour issus des mines, analyses spectroscopiques et formation gemmologique.',
            challengesAndNeeds:
              'Les maîtres lapidaires dépendent de cristaux sains, d’un rendement de taille fiable et d’analyses non destructives accessibles.',
            providedServices: [
              'Lots bruts pré-triés en qualités Facet Grade et Cabochon Grade',
              'Diagnostics cristallographiques avant taille au laboratoire GPA',
              'Ateliers spécialisés en gemmologie et standards internationaux de tri',
            ],
          },
          'ind-corporate-gifts': {
            name: 'Cadeaux d’Affaires & Collectionneurs du Patrimoine',
            shortDescription:
              'Coffrets d’apparat réunissant safran Super Negin, tapis noués main, miniatures persanes et accessoires de prestige.',
            challengesAndNeeds:
              'Les directions générales et délégations recherchent des présents authentiques et mémorables aux standards du luxe international.',
            providedServices: [
              'Éditions diplomatiques et cadeaux d’affaires personnalisés',
              'Certificats ISO 3632 et sceaux d’origine des maîtres artisans',
              'Coffrets sur mesure en marqueterie Khatam, cuir et bois avec plaque gravée',
            ],
          },
        }
      : {
          'ind-jewelry-houses': {
            name: 'Fine Jewelry Houses & Boutiques',
            shortDescription:
              'Calibrated faceted gems, Nishapur cabochons, matched cultured pearls, and bespoke 18K gold jewelry with lab certification.',
            challengesAndNeeds:
              'Jewelry maisons require consistent color matching, guaranteed untreated provenance, and authoritative gemological certificates to uphold client trust.',
            providedServices: [
              'Calibrated parcels and matched pairs for fine earrings and suites',
              'AGSI and official GIA / IGI / GRS / HRD certification coordination',
              'Bespoke design support and insured international boutique dispatch',
            ],
          },
          'ind-collectors-investors': {
            name: 'Collectors & Investment Gemstones',
            shortDescription:
              'Rare untreated gemstones (Kerman Demantoid, Colombian Emerald, Ruby), cultured pearls, and museum mineral specimens.',
            challengesAndNeeds:
              'Collectors prioritize documented geographic origin, zero heat or clarity treatment, and internationally recognized lab reports.',
            providedServices: [
              'Rare collector stones with GIA and GRS Swissgemlab origin certificates',
              'Private vault viewing appointments and investment advisory',
              'Tamper-evident sealed presentation with digital verification',
            ],
          },
          'ind-lapidary-ateliers': {
            name: 'Lapidary & Bespoke Design Ateliers',
            shortDescription:
              'Mine-direct facet and cabochon rough crystals from Kerman and Nishapur, spectroscopic testing, and Gemology Education.',
            challengesAndNeeds:
              'Master lapidaries depend on clean crystal structure, reliable cutting yield, and accessible non-destructive lab verification.',
            providedServices: [
              'Pre-sorted Facet Grade and Cabochon Grade rough crystal parcels',
              'Pre-cut crystal diagnostics at the GPA Gemological Lab',
              'Specialized Gemology Education and grading workshops',
            ],
          },
          'ind-corporate-gifts': {
            name: 'Luxury Corporate Gifts & Heritage Collectors',
            shortDescription:
              'Ceremonial boxes featuring Super Negin Persian Saffron, handwoven carpets, Persian miniature art, and luxury accessories.',
            challengesAndNeeds:
              'Executive hosts and international delegations seek authentic, memorable gifts crafted to global luxury standards with custom presentation.',
            providedServices: [
              'Tailored diplomatic and executive Corporate Gift editions',
              'ISO 3632 laboratory certificates and master artisan provenance seals',
              'Bespoke Khatam, leather, and wood presentation chests with engraved plaques',
            ],
          },
        };
    const m = map[ind.id];
    return m ? { ...ind, ...m } : ind;
  });

  const services: ServiceItem[] = bundle.services.map((srv) => {
    const map: Record<
      string,
      {
        name: string;
        shortSummary: string;
        processSteps: string[];
        scopeAndConditions: string;
        faqs: { q: string; a: string }[];
      }
    > = isFr
      ? {
          'srv-international-reports': {
            name: 'Rapports Gemmologiques Internationaux (GIA / IGI / GRS)',
            shortSummary:
              'Soumission complète sous assurance et coordination de certification avec les laboratoires mondiaux GIA, IGI et GRS.',
            processSteps: [
              'Réception, pesée au carat et imagerie haute précision au Coffre central GPA',
              'Conseil sur le laboratoire optimal (GIA, IGI ou GRS) selon l’espèce et l’origine',
              'Acheminement international assuré et suivi complet en laboratoire',
              'Restitution de la gemme avec son certificat original et code de vérification en ligne',
            ],
            scopeAndConditions: 'Idéal pour les pierres facettées de haute valeur, diamants et perles de culture.',
            faqs: [
              {
                q: 'Quel est le délai habituel pour un rapport GIA ou GRS ?',
                a: 'Selon le laboratoire et la demande d’origine géographique, le délai varie de 10 à 21 jours ouvrés, transport assuré compris.',
              },
            ],
          },
          'srv-gpa-reports': {
            name: 'Rapports Gemmologiques d’Iran (Rapports GPA)',
            shortSummary:
              'Identification spectroscopique, détection des traitements et certification officielle GPA avec hologramme et vérification QR.',
            processSteps: [
              'Dépôt de la pierre non sertie ou du bijou monté au Laboratoire GPA',
              'Analyses optiques, microscopiques et spectroscopiques FTIR non destructives',
              'Double validation par nos gemmologues seniors',
              'Émission du certificat sécurisé plastifié avec vérification numérique par QR code',
            ],
            scopeAndConditions: 'Disponible pour pierres facettées, turquoises cabochons de Nichapour, perles et bijoux montés.',
            faqs: [],
          },
          'srv-direct-sourcing': {
            name: 'Sourçage Direct Mine-Coffre & Sur-Mesure',
            shortSummary:
              'Recherche sur mesure de gemmes rares, lots calibrés pour galeries, bruts de mine et créations joaillières en or 18K.',
            processSteps: [
              'Définition de l’espèce, couleur, poids en carats, taille ou projet joaillier',
              'Sélection au sein du coffre GPA et du réseau minier de Kerman / Nichapour',
              'Validation sur vidéos macro et rapports préliminaires avant expédition',
              'Livraison scellée et assurée à votre galerie ou adresse privée',
            ],
            scopeAndConditions: 'Conçu pour collectionneurs privés, maisons de joaillerie et éditions d’affaires.',
            faqs: [],
          },
          'srv-education': {
            name: 'Formation Gemmologique & Conseil Salons',
            shortSummary:
              'Ateliers pratiques de classification des gemmes, expertise de la turquoise de Nichapour, lecture des rapports GIA/GRS et préparation aux salons.',
            processSteps: [
              'Évaluation des objectifs pour collectionneurs, joailliers ou équipes de boutique',
              'Séances pratiques sur spécimens bruts, facettés et cabochons de référence',
              'Formation à la détection des traitements et aux critères de valorisation',
              'Remise du certificat officiel de fin de cycle de l’Atelier Gemmologique GPA',
            ],
            scopeAndConditions: 'Proposé en séances privées, formations d’équipes de galerie et consultations expertes.',
            faqs: [],
          },
        }
      : {
          'srv-international-reports': {
            name: 'International Gemological Reports (GIA / IGI / GRS)',
            shortSummary:
              'End-to-end insured submission and certification coordination with world-leading gemological laboratories including GIA, IGI, and GRS.',
            processSteps: [
              'Initial intake, carat weighing, and imaging at the GPA Central Vault',
              'Advisory on optimal lab selection (GIA, IGI, or GRS) for species and origin',
              'Insured international vault transit and laboratory follow-up',
              'Delivery of gemstone with original security report and online verification code',
            ],
            scopeAndConditions: 'Ideal for high-value faceted gemstones, diamonds, and cultured pearls.',
            faqs: [
              {
                q: 'How long do international GIA or GRS reports take?',
                a: 'Depending on the lab and geographic origin request, turnaround is typically 10–21 business days including insured transit.',
              },
            ],
          },
          'srv-gpa-reports': {
            name: 'Iranian Gemological Reports (AGSI)',
            shortSummary:
              'Coordination of spectroscopic identification, treatment detection, and official AGSI laboratory certification with security hologram and QR online lookup.',
            processSteps: [
              'Initial intake of loose gemstone or mounted fine jewelry for partner lab submission',
              'Non-destructive optical, microscopic, and FTIR spectroscopic testing at the accredited lab',
              'Verification of report specifications against specimen dossier',
              'Delivery of laminated security certificate with digital QR verification',
            ],
            scopeAndConditions: 'Available for faceted gems, Nishapur turquoise cabochons, pearls, and mounted jewelry.',
            faqs: [],
          },
          'srv-direct-sourcing': {
            name: 'Mine-to-Vault & Bespoke Sourcing',
            shortSummary:
              'Custom sourcing of rare gemstones, calibrated gallery parcels, mine-direct rough, and bespoke 18K gold fine jewelry commissions.',
            processSteps: [
              'Define gemstone species, color, carat weight, cut, or bespoke jewelry design',
              'Curate options from the GPA Vault and Kerman / Nishapur mine network',
              'Review macro video previews and preliminary lab reports before approval',
              'Insured sealed delivery to your gallery or private address',
            ],
            scopeAndConditions: 'Tailored for private collectors, fine jewelry houses, and corporate editions.',
            faqs: [],
          },
          'srv-education': {
            name: 'Gemology Education & Exhibition Advisory',
            shortSummary:
              'Hands-on workshops on gemstone grading, Nishapur turquoise authentication, reading GIA/GRS reports, and international fair readiness.',
            processSteps: [
              'Assess learning objectives for collectors, jewelers, or gallery teams',
              'Practical sessions with real rough, faceted, and cabochon reference specimens',
              'Training on treatment detection and global valuation standards',
              'Award of official GPA Gemology Workshop completion certificate',
            ],
            scopeAndConditions: 'Offered as private sessions, boutique team trainings, and expert consultations.',
            faqs: [],
          },
        };
    const m = map[srv.id];
    return m ? { ...srv, ...m } : srv;
  });

  const articles: KnowledgeArticle[] = bundle.articles.map((art) => {
    if (isFr) {
      if (art.id === 'art-304-vs-316') {
        return {
          ...art,
          category: 'Salons internationaux & Marché',
          title: 'Compte-rendu GemGenève & Vicenzaoro 2026 : Essor des pierres non traitées',
          summary:
            'Temps forts des grands salons européens de haute joaillerie : forte demande pour le grenat démantoïde de Kerman, l’émeraude de Colombie et la présence de GPA UNIVERSE.',
          readingTime: '5 min de lecture',
          authorUnit: 'Pôle Salons & Rédaction GPA UNIVERSE',
          publishedAt: '2026-11-20',
          contentSections: [
            {
              heading: '1. Engouement des collectionneurs à Genève et Vicence',
              body: 'Les gemmes vertes naturelles sans traitement — portées par le grenat démantoïde de Kerman à haute dispersion et les émeraudes de Colombie — ont enregistré la plus forte demande auprès des acheteurs européens et asiatiques.',
            },
            {
              heading: '2. Traçabilité et double certification gemmologique',
              body: 'Les acheteurs professionnels exigent désormais une origine minière documentée complétée par les rapports officiels GIA, IGI, GRS et du laboratoire GPA.',
            },
          ],
        };
      }
      if (art.id === 'art-polymer-mfi-guide') {
        return {
          ...art,
          category: 'Expertise & Laboratoire',
          title: 'Guide d’expertise de la turquoise authentique de Nichapour & détection des traitements',
          summary:
            'Critères clés d’évaluation des turquoises naturelles Ajami et Shajari de Nichapour, détection par spectroscopie FTIR et préservation des cabochons et perles.',
          readingTime: '6 min de lecture',
          authorUnit: 'Laboratoire Gemmologique GPA',
          publishedAt: '2026-11-12',
          contentSections: [
            {
              heading: '1. Spectre chromatique et densité de la turquoise de Nichapour',
              body: 'La turquoise authentique de Nichapour est reconnue dans le monde entier pour son bleu ciel intense, sa dureté élevée et sa texture compacte apte au poli miroir.',
            },
            {
              heading: '2. Contrôle FTIR non destructif au laboratoire GPA',
              body: 'Par spectroscopie infrarouge FTIR et examen microscopique, toute imprégnation par polymère ou coloration artificielle est détectée et mentionnée avant certification.',
            },
          ],
        };
      }
      return {
        ...art,
        category: 'Certification & Standards',
        title: 'Rapports Internationaux (GIA / IGI / GRS) vs Rapports Gemmologiques GPA',
        summary:
          'Comment choisir le certificat le plus adapté aux pierres de couleur, perles de culture et pièces de joaillerie, et vérifier les codes d’authenticité numériques.',
        readingTime: '4 min de lecture',
        authorUnit: 'Unité Formation Gemmologique GPA',
        publishedAt: '2026-11-05',
        contentSections: [
          {
            heading: '1. Quand privilégier un rapport GIA, IGI ou GRS',
            body: 'Pour les pierres rares d’investissement destinées au marché international (émeraudes, rubis, démantoïdes supérieurs à 2 carats), les certificats GIA, GRS et IGI offrent une reconnaissance universelle.',
          },
          {
            heading: '2. Atouts des Rapports officiels GPA',
            body: 'Les Rapports GPA conjuguent rapidité d’exécution, rigueur analytique et consultation en ligne par QR code pour les galeries, cabochons de Nichapour et créations sur mesure.',
          },
        ],
      };
    }

    if (art.id === 'art-304-vs-316') {
      return {
        ...art,
        category: 'Fairs & Market Report',
        title: 'GemGenève & Vicenzaoro 2026 Showcase Report: Rising Demand for Untreated Gemstones',
        summary:
          'Highlights from international fine jewelry salons covering European collector demand for Kerman Demantoid Garnet, Colombian Emerald, and GPA UNIVERSE fair appearances.',
        readingTime: '5 min read',
        authorUnit: 'GPA UNIVERSE Fairs & Editorial Desk',
        publishedAt: '2026-11-20',
        contentSections: [
          {
            heading: '1. Collector Spotlight in Geneva & Vicenza',
            body: 'Natural untreated green gemstones—led by high-dispersion Kerman Demantoid Garnet and Colombian Emeralds—recorded the strongest demand among European and Asian haute joaillerie buyers.',
          },
          {
            heading: '2. Provenance & Dual Lab Certification',
            body: 'Professional buyers increasingly emphasize documented mine provenance paired with official GIA, IGI, GRS, and GPA Gemological Reports.',
          },
        ],
      };
    }
    if (art.id === 'art-polymer-mfi-guide') {
      return {
        ...art,
        category: 'Gemological Guide',
        title: 'Expert Guide to Authentic Nishapur Turquoise Grading & Untreated Verification',
        summary:
          'Key grading criteria for natural Ajami and Shajari Nishapur Turquoise, FTIR detection of resin stabilization, and proper care for cabochons and pearls.',
        readingTime: '6 min read',
        authorUnit: 'GPA Gemological Laboratory',
        publishedAt: '2026-11-12',
        contentSections: [
          {
            heading: '1. Color Spectrum & Dense Texture of Nishapur Turquoise',
            body: 'Authentic Nishapur Turquoise is renowned globally for its vivid sky-blue hue, high hardness, and compact texture that accepts a glass-like cabochon polish.',
          },
          {
            heading: '2. Non-Destructive FTIR Testing at Accredited Labs',
            body: 'Using FTIR spectroscopy and microscopic inspection at accredited partner laboratories, any polymer impregnation or artificial dye enhancement is accurately detected and disclosed prior to certification.',
          },
        ],
      };
    }
    return {
      ...art,
      category: 'Certification Standards',
      title: 'International Reports (GIA / IGI / GRS / HRD) vs. AGSI Reports',
      summary:
        'How to choose the right gemological report for colored gemstones, cultured pearls, and fine jewelry, and how to verify digital authenticity codes.',
      readingTime: '4 min read',
      authorUnit: 'GPA Gemology Education Unit',
      publishedAt: '2026-11-05',
      contentSections: [
        {
          heading: '1. When to Choose GIA, IGI, GRS, or HRD Reports',
          body: 'For rare investment-grade gemstones exported internationally (such as Emeralds, Rubies, and >2ct Demantoids), GIA, GRS, IGI, or HRD certificates provide universal market recognition.',
        },
        {
          heading: '2. Advantages of Official AGSI Reports',
          body: 'AGSI Reports combine rapid turnaround, rigorous laboratory testing, and QR digital lookup—ideal for jewelry galleries, Nishapur cabochons, and bespoke collections.',
        },
      ],
    };
  });

  const hubs: IranProvinceHub[] = bundle.hubs.map((h) => {
    const map: Record<
      string,
      {
        name: string;
        roleTitle: string;
        coveredCities: string;
        activeServices: string[];
        leadTimeNote: string;
      }
    > = isFr
      ? {
          'hub-tehran': {
            name: 'Coffre central de Téhéran & Laboratoire GPA',
            roleTitle: 'Siège, Salon de présentation privé & Laboratoire de certification',
            coveredCities: 'Téhéran avec expédition assurée nationale & internationale',
            activeServices: ['Présentation privée de collections', 'Rapports officiels GPA', 'Coordination GIA / IGI / GRS'],
            leadTimeNote: 'Remise immédiate au coffre ou courrier assuré sous 24–48 h',
          },
          'hub-kerman': {
            name: 'Pôle minier du grenat démantoïde de Kerman',
            roleTitle: 'Bruts directs de mine & Spécimens minéralogiques de collection',
            coveredCities: 'Gisements de démantoïde de Kerman & ceinture minérale du Sud-Est',
            activeServices: ['Sélection de bruts qualité taille', 'Curation de cristaux muséaux', 'Traçabilité minière certifiée'],
            leadTimeNote: 'Transferts sécurisés planifiés vers le Coffre central de Téhéran',
          },
          'hub-nishapur': {
            name: 'Pôle Turquoise de Nichapour & Safran de Qaenat (Khorasan)',
            roleTitle: 'Cabochons de turquoise naturelle non traitée & Safran Super Negin',
            coveredCities: 'Nichapour, Machhad & Qaenat',
            activeServices: ['Tri de turquoise non traitée', 'Taille cabochon poli miroir', 'Sélection Safran ISO 3632'],
            leadTimeNote: 'Expédition assurée en 2 à 4 jours ouvrés',
          },
          'hub-isfahan': {
            name: 'Atelier Joaillerie d’Ispahan & Patrimoine Persan',
            roleTitle: 'Haute joaillerie 18K, Miniature persane & Coffrets d’apparat',
            coveredCities: 'Ispahan, Kashan & Chiraz',
            activeServices: ['Sertissage artisanal or 18 carats', 'Miniatures persanes signées', 'Cadeaux d’affaires exécutifs'],
            leadTimeNote: '3 jours pour pièces en coffre · 7–14 jours pour commandes sur mesure',
          },
          'hub-gulf-global': {
            name: 'Golfe Persique & Places gemmologiques mondiales',
            roleTitle: 'Perles naturelles & Présence à Genève, Paris, Dubaï, Hong Kong & Bangkok',
            coveredCities: 'Golfe Persique · Genève · Paris · Dubaï · Hong Kong · Bangkok',
            activeServices: ['Perles naturelles du Golfe Persique', 'Salons internationaux de joaillerie', 'Fret aérien assuré CIP'],
            leadTimeNote: 'Courrier international assuré sous 3 à 5 jours ouvrés',
          },
        }
      : {
          'hub-tehran': {
            name: 'GPA UNIVERSE Central Vault',
            roleTitle: 'Headquarters, Private Viewing Salon & Accredited Report Coordination',
            coveredCities: 'Nationwide Iran & insured international dispatch',
            activeServices: ['Private Collection Viewing', 'AGSI Report Coordination', 'GIA / IGI / GRS / HRD Coordination'],
            leadTimeNote: 'Immediate vault handover or 24–48h insured courier',
          },
          'hub-kerman': {
            name: 'Kerman Demantoid Garnet Mine Origin',
            roleTitle: 'Mine-Direct Rough & Collector Mineral Sourcing',
            coveredCities: 'Kerman Demantoid Mines & Southeastern Mineral Belt',
            activeServices: ['Facet-Grade Rough Selection', 'Museum Crystal Curation', 'Mine Provenance Logging'],
            leadTimeNote: 'Scheduled curated transfers to Tehran Central Vault',
          },
          'hub-nishapur': {
            name: 'Nishapur Turquoise & Qaenat Saffron Hub (Khorasan)',
            roleTitle: 'Natural Untreated Turquoise Cabochons & Super Negin Saffron',
            coveredCities: 'Nishapur, Mashhad & Qaenat',
            activeServices: ['Untreated Turquoise Sorting', 'Mirror Cabochon Cutting', 'ISO 3632 Saffron Curation'],
            leadTimeNote: '2–4 business days insured dispatch',
          },
          'hub-isfahan': {
            name: 'Isfahan Fine Jewelry & Persian Heritage Atelier',
            roleTitle: 'Handcrafted 18K Jewelry, Miniature Art & Ceremonial Gifts',
            coveredCities: 'Isfahan, Kashan & Shiraz',
            activeServices: ['Bespoke 18K Gold Setting', 'Signed Persian Miniature Art', 'Executive Corporate Gifts'],
            leadTimeNote: '3 days for ready editions · 7–14 days for bespoke orders',
          },
          'hub-gulf-global': {
            name: 'Persian Gulf & Global Gemstone Capitals',
            roleTitle: 'Natural Pearls & Presence in Geneva, Dubai, Hong Kong & Bangkok',
            coveredCities: 'Persian Gulf · Geneva · Paris · Dubai · Hong Kong · Bangkok',
            activeServices: ['Natural Persian Gulf Pearls', 'International Fine Jewelry Fairs', 'Insured CIP Air Dispatch'],
            leadTimeNote: '3–5 business days insured international courier',
          },
        };
    const m = map[h.id];
    return m ? { ...h, ...m } : h;
  });

  const inquiryItems: InquiryLineItem[] = bundle.inquiryItems.map((item) => {
    const localizedProd = prodMap[item.productId];
    return {
      ...item,
      productName: localizedProd ? localizedProd.name : item.productName,
      requestedQuantity: item.requestedQuantity
        .replace(/۰/g, '0')
        .replace(/۱/g, '1')
        .replace(/۲/g, '2')
        .replace(/۵/g, '5'),
      unit: isFr
        ? item.unit
            .replace('قیراط (ct)', 'Carats (ct)')
            .replace('نگین شناسنامه‌دار', 'Pierre certifiée')
            .replace('قطعه / سرویس جواهر', 'Pièce / Parure')
        : item.unit
            .replace('قیراط (ct)', 'Carats (ct)')
            .replace('نگین شناسنامه‌دار', 'Certified Stone')
            .replace('قطعه / سرویس جواهر', 'Piece / Suite'),
    };
  });

  return {
    categories,
    attributes,
    brands,
    suppliers,
    products,
    supplyOffers,
    documents,
    industries,
    services,
    articles,
    hubs,
    inquiryItems,
  };
}
