import { Token, PriceUpdate } from "@/types/token";
import { generatePriceUpdate } from "./mockData";

type PriceUpdateCallback = (update: PriceUpdate) => void;

export class MockWebSocket {
  private tokens: Token[] = [];
  private callbacks: Set<PriceUpdateCallback> = new Set();
  private intervalId: NodeJS.Timeout | null = null;
  private isConnected: boolean = false;

  connect(tokens: Token[]) {
    if (this.isConnected) return;
    
    this.tokens = tokens;
    this.isConnected = true;
    
    // Emit price updates every 2-5 seconds for random tokens
    this.intervalId = setInterval(() => {
      if (this.tokens.length === 0) return;
      
      // Update 1-3 random tokens
      const updateCount = Math.floor(Math.random() * 3) + 1;
      const tokensToUpdate = this.getRandomTokens(updateCount);
      
      tokensToUpdate.forEach((token) => {
        const update = generatePriceUpdate(token);
        this.callbacks.forEach((callback) => callback(update));
        
        // Update local token reference
        const tokenIndex = this.tokens.findIndex((t) => t.id === token.id);
        if (tokenIndex !== -1) {
          this.tokens[tokenIndex].price = update.price;
          this.tokens[tokenIndex].priceChange24h = update.priceChange24h;
          this.tokens[tokenIndex].volume24h = update.volume24h;
        }
      });
    }, Math.random() * 3000 + 2000); // 2-5 seconds
  }

  disconnect() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isConnected = false;
    this.callbacks.clear();
  }

  subscribe(callback: PriceUpdateCallback) {
    this.callbacks.add(callback);
    
    return () => {
      this.callbacks.delete(callback);
    };
  }

  updateTokens(tokens: Token[]) {
    this.tokens = tokens;
  }

  private getRandomTokens(count: number): Token[] {
    const shuffled = [...this.tokens].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, shuffled.length));
  }
}

// Singleton instance
export const mockWebSocket = new MockWebSocket();
