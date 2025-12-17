// Shared domain types for MicroMarkets (app + backend).

export type UserId = string;
export type MarketId = string;
export type ForecastId = string;

// Fixed 24-hour lifetime for each decision.
export const HOURS_PER_MARKET = 24;
export const MARKET_LIFETIME_MS = HOURS_PER_MARKET * 60 * 60 * 1000;

export interface User {
  id: UserId;
  displayName: string;
  // Non-monetary points used inside the app.
  forecastCredits: number;
  createdAt: string; // ISO timestamp
}

export interface Market {
  id: MarketId;
  creatorId: UserId;
  question: string;
  createdAt: string; // ISO timestamp
  expiresAt: string; // ISO timestamp, createdAt + 24h
}

export interface Forecast {
  id: ForecastId;
  marketId: MarketId;
  userId: UserId;
  probability: number; // 0–100
  createdAt: string; // ISO timestamp
}

// In-app convenience type where forecasts are attached to each market.
export interface MarketWithForecasts extends Market {
  forecasts: Forecast[];
}


