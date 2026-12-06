import type { Celebrity } from '../types';
import { PRODUCT_ASSETS } from './productAssets';

export const CELEBRITIES: Celebrity[] = [
  {
    id: 'celeb-virat',
    name: 'Virat Kohli',
    tagline: 'Cricket icon • Signed Collector Series #18',
    specialty: 'Signed #18 T-Shirt',
    avatarUrl: PRODUCT_ASSETS.viratSignedTee,
    signedReward: {
      id: 'rew-signed-virat',
      kind: 'ITEM',
      title: 'Signed #18 Match-Edition T-Shirt by Virat Kohli',
      imageUrl: PRODUCT_ASSETS.viratSignedTee,
      value: 2999,
    },
  },
  {
    id: 'celeb-dhoni',
    name: 'MS Dhoni',
    tagline: 'Championship captain • Signed Collector Series #7',
    specialty: 'Signed #7 T-Shirt',
    avatarUrl: PRODUCT_ASSETS.viratSignedTee,
    signedReward: {
      id: 'rew-signed-dhoni',
      kind: 'ITEM',
      title: 'Signed #7 Captain-Edition T-Shirt by MS Dhoni',
      imageUrl: PRODUCT_ASSETS.viratSignedTee,
      value: 2999,
    },
  },
];

export function getCelebrityById(celebrityId: string | null): Celebrity {
  return (
    CELEBRITIES.find(celeb => celeb.id === celebrityId) ?? CELEBRITIES[0]
  );
}
