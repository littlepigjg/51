import { GOODS } from '../data/goods';
import { PLANETS } from '../data/planets';
import type { PlanetType } from '../types/game';

const planetTypeMultiplier: Record<PlanetType, Record<string, number>> = {
  home: { food: 1.3, luxury: 1.5, weapons: 1.2, medicine: 1.1, ore: 0.9, crystal: 0.95 },
  resource: { ore: 0.6, crystal: 0.7, food: 1.4, luxury: 1.6, medicine: 1.3, weapons: 1.3 },
  industrial: { ore: 1.5, crystal: 1.3, weapons: 0.7, food: 1.2, luxury: 1.2, medicine: 1.0 },
  trade: { ore: 1.0, crystal: 1.0, weapons: 1.0, food: 1.0, luxury: 0.85, medicine: 0.9 },
};

export const generatePrice = (
  goodId: string,
  planetType: PlanetType,
  baseMultiplier: number = 1
): number => {
  const good = GOODS.find((g) => g.id === goodId);
  if (!good) return 0;

  const typeMult = planetTypeMultiplier[planetType]?.[goodId] ?? 1;
  const randomMult = 1 + (Math.random() - 0.5) * good.volatility * 2;

  return Math.max(1, Math.round(good.basePrice * typeMult * randomMult * baseMultiplier));
};

export const generatePlanetPrices = (): Record<string, Record<string, number>> => {
  const result: Record<string, Record<string, number>> = {};

  for (const planet of PLANETS) {
    result[planet.id] = {};
    for (const good of GOODS) {
      result[planet.id][good.id] = generatePrice(good.id, planet.type);
    }
  }

  return result;
};

export const refreshPlanetPrices = (
  existing: Record<string, Record<string, number>>,
  planetIdsToRefresh: string[]
): Record<string, Record<string, number>> => {
  const result = { ...existing };
  for (const pid of planetIdsToRefresh) {
    const planet = PLANETS.find((p) => p.id === pid);
    if (!planet) continue;
    result[pid] = {};
    for (const good of GOODS) {
      result[pid][good.id] = generatePrice(good.id, planet.type);
    }
  }
  return result;
};

export const formatPrice = (price: number): string => {
  return `₵ ${price.toLocaleString()}`;
};
