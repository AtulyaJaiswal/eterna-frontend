export type TokenStatus = "new" | "final-stretch" | "migrated";

export type SortField =
  | "name"
  | "price"
  | "priceChange24h"
  | "volume24h"
  | "marketCap"
  | "liquidity"
  | "holders"
  | "age";

export type SortDirection = "asc" | "desc";

export interface Token {
  id: string;
  name: string;
  symbol: string;
  logo: string;
  price: number;
  priceChange24h: number;
  volume24h: number;
  marketCap: number;
  liquidity: number;
  holders: number;
  age: number; // in hours
  status: TokenStatus;
  chain: string;
  contractAddress: string;
  verified: boolean;
  trending: boolean;
  priceHistory: number[]; // last 24 data points for sparkline
}

export interface PriceUpdate {
  tokenId: string;
  price: number;
  priceChange24h: number;
  volume24h: number;
  timestamp: number;
}

export interface TokenFilters {
  status: TokenStatus | "all";
  minPrice?: number;
  maxPrice?: number;
  minVolume?: number;
  minMarketCap?: number;
  verified?: boolean;
  trending?: boolean;
  searchQuery?: string;
}

export interface TokenTableState {
  tokens: Token[];
  filters: TokenFilters;
  sortField: SortField;
  sortDirection: SortDirection;
  isLoading: boolean;
  error: string | null;
  priceUpdates: Map<string, PriceUpdate>;
}
