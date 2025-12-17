import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  ReactNode,
} from 'react';
import type {
  User,
  MarketWithForecasts,
  Forecast,
} from './shared/types';
import { MARKET_LIFETIME_MS } from './shared/types';

type AppStateContextValue = {
  user: User;
  markets: MarketWithForecasts[];
  createDecision: (question: string) => void;
  submitForecast: (marketId: string, probability: number) => void;
};

const INITIAL_CREDITS = 5;

const AppStateContext = createContext<AppStateContextValue | undefined>(undefined);

// Mock current user for local state only.
const initialUser: User = {
  id: 'user-demo',
  displayName: 'You',
  forecastCredits: INITIAL_CREDITS,
  createdAt: new Date().toISOString(),
};

const otherUserIds = ['user-alex', 'user-sam', 'user-jordan'];

function createId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function withExpiry(base: Date): { createdAt: string; expiresAt: string } {
  const createdAt = base.toISOString();
  const expiresAt = new Date(base.getTime() + MARKET_LIFETIME_MS).toISOString();
  return { createdAt, expiresAt };
}

function createMarket(
  question: string,
  creatorId: string,
  createdAt: Date
): MarketWithForecasts {
  const timestamps = withExpiry(createdAt);
  return {
    id: createId(),
    creatorId,
    question,
    createdAt: timestamps.createdAt,
    expiresAt: timestamps.expiresAt,
    forecasts: [],
  };
}

function createInitialMarkets(currentUserId: string): MarketWithForecasts[] {
  const now = new Date();
  return [
    createMarket(
      'Will you complete your top priority task in the next 24 hours?',
      otherUserIds[0],
      now
    ),
    createMarket(
      'Will you go for a 20-minute walk in the next 24 hours?',
      otherUserIds[1],
      now
    ),
    createMarket(
      'Will you spend at least 30 minutes learning something new today?',
      otherUserIds[2],
      now
    ),
    createMarket(
      'Will you have an uninterrupted 2-hour focus block in the next 24 hours?',
      currentUserId,
      now
    ),
  ];
}

export const AppStateProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User>(initialUser);
  const [markets, setMarkets] = useState<MarketWithForecasts[]>(() =>
    createInitialMarkets(initialUser.id)
  );

  const createDecision = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;

    // Require at least 5 credits to create a decision.
    if (user.forecastCredits < 5) {
      return;
    }

    const now = new Date();

    const userDecision = createMarket(trimmed, user.id, now);

    // Three placeholder demo decisions (created by other users).
    const placeholderQuestions = [
      'Will you be in bed before your target bedtime tonight?',
      'Will your inbox reach zero unread messages in the next 24 hours?',
      'Will you share an update about your day with someone in the next 24 hours?',
    ];

    const placeholderMarkets = placeholderQuestions.map((q, index) =>
      createMarket(q, otherUserIds[index % otherUserIds.length], now)
    );

    setMarkets((prev) => [userDecision, ...placeholderMarkets, ...prev]);
    setUser((prev) => ({
      ...prev,
      forecastCredits: prev.forecastCredits - 5,
    }));
  };

  const submitForecast = (marketId: string, probability: number) => {
    setMarkets((prevMarkets) => {
      const index = prevMarkets.findIndex((m) => m.id === marketId);
      if (index === -1) return prevMarkets;

      const market = prevMarkets[index];
      const now = new Date();

      const expiresAt = new Date(market.expiresAt);
      const isExpired = expiresAt.getTime() <= now.getTime();

      const alreadyForecasted = market.forecasts.some((f) => f.userId === user.id);

      if (isExpired || alreadyForecasted) {
        return prevMarkets;
      }

      const forecast: Forecast = {
        id: createId(),
        marketId: market.id,
        userId: user.id,
        probability: Math.round(probability),
        createdAt: now.toISOString(),
      };

      const updatedMarket: MarketWithForecasts = {
        ...market,
        forecasts: [...market.forecasts, forecast],
      };

      const updatedMarkets = [...prevMarkets];
      updatedMarkets[index] = updatedMarket;

      // +1 credit per forecast.
      setUser((prevUser) => ({
        ...prevUser,
        forecastCredits: prevUser.forecastCredits + 1,
      }));

      return updatedMarkets;
    });
  };

  const value = useMemo(
    () => ({
      user,
      markets,
      createDecision,
      submitForecast,
    }),
    [user, markets]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
};

export const useAppState = (): AppStateContextValue => {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return ctx;
};


