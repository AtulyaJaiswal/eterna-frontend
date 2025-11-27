"use client";

import { memo, useEffect, useState } from "react";
import Image from "next/image";
import { Token, PriceUpdate } from "@/types/token";
import { formatPrice, formatNumber, formatPercentage, formatTimeAgo, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  TrendingUp,
  TrendingDown,
  Star,
  ExternalLink,
  Info,
  BarChart3,
  Users,
  Droplet,
  Clock,
  Shield,
  Flame,
} from "lucide-react";

interface TokenRowProps {
  token: Token;
  priceUpdate?: PriceUpdate;
  viewMode: "list" | "grid";
}

export const TokenRow = memo(function TokenRow({
  token,
  priceUpdate,
  viewMode,
}: TokenRowProps) {
  const [priceAnimation, setPriceAnimation] = useState<"up" | "down" | null>(null);
  const [displayPrice, setDisplayPrice] = useState(token.price);
  const [displayChange, setDisplayChange] = useState(token.priceChange24h);

  useEffect(() => {
    if (priceUpdate) {
      const isUp = priceUpdate.price > displayPrice;
      setPriceAnimation(isUp ? "up" : "down");
      setDisplayPrice(priceUpdate.price);
      setDisplayChange(priceUpdate.priceChange24h);

      const timer = setTimeout(() => {
        setPriceAnimation(null);
      }, 600);

      return () => clearTimeout(timer);
    }
  }, [priceUpdate, displayPrice]);

  const isPositiveChange = displayChange >= 0;

  if (viewMode === "grid") {
    return (
      <div className="group relative rounded-lg border border-border bg-card p-4 hover:border-primary/50 transition-all duration-200 hover:shadow-lg">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Image
                src={token.logo}
                alt={token.name}
                width={40}
                height={40}
                className="rounded-full"
              />
              {token.verified && (
                <Shield className="absolute -bottom-1 -right-1 h-4 w-4 text-primary bg-background rounded-full p-0.5" />
              )}
            </div>
            <div>
              <h3 className="font-semibold text-sm">{token.name}</h3>
              <p className="text-xs text-muted-foreground">{token.symbol}</p>
            </div>
          </div>
          {token.trending && (
            <Badge variant="destructive" className="text-xs">
              <Flame className="h-3 w-3 mr-1" />
              Hot
            </Badge>
          )}
        </div>

        <div className="space-y-2">
          <div
            className={cn(
              "text-lg font-bold price-transition",
              priceAnimation === "up" && "animate-priceUp",
              priceAnimation === "down" && "animate-priceDown"
            )}
          >
            {formatPrice(displayPrice)}
          </div>

          <div className="flex items-center gap-2">
            {isPositiveChange ? (
              <TrendingUp className="h-4 w-4 text-success" />
            ) : (
              <TrendingDown className="h-4 w-4 text-destructive" />
            )}
            <span
              className={cn(
                "text-sm font-medium",
                isPositiveChange ? "text-success" : "text-destructive"
              )}
            >
              {formatPercentage(displayChange)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <p className="text-muted-foreground">Volume</p>
              <p className="font-medium">${formatNumber(token.volume24h)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">MCap</p>
              <p className="font-medium">${formatNumber(token.marketCap)}</p>
            </div>
          </div>

          <TokenDetailsDialog token={token} />
        </div>
      </div>
    );
  }

  return (
    <div className="group grid grid-cols-12 gap-4 px-4 py-3 rounded-lg hover:bg-secondary/50 transition-colors duration-150 items-center">
      {/* Token Info */}
      <div className="col-span-3 flex items-center gap-3">
        <div className="relative">
          <Image
            src={token.logo}
            alt={token.name}
            width={40}
            height={40}
            className="rounded-full"
          />
          {token.verified && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Shield className="absolute -bottom-1 -right-1 h-4 w-4 text-primary bg-background rounded-full p-0.5" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Verified Contract</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold truncate">{token.name}</h3>
            {token.trending && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Flame className="h-4 w-4 text-destructive flex-shrink-0" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Trending Token</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
          <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground">{token.symbol}</p>
            <Badge variant="outline" className="text-xs">
              {token.chain}
            </Badge>
          </div>
        </div>
      </div>

      {/* Price */}
      <div className="col-span-2 text-right">
        <div
          className={cn(
            "font-semibold price-transition",
            priceAnimation === "up" && "animate-priceUp",
            priceAnimation === "down" && "animate-priceDown"
          )}
        >
          {formatPrice(displayPrice)}
        </div>
      </div>

      {/* 24h Change */}
      <div className="col-span-2 text-right">
        <div className="flex items-center justify-end gap-1">
          {isPositiveChange ? (
            <TrendingUp className="h-4 w-4 text-success" />
          ) : (
            <TrendingDown className="h-4 w-4 text-destructive" />
          )}
          <span
            className={cn(
              "font-medium",
              isPositiveChange ? "text-success" : "text-destructive"
            )}
          >
            {formatPercentage(displayChange)}
          </span>
        </div>
      </div>

      {/* Volume */}
      <div className="col-span-2 text-right">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="font-medium cursor-help">
                ${formatNumber(token.volume24h)}
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>24h Trading Volume</p>
              <p className="text-xs text-muted-foreground">
                ${token.volume24h.toLocaleString()}
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Market Cap */}
      <div className="col-span-2 text-right">
        <Popover>
          <PopoverTrigger asChild>
            <div className="font-medium cursor-pointer hover:text-primary transition-colors">
              ${formatNumber(token.marketCap)}
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-64">
            <div className="space-y-2">
              <h4 className="font-semibold">Market Statistics</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Market Cap:</span>
                  <span className="font-medium">
                    ${token.marketCap.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Liquidity:</span>
                  <span className="font-medium">
                    ${token.liquidity.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Holders:</span>
                  <span className="font-medium">
                    {token.holders.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Age:</span>
                  <span className="font-medium">{formatTimeAgo(token.age)}</span>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Actions */}
      <div className="col-span-1 flex items-center justify-end gap-1">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Star className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Add to Watchlist</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TokenDetailsDialog token={token} />

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <ExternalLink className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>View on Explorer</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
});

function TokenDetailsDialog({ token }: { token: Token }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Info className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Image
              src={token.logo}
              alt={token.name}
              width={32}
              height={32}
              className="rounded-full"
            />
            <div>
              <div className="flex items-center gap-2">
                {token.name}
                {token.verified && (
                  <Shield className="h-4 w-4 text-primary" />
                )}
              </div>
              <div className="text-sm font-normal text-muted-foreground">
                {token.symbol} • {token.chain}
              </div>
            </div>
          </DialogTitle>
          <DialogDescription>
            Detailed information about {token.name}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Price:</span>
              <span className="font-semibold">{formatPrice(token.price)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">24h Change:</span>
              <span
                className={cn(
                  "font-semibold",
                  token.priceChange24h >= 0 ? "text-success" : "text-destructive"
                )}
              >
                {formatPercentage(token.priceChange24h)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Volume 24h:</span>
              <span className="font-semibold">
                ${formatNumber(token.volume24h)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Market Cap:</span>
              <span className="font-semibold">
                ${formatNumber(token.marketCap)}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Droplet className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Liquidity:</span>
              <span className="font-semibold">
                ${formatNumber(token.liquidity)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Holders:</span>
              <span className="font-semibold">
                {token.holders.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Age:</span>
              <span className="font-semibold">{formatTimeAgo(token.age)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Status:</span>
              <Badge variant={token.verified ? "success" : "outline"}>
                {token.verified ? "Verified" : "Unverified"}
              </Badge>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="text-sm font-semibold">Contract Address</h4>
          <div className="flex items-center gap-2 p-2 rounded-md bg-secondary text-xs font-mono">
            <span className="flex-1 truncate">{token.contractAddress}</span>
            <Button variant="ghost" size="sm" className="h-6">
              Copy
            </Button>
          </div>
        </div>

        <div className="flex gap-2">
          <Button className="flex-1">
            <ExternalLink className="mr-2 h-4 w-4" />
            View on Explorer
          </Button>
          <Button variant="outline" className="flex-1">
            <Star className="mr-2 h-4 w-4" />
            Add to Watchlist
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
