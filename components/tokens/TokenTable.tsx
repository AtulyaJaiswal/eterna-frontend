"use client";

import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import { TokenRow } from "./TokenRow";
import { TokenStatus, SortField, SortDirection } from "@/types/token";
import { TableSkeleton } from "@/components/shared/LoadingStates";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TokenTableProps {
  status: TokenStatus;
  viewMode: "list" | "grid";
}

export function TokenTable({ status, viewMode }: TokenTableProps) {
  const { tokens, isLoading, priceUpdates } = useSelector(
    (state: RootState) => state.tokens
  );
  const [sortField, setSortField] = useState<SortField>("volume24h");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const filteredTokens = useMemo(() => {
    return tokens.filter((token) => token.status === status);
  }, [tokens, status]);

  const sortedTokens = useMemo(() => {
    const sorted = [...filteredTokens].sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      if (typeof aValue === "string") {
        return sortDirection === "asc"
          ? aValue.localeCompare(bValue as string)
          : (bValue as string).localeCompare(aValue);
      }

      return sortDirection === "asc"
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number);
    });

    return sorted;
  }, [filteredTokens, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-4 w-4 opacity-50" />;
    }
    return sortDirection === "asc" ? (
      <ArrowUp className="h-4 w-4" />
    ) : (
      <ArrowDown className="h-4 w-4" />
    );
  };

  if (isLoading) {
    return <TableSkeleton />;
  }

  if (sortedTokens.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-muted-foreground">
        No tokens found
      </div>
    );
  }

  if (viewMode === "grid") {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {sortedTokens.map((token) => (
          <TokenRow
            key={token.id}
            token={token}
            priceUpdate={priceUpdates.get(token.id)}
            viewMode="grid"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Table Header */}
      <div className="grid grid-cols-12 gap-4 px-4 py-3 text-sm font-medium text-muted-foreground border-b border-border">
        <div className="col-span-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSort("name")}
            className="h-auto p-0 hover:bg-transparent"
          >
            Token
            <SortIcon field="name" />
          </Button>
        </div>
        <div className="col-span-2 text-right">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSort("price")}
            className="h-auto p-0 hover:bg-transparent"
          >
            Price
            <SortIcon field="price" />
          </Button>
        </div>
        <div className="col-span-2 text-right">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSort("priceChange24h")}
            className="h-auto p-0 hover:bg-transparent"
          >
            24h Change
            <SortIcon field="priceChange24h" />
          </Button>
        </div>
        <div className="col-span-2 text-right">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSort("volume24h")}
            className="h-auto p-0 hover:bg-transparent"
          >
            Volume
            <SortIcon field="volume24h" />
          </Button>
        </div>
        <div className="col-span-2 text-right">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSort("marketCap")}
            className="h-auto p-0 hover:bg-transparent"
          >
            Market Cap
            <SortIcon field="marketCap" />
          </Button>
        </div>
        <div className="col-span-1 text-right">Actions</div>
      </div>

      {/* Table Rows */}
      <div className="space-y-1">
        {sortedTokens.map((token) => (
          <TokenRow
            key={token.id}
            token={token}
            priceUpdate={priceUpdates.get(token.id)}
            viewMode="list"
          />
        ))}
      </div>
    </div>
  );
}
