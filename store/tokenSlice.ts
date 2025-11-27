import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  Token,
  TokenFilters,
  TokenTableState,
  SortField,
  SortDirection,
  PriceUpdate,
} from "@/types/token";

const initialState: TokenTableState = {
  tokens: [],
  filters: {
    status: "all",
  },
  sortField: "volume24h",
  sortDirection: "desc",
  isLoading: false,
  error: null,
  priceUpdates: new Map(),
};

const tokenSlice = createSlice({
  name: "tokens",
  initialState,
  reducers: {
    setTokens: (state, action: PayloadAction<Token[]>) => {
      state.tokens = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    setFilters: (state, action: PayloadAction<Partial<TokenFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setSorting: (
      state,
      action: PayloadAction<{ field: SortField; direction: SortDirection }>
    ) => {
      state.sortField = action.payload.field;
      state.sortDirection = action.payload.direction;
    },
    updatePrice: (state, action: PayloadAction<PriceUpdate>) => {
      const update = action.payload;
      const token = state.tokens.find((t) => t.id === update.tokenId);
      if (token) {
        token.price = update.price;
        token.priceChange24h = update.priceChange24h;
        token.volume24h = update.volume24h;
      }
      state.priceUpdates.set(update.tokenId, update);
    },
    clearPriceUpdate: (state, action: PayloadAction<string>) => {
      state.priceUpdates.delete(action.payload);
    },
  },
});

export const {
  setTokens,
  setLoading,
  setError,
  setFilters,
  setSorting,
  updatePrice,
  clearPriceUpdate,
} = tokenSlice.actions;

export default tokenSlice.reducer;
