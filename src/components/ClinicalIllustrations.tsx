import React from 'react';

import imgWaterBottle from '../assets/images/mk_water_bottle_1796653312264.jpg';
import imgAlkalinePack from '../assets/images/mk_alkaline_pack_1796653382097.jpg';
import imgWater19l from '../assets/images/mk_water_19l_1796653357113.jpg';
import imgMemeBottle from '../assets/images/mk_meme_bottle_1796653358547.jpg';
import imgFitSandwich from '../assets/images/mk_fit_sandwich_1796653305142.jpg';
import imgProteinBar from '../assets/images/mk_protein_bar_1796653306913.jpg';
import imgDarkChocolate from '../assets/images/mk_dark_chocolate_1796653357322.jpg';
import imgWheyProtein from '../assets/images/mk_whey_protein_1796653306424.jpg';
import imgElectrolytes from '../assets/images/mk_electrolytes_1796653381864.jpg';
import imgSmartBottle from '../assets/images/mk_smart_bottle_1796653357656.jpg';

export type StudioProductArt =
  | 'bottle_19l'
  | 'alpine_water'
  | 'alkaline_pack'
  | 'sub_home'
  | 'meme_bottle'
  | 'protein_bar'
  | 'mk_sandwich'
  | 'fit_chocolate'
  | 'whey_protein'
  | 'electrolytes'
  | 'smartwatch'
  | 'thermo_bottle';

export const PRODUCT_PHOTO_MAP: Record<StudioProductArt, string> = {
  bottle_19l: imgWater19l,
  alpine_water: imgWaterBottle,
  alkaline_pack: imgAlkalinePack,
  sub_home: imgWater19l,
  meme_bottle: imgMemeBottle,
  protein_bar: imgProteinBar,
  mk_sandwich: imgFitSandwich,
  fit_chocolate: imgDarkChocolate,
  whey_protein: imgWheyProtein,
  electrolytes: imgElectrolytes,
  smartwatch: imgSmartBottle,
  thermo_bottle: imgSmartBottle
};

export const PRODUCT_PHOTO_ALT: Record<StudioProductArt, string> = {
  bottle_19l: 'Woda źródlana MTC 19L butla',
  alpine_water: 'Woda mineralna MTC MK pH 9.5 500 ml',
  alkaline_pack: 'Zgrzewka wody alkalicznej MTC pH 9.5 6×1.5L',
  sub_home: 'Abonament dostaw wody MTC do domu',
  meme_bottle: 'Zestaw wody z mem-etykietą i kodem QR kaucji',
  protein_bar: 'Baton proteinowy MK 25g białka',
  mk_sandwich: 'Śniadaniowa bułka Fit MK z awokado i mozzarellą',
  fit_chocolate: 'Czekolada funkcjonalna MK 75% z magnezem',
  whey_protein: 'Odżywka białkowa MTC ISO 900g',
  electrolytes: 'Elektrolity i izotonik musujący MK',
  smartwatch: 'Akcesorium sportowe MTC Smart',
  thermo_bottle: 'Bidon termiczny MTC Smart 750 ml'
};

export function resolveProductImage(src?: string, fallbackArt: StudioProductArt = 'alpine_water'): string {
  if (!src) return PRODUCT_PHOTO_MAP[fallbackArt];
  if (src.startsWith('art:')) {
    const key = src.slice(4) as StudioProductArt;
    return PRODUCT_PHOTO_MAP[key] || PRODUCT_PHOTO_MAP[fallbackArt];
  }
  return src;
}

export const ProductStudioThumb: React.FC<{
  art: StudioProductArt;
  className?: string;
  alt?: string;
}> = ({ art, className = 'w-full h-full object-cover', alt }) => {
  const src = PRODUCT_PHOTO_MAP[art] || imgWaterBottle;
  return (
    <img
      src={src}
      alt={alt || PRODUCT_PHOTO_ALT[art]}
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
};
