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
    if (lang === 'en' || lang === 'fa') return lang;
  }
  return 'fa';
}

export function isDocumentEn(): boolean {
  return getDocumentLang() === 'en';
}

export function tr(fa: string, en: string, lang?: SiteLanguage): string {
  const active = lang ?? getDocumentLang();
  return active === 'en' ? en : fa;
}

export const EN_AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
  available: 'Verified Authenticity · Ready to Supply',
  on_request: 'Vault Inquiry Required',
  limited: 'Limited Collector Edition',
  discontinued: 'Temporarily Paused',
  unknown: 'Pending Verification',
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
      '28 curated natural faceted gemstone species including Kerman Demantoid Garnet, Emerald, Ruby, Spinel, Tanzanite, and Tourmaline with GIA / IGI / GRS / GPA reports.',
    description:
      'Precision-cut natural faceted gemstones in international proportions (Brilliant, Emerald, Oval, Cushion) accompanied by official gemological certification and tamper-evident vault sealing.',
    selectionCriteria: [
      'Select gemstone species and color tone (e.g., Kerman Demantoid green or Colombian Emerald)',
      'Choose International (GIA / IGI / GRS) or Iranian (GPA Reports) certification',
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
      'Six handcrafted 18K gold and platinum collections: Rings, Earrings, Necklaces & Pendants, Bracelets, Anklets, and complete Jewelry Sets.',
    description:
      'Bespoke creations from the GPA UNIVERSE Fine Jewelry Atelier uniting master craftsmanship with certified natural gemstones in ceremonial presentation boxes.',
    selectionCriteria: [
      'Choose from six core lines: Rings, Earrings, Necklaces, Bracelets, Anklets, or Suites',
      'Select 18K yellow/white/rose gold or platinum setting with your preferred gemstone',
      'Request bespoke sizing and custom private-commission designs',
    ],
  },
  'cat-pearls-accessories': {
    name: 'Natural Pearls & Luxury Accessories',
    shortDescription:
      'Natural Persian Gulf and South Sea pearls with mirror luster and 18K gold clasps, alongside handcrafted jewelry accessories.',
    description:
      'AAA+ graded natural pearls in silvery white and champagne gold paired with formal accessories including cufflinks, brooches, and fine clasps.',
    selectionCriteria: [
      'Specify pearl diameter (7–14 mm), overtone, and necklace length',
      'Request official Natural Pearl Identification Reports',
      'Select coordinated formal accessories for gifting or ceremonial wear',
    ],
  },
  'cat-gemological-services': {
    name: 'Gemological Services & Education',
    shortDescription:
      'International certification (GIA / IGI / GRS), official GPA Lab Reports, origin testing, and specialized Gemology Education.',
    description:
      'Non-destructive spectroscopic identification, geographic origin determination, treatment detection, official lab reports, and professional gemology workshops.',
    selectionCriteria: [
      'Choose International Reports (GIA / IGI / GRS) or Iranian GPA Lab Reports',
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
    name: 'Certified Faceted Gemstones (Kerman Demantoid Garnet, Emerald, Ruby & 28-Species Portfolio)',
    shortDescription:
      'Curated collection of 28 precision-cut natural Faceted Gemstones including Kerman Demantoid Garnet, Colombian Emerald, Ruby, Spinel, Tanzanite, Tourmaline & Aquamarine with GIA, IGI, GRS & GPA Reports.',
    description:
      'GPA UNIVERSE supplies authentic, natural faceted gemstones in international standard cuts (Brilliant, Emerald, Oval, Cushion) accompanied by official International (GIA, IGI, GRS) and GPA Gemological Reports.',
    keyFeatures: [
      'Accompanied by International (GIA / IGI / GRS) & GPA Gemological Lab Reports',
      'Precision faceted cuts delivering superior brilliance, fire, and export symmetry',
      'Complete 28-species portfolio sourced from Iranian (Kerman, Nishapur) and world mines',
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
    name: 'Natural Persian Gulf & South Sea Pearls (Pearl & Luxury Accessories)',
    shortDescription:
      'Lustrous natural Persian Gulf and South Sea pearl strands fitted with 18K gold clasps alongside bespoke jewelry accessories.',
    description:
      'Hand-matched AAA+ natural pearls in silvery white and champagne gold overtones paired with luxury formal accessories including handcrafted cufflinks, brooches, and fine clasps.',
    keyFeatures: [
      'Natural Persian Gulf & South Sea pearls exhibiting mirror-like orient and high luster',
      'Rigorously graded for surface cleanliness, color harmony, and spherical symmetry',
      'Handcrafted 18K gold clasps and formal collector accessories',
      'Supplied with official Natural Pearl Identification Report',
    ],
    applications: [
      'Ceremonial pearl necklaces, heirloom strands, and matching earrings',
      'Formal executive accessories (cufflinks, brooches, and lapel pins)',
      'Private collections and diplomatic gifting',
    ],
    originInfo: 'Persian Gulf & premier South Sea natural pearl sources',
    packagingSummary: 'Silk-lined pearl protection chest with official laboratory report',
    updatedAt: '2026-11-28',
    attributes: {
      'attr-grade': 'AAA+ Natural Pearl & Luxury Accessories',
      'attr-form': 'Pearl Strand & Luxury Accessory',
      'attr-purity-spec': 'Mirror Natural Luster · 18K Gold Clasp',
      'attr-dimensions': '7 to 14 mm Diameter · 40–45 cm Strands',
      'attr-unit-weight': 'Strand / Piece',
      'attr-inspection': 'Natural Pearl Identification Report',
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
    name: 'Gemological Services & International Reports (GIA, IGI, GRS & GPA Reports)',
    shortDescription:
      'Gem identification, geographic origin determination, treatment detection, and official International (GIA, IGI, GRS) & Iranian (GPA Reports) certification plus Gemology Education.',
    description:
      'GPA UNIVERSE Gemological Services provides advanced non-destructive spectroscopic analysis, coordination with premier global laboratories (GIA, IGI, GRS), official GPA Lab Reports with QR verification, and Gemology Education workshops.',
    keyFeatures: [
      'Official coordination for International Gemological Reports: GIA, IGI & GRS',
      'Certified Iranian Gemological Reports (GPA Reports) with digital QR verification',
      'Precise detection of heat treatments, clarity enhancements, and geographic mine origin',
      'Specialized Gemology Education workshops for jewelers and collectors',
    ],
    applications: [
      'Authenticity verification for gemstones and fine jewelry prior to acquisition or export',
      'Geographic origin certification for rare stones (Kerman Demantoid, Colombian Emerald)',
      'Professional training for galleries, buyers, and collectors',
    ],
    originInfo: 'GPA Gemological Laboratory & accredited international partner laboratories',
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

  const categories: CategoryItem[] = bundle.categories.map((cat) => {
    const en = CATEGORY_EN_MAP[cat.id];
    if (!en) return cat;
    return {
      ...cat,
      name: en.name,
      shortDescription: en.shortDescription,
      description: en.description,
      selectionCriteria: en.selectionCriteria,
    };
  });

  const attributes: AttributeDefinition[] = bundle.attributes.map((attr) => {
    const map: Record<string, { name: string; unit: string; filterOptions?: string[] }> = {
      'attr-grade': {
        name: 'Quality Grade & Standard',
        unit: 'Standard',
        filterOptions: [
          'GIA / GPA Certified Gem Grade',
          'Museum & Jewelry Cabochon Grade',
          '18K Gold / Platinum Fine Jewelry',
          'AAA+ Natural Pearl & Luxury Accessories',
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
          'Natural Pearl Identification Report',
          'ISO 3632 Lab Analysis & Provenance Certificate',
        ],
      },
    };
    const m = map[attr.id];
    return m ? { ...attr, ...m } : attr;
  });

  const brands: BrandItem[] = bundle.brands.map((b) => {
    const map: Record<
      string,
      {
        name: string;
        originCountry: string;
        description: string;
        relationshipLabel: BrandItem['relationshipLabel'];
      }
    > = {
      'brand-gpa-universe': {
        name: 'GPA UNIVERSE',
        originCountry: 'Iran · International Network',
        relationshipLabel: b.relationshipLabel,
        description:
          'Signature gemstone and fine jewelry house curating certified faceted & cabochon gemstones, natural rough crystals, natural pearls, and authentic Persian heritage collections.',
      },
      'brand-gpa-lab': {
        name: 'GPA Gemological Lab (GPA Reports)',
        originCountry: 'Iran (Tehran)',
        relationshipLabel: b.relationshipLabel,
        description:
          'Dedicated gemological testing and certification laboratory issuing official GPA Reports with spectroscopic verification and digital QR lookup.',
      },
      'brand-gia-grs-selection': {
        name: 'GIA / IGI / GRS Certified Selection',
        originCountry: 'Switzerland · USA · Belgium',
        relationshipLabel: b.relationshipLabel,
        description:
          'Investment-grade and collector gemstones accompanied by official certificates from GIA, IGI, and GRS Swissgemlab.',
      },
      'brand-persian-heritage': {
        name: 'Persian Heritage Atelier',
        originCountry: 'Iran (Isfahan · Tabriz · Khorasan)',
        relationshipLabel: b.relationshipLabel,
        description:
          'Curated house of handwoven silk carpets, Persian miniature art, ISO 3632 Super Negin saffron, and ceremonial corporate gifts.',
      },
    };
    const m = map[b.id];
    return m ? { ...b, ...m } : b;
  });

  const suppliers: SupplierItem[] = bundle.suppliers.map((s) => {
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
    > = {
      'sup-gpa-vault': {
        name: 'GPA Central Vault & Gemological Laboratory',
        specialty: 'Direct vault supply of certified gemstones, jewelry, natural pearls & GPA Reports',
        description:
          'Internal vault and gemological division of GPA UNIVERSE in Tehran overseeing authenticity verification, tamper-evident sealing, and insured international dispatch.',
        serviceRegions: ['Tehran & Nationwide', 'Geneva & Paris', 'Dubai', 'Hong Kong & Bangkok'],
        capabilities: [
          'Official GIA / IGI / GRS coordination and GPA Lab Reports',
          'Calibrated parcels and matched pairs for fine jewelry houses',
          'Insured international air vault delivery to galleries and collectors',
        ],
        certificationRecords: ['GPA Gemological Authenticity Standard', 'International Jewelry Certification'],
        publicContact: 'Tehran — GPA Central Vault & Gemology Desk (+98 21 8894 2100)',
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
          'Precision setting of rare gemstones and natural pearls in 18K gold & platinum',
          'Custom corporate and diplomatic gift boxes with engraved plaques',
        ],
        certificationRecords: ['Hallmarked 750 (18K) Gold Standard', 'Master Artisan Provenance Seal'],
        publicContact: 'Bespoke design consultation via GPA Atelier Desk',
      },
    };
    const m = map[s.id];
    return m ? { ...s, ...m } : s;
  });

  const products: ProductItem[] = bundle.products.map((p) => {
    const en = PRODUCT_EN_MAP[p.id];
    if (!en) return p;
    return {
      ...p,
      name: en.name,
      shortDescription: en.shortDescription,
      description: en.description,
      keyFeatures: en.keyFeatures,
      applications: en.applications,
      originInfo: en.originInfo,
      packagingSummary: en.packagingSummary,
      updatedAt: en.updatedAt,
      attributes: { ...p.attributes, ...en.attributes },
    };
  });

  const supplyOffers: SupplyOfferItem[] = bundle.supplyOffers.map((o) => ({
    ...o,
    minimumQuantity: o.minimumQuantity
      .replace(/۰/g, '0')
      .replace(/۱/g, '1')
      .replace(/۲/g, '2')
      .replace(/۵/g, '5'),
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
        ? 'GPA Reports: 2–4 Business Days | GIA / IGI / GRS: 10–21 Business Days'
        : 'Immediate Vault Dispatch (24–48h) or Bespoke Crafting (7–14 Days)',
    publicNote: 'Official Gemological Report (GIA / IGI / GRS / GPA) or provenance certificate provided prior to dispatch.',
    lastVerifiedAt: '2026-11-28',
  }));

  const documents: ProductDocumentItem[] = bundle.documents.map((d) => ({
    ...d,
    title:
      d.id === 'doc-gpa-faceted-cat'
        ? '2026 Master Catalogue: 28 Certified Faceted Gemstone Species'
        : d.id === 'doc-gpa-cabochon-guide'
          ? 'Nishapur Turquoise & 16-Species Cabochon Grading & Authenticity Guide'
          : d.id === 'doc-gpa-jewelry-lookbook'
            ? 'GPA UNIVERSE Fine Jewelry & Natural Pearls Official Lookbook'
            : d.id === 'doc-gpa-lab-sample'
              ? 'Sample International (GIA / IGI / GRS) & GPA Lab Gemological Reports'
              : d.id === 'doc-gpa-rough-cat'
                ? 'Mine-Direct Rough Gemstones & Collector Mineral Specimens Catalogue'
                : 'Persian Heritage Collections Lookbook (Saffron, Carpets, Miniature Art & Corporate Gifts)',
    publishedAt: '2026-11-28',
  }));

  const industries: IndustryItem[] = bundle.industries.map((ind) => {
    const map: Record<
      string,
      {
        name: string;
        shortDescription: string;
        challengesAndNeeds: string;
        providedServices: string[];
      }
    > = {
      'ind-jewelry-houses': {
        name: 'Fine Jewelry Houses & Boutiques',
        shortDescription:
          'Calibrated faceted gems, Nishapur cabochons, matched natural pearls, and bespoke 18K gold jewelry with lab certification.',
        challengesAndNeeds:
          'Jewelry maisons require consistent color matching, guaranteed untreated provenance, and authoritative gemological certificates to uphold client trust.',
        providedServices: [
          'Calibrated parcels and matched pairs for fine earrings and suites',
          'GPA Lab Reports and official GIA / IGI / GRS certification coordination',
          'Bespoke design support and insured international boutique dispatch',
        ],
      },
      'ind-collectors-investors': {
        name: 'Collectors & Investment Gemstones',
        shortDescription:
          'Rare untreated gemstones (Kerman Demantoid, Colombian Emerald, Ruby), natural pearls, and museum mineral specimens.',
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
    > = {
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
        scopeAndConditions: 'Ideal for high-value faceted gemstones, diamonds, and natural pearls.',
        faqs: [
          {
            q: 'How long do international GIA or GRS reports take?',
            a: 'Depending on the lab and geographic origin request, turnaround is typically 10–21 business days including insured transit.',
          },
        ],
      },
      'srv-gpa-reports': {
        name: 'Iranian Gemological Reports (GPA Reports)',
        shortSummary:
          'Spectroscopic identification, treatment detection, and official GPA Lab certification with security hologram and QR online lookup.',
        processSteps: [
          'Intake of loose gemstone or mounted fine jewelry at GPA Lab',
          'Non-destructive optical, microscopic, and FTIR spectroscopic testing',
          'Dual verification by senior gemologists',
          'Issuance of laminated security certificate with digital QR verification',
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
    if (art.id === 'art-304-vs-316') {
      return {
        ...art,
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
            heading: '2. Non-Destructive FTIR Testing at GPA Lab',
            body: 'Using FTIR spectroscopy and microscopic inspection, any polymer impregnation or artificial dye enhancement is accurately detected and disclosed prior to certification.',
          },
        ],
      };
    }
    return {
      ...art,
      title: 'International Reports (GIA / IGI / GRS) vs. GPA Gemological Reports',
      summary:
        'How to choose the right gemological report for colored gemstones, natural pearls, and fine jewelry, and how to verify digital authenticity codes.',
      readingTime: '4 min read',
      authorUnit: 'GPA Gemology Education Unit',
      publishedAt: '2026-11-05',
      contentSections: [
        {
          heading: '1. When to Choose GIA, IGI, or GRS Reports',
          body: 'For rare investment-grade gemstones exported internationally (such as Emeralds, Rubies, and >2ct Demantoids), GIA, GRS, or IGI certificates provide universal market recognition.',
        },
        {
          heading: '2. Advantages of Official GPA Reports',
          body: 'GPA Reports combine rapid turnaround, rigorous laboratory testing, and QR digital lookup—ideal for jewelry galleries, Nishapur cabochons, and bespoke collections.',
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
    > = {
      'hub-tehran': {
        name: 'Tehran Central Vault & GPA Gemological Lab',
        roleTitle: 'Headquarters, Private Viewing Salon & Certification Lab',
        coveredCities: 'Tehran with insured nationwide & international dispatch',
        activeServices: ['Private Collection Viewing', 'Official GPA Lab Reports', 'GIA / IGI / GRS Coordination'],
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
    const enProd = PRODUCT_EN_MAP[item.productId];
    return {
      ...item,
      productName: enProd ? enProd.name : item.productName,
      requestedQuantity: item.requestedQuantity
        .replace(/۰/g, '0')
        .replace(/۱/g, '1')
        .replace(/۲/g, '2')
        .replace(/۵/g, '5'),
      unit: item.unit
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
