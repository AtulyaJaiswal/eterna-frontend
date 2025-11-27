import { Token, TokenStatus } from "@/types/token";
import { generateMockPriceHistory } from "./utils";

const tokenNames = [
  "SolanaMax", "EthereumPro", "CardanoPlus", "PolkaDot2.0", "AvalancheX",
  "ChainlinkPro", "UniswapV4", "AaveMax", "CompoundPlus", "MakerDAO2.0",
  "SushiSwapX", "PancakeV3", "CurveFinance", "BalancerPro", "YearnMax",
  "SynthetixPlus", "RenProtocol", "BancorV3", "KyberSwap", "1inchPro",
  "AlpacaFinance", "VenusProtocol", "CreamFinance", "IronBank", "AlchemixDAO",
  "ConvexFinance", "FraxShare", "LiquityUSD", "ReflexerRAI", "OlympusDAO",
  "KlimaDAO", "WonderlandTIME", "InvictusDAO", "RedactedCartel", "TokemakTOKE",
  "RibbonFinance", "DopexOptions", "JonesDAO", "GainsNetwork", "GMXProtocol",
  "dYdXPerpetual", "PerpProtocol", "MUXProtocol", "LevelFinance", "VelaExchange",
  "ApolloDEX", "ZyberSwap", "CamelotDEX", "TraderJoeV2", "PlatypusFinance"
];

const symbols = [
  "SMAX", "EPRO", "CPLUS", "DOT2", "AVAX", "LINK", "UNI4", "AMAX", "COMP", "MKR2",
  "SUSHI", "CAKE3", "CRV", "BAL", "YMAX", "SNX", "REN", "BNT3", "KNC", "1INCH",
  "ALPACA", "XVS", "CREAM", "IB", "ALCX", "CVX", "FXS", "LQTY", "RAI", "OHM",
  "KLIMA", "TIME", "INV", "BTRFLY", "TOKE", "RBN", "DPX", "JONES", "GNS", "GMX",
  "DYDX", "PERP", "MUX", "LVL", "VELA", "APO", "ZYB", "GRAIL", "JOE2", "PTP"
];

const chains = ["Solana", "Ethereum", "BSC", "Polygon", "Avalanche", "Arbitrum", "Optimism"];

function randomFromArray<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateRandomToken(index: number, status: TokenStatus): Token {
  const basePrice = Math.random() * 100;
  const price = basePrice * (Math.random() * 2 + 0.5);
  const priceChange = (Math.random() - 0.5) * 40; // -20% to +20%
  const volume = Math.random() * 10_000_000;
  const marketCap = price * (Math.random() * 100_000_000);
  
  return {
    id: `token-${status}-${index}`,
    name: tokenNames[index % tokenNames.length],
    symbol: symbols[index % symbols.length],
    logo: `https://api.dicebear.com/7.x/shapes/svg?seed=${symbols[index % symbols.length]}`,
    price,
    priceChange24h: priceChange,
    volume24h: volume,
    marketCap,
    liquidity: marketCap * (Math.random() * 0.3 + 0.1),
    holders: Math.floor(Math.random() * 50000) + 100,
    age: Math.random() * 720, // 0-30 days in hours
    status,
    chain: randomFromArray(chains),
    contractAddress: `0x${Math.random().toString(16).substring(2, 42)}`,
    verified: Math.random() > 0.3,
    trending: Math.random() > 0.7,
    priceHistory: generateMockPriceHistory(price, 24),
  };
}

export function generateMockTokens(): Token[] {
  const tokens: Token[] = [];
  
  // Generate 20 new pairs
  for (let i = 0; i < 20; i++) {
    tokens.push(generateRandomToken(i, "new"));
  }
  
  // Generate 15 final stretch tokens
  for (let i = 0; i < 15; i++) {
    tokens.push(generateRandomToken(i + 20, "final-stretch"));
  }
  
  // Generate 10 migrated tokens
  for (let i = 0; i < 10; i++) {
    tokens.push(generateRandomToken(i + 35, "migrated"));
  }
  
  return tokens;
}

export function generatePriceUpdate(token: Token) {
  const priceChange = (Math.random() - 0.5) * 0.02; // ±1% change
  const newPrice = token.price * (1 + priceChange);
  const volumeChange = (Math.random() - 0.5) * 0.1;
  const newVolume = token.volume24h * (1 + volumeChange);
  
  return {
    tokenId: token.id,
    price: newPrice,
    priceChange24h: token.priceChange24h + priceChange * 100,
    volume24h: newVolume,
    timestamp: Date.now(),
  };
}
