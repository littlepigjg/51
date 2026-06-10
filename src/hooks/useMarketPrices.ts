import { useCallback } from 'react';
import type { GameState } from '../types/game';
import { PLANETS } from '../data/planets';
import {
  generatePlanetPrices,
  refreshPlanetPrices,
} from '../utils/priceEngine';

export type PriceRefreshScope = 'all' | 'others' | string[];

export interface UseMarketPricesResult {
  generateInitialPrices: () => Record<string, Record<string, number>>;
  refreshPrices: (
    current: Record<string, Record<string, number>>,
    scope: PriceRefreshScope,
    currentPlanetId?: string
  ) => Record<string, Record<string, number>>;
  refreshPricesOnLoad: (state: GameState) => GameState;
  simulatePriceDrift: (
    current: Record<string, Record<string, number>>,
    driftFactor?: number
  ) => Record<string, Record<string, number>>;
}

export function useMarketPrices(): UseMarketPricesResult {
  const generateInitialPrices = useCallback(() => generatePlanetPrices(), []);

  const refreshPrices = useCallback(
    (
      current: Record<string, Record<string, number>>,
      scope: PriceRefreshScope,
      currentPlanetId?: string
    ): Record<string, Record<string, number>> => {
      let ids: string[];
      if (scope === 'all') {
        ids = PLANETS.map((p) => p.id);
      } else if (scope === 'others') {
        ids = PLANETS.filter((p) => p.id !== currentPlanetId).map((p) => p.id);
      } else {
        ids = scope;
      }
      return refreshPlanetPrices(current, ids);
    },
    []
  );

  const refreshPricesOnLoad = useCallback((state: GameState): GameState => {
    return {
      ...state,
      planetPrices: generatePlanetPrices(),
    };
  }, []);

  const simulatePriceDrift = useCallback(
    (
      current: Record<string, Record<string, number>>,
      driftFactor: number = 0.15
    ): Record<string, Record<string, number>> => {
      const result: Record<string, Record<string, number>> = {};
      for (const [planetId, goods] of Object.entries(current)) {
        result[planetId] = {};
        for (const [goodId, price] of Object.entries(goods)) {
          const drift = 1 + (Math.random() - 0.5) * 2 * driftFactor;
          result[planetId][goodId] = Math.max(1, Math.round(price * drift));
        }
      }
      return result;
    },
    []
  );

  return {
    generateInitialPrices,
    refreshPrices,
    refreshPricesOnLoad,
    simulatePriceDrift,
  };
}
