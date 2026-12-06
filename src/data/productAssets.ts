import type { ImageAssetSource } from '../types';

export const PRODUCT_ASSETS: Record<
  | 'viratSignedTee'
  | 'birthdayGift'
  | 'streetTee'
  | 'bomberJacket'
  | 'linenTrousers'
  | 'headphones'
  | 'earbuds'
  | 'smartwatch'
  | 'brassLamp'
  | 'ceramicCarafe'
  | 'igCreatorReel'
  | 'igUnboxingHaul'
  | 'igStudioFlatlay',
  ImageAssetSource
> = {
  viratSignedTee: require('../assets/products/virat_signed_tee.jpg'),
  birthdayGift: require('../assets/products/birthday_gift.jpg'),
  streetTee: require('../assets/products/street_tee.jpg'),
  bomberJacket: require('../assets/products/bomber_jacket.jpg'),
  linenTrousers: require('../assets/products/linen_trousers.jpg'),
  headphones: require('../assets/products/headphones.jpg'),
  earbuds: require('../assets/products/earbuds.jpg'),
  smartwatch: require('../assets/products/smartwatch.jpg'),
  brassLamp: require('../assets/products/brass_lamp.jpg'),
  ceramicCarafe: require('../assets/products/ceramic_carafe.jpg'),
  igCreatorReel: require('../assets/products/ig_creator_reel.jpg'),
  igUnboxingHaul: require('../assets/products/ig_unboxing_haul.jpg'),
  igStudioFlatlay: require('../assets/products/ig_studio_flatlay.jpg'),
};
