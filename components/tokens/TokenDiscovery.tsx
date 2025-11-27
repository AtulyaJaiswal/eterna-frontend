"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TokenTable } from "./TokenTable";
import { TokenFilters, TokenStatus } from "@/types/token";
import { setFilters, setTokens, updatePrice } from "@/store/tokenSlice";
import { RootState } from "@/store";
import { generateMockTokens } from "@/lib/mockData";
import { mockWebSocket } from "@/lib/websocket";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { ProgressiveLoader } from "@/components/shared/LoadingStates";
import { Zap, LayoutGrid, List, Volume2, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function TokenDiscovery() {
  const dispatch = useDispatch();
  const { tokens, filters, isLoading } = useSelector(
    (state: RootState) => state.tokens
  );
  const [activeTab, setActiveTab] = useState<TokenStatus | "all">("all");
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  useEffect(() => {
    // Simulate progressive loading
    const progressInterval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 10;
      });
    }, 100);

    // Load mock data
    setTimeout(() => {
      const mockTokens = generateMockTokens();
      dispatch(setTokens(mockTokens));
      
      // Connect WebSocket for real-time updates
      mockWebSocket.connect(mockTokens);
      const unsubscribe = mockWebSocket.subscribe((update) => {
        dispatch(updatePrice(update));
      });

      return () => {
        unsubscribe();
        mockWebSocket.disconnect();
      };
    }, 1000);

    return () => clearInterval(progressInterval);
  }, [dispatch]);

  const handleTabChange = (value: string) => {
    const status = value as TokenStatus | "all";
    setActiveTab(status);
    dispatch(setFilters({ status }));
  };

  const getTokenCount = (status: TokenStatus | "all") => {
    if (status === "all") return tokens.length;
    return tokens.filter((t) => t.status === status).length;
  };

  if (loadingProgress < 100) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <ProgressiveLoader progress={loadingProgress} />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="container mx-auto px-4 py-8 max-w-[1600px]">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">Pulse</h1>
            <LayoutGrid className="h-5 w-5 text-muted-foreground" />
            <Zap className="h-5 w-5 text-primary" />
          </div>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  Display
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setViewMode("list")}>
                  <List className="mr-2 h-4 w-4" />
                  List View
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setViewMode("grid")}>
                  <LayoutGrid className="mr-2 h-4 w-4" />
                  Grid View
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="outline" size="sm">
              <Volume2 className="h-4 w-4" />
            </Button>

            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4" />
            </Button>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-secondary text-sm">
              <Zap className="h-4 w-4 text-primary" />
              <span>{tokens.length}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="bg-transparent border-b border-border rounded-none w-full justify-start h-auto p-0 mb-6">
            <TabsTrigger
              value="all"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3"
            >
              <div className="flex items-center gap-2">
                <span>New Pairs</span>
                <Zap className="h-4 w-4" />
                <span className="text-muted-foreground">{getTokenCount("new")}</span>
              </div>
            </TabsTrigger>
            <TabsTrigger
              value="final-stretch"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3"
            >
              <div className="flex items-center gap-2">
                <span>Final Stretch</span>
                <span className="text-muted-foreground">{getTokenCount("final-stretch")}</span>
              </div>
            </TabsTrigger>
            <TabsTrigger
              value="migrated"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3"
            >
              <div className="flex items-center gap-2">
                <span>Migrated</span>
                <span className="text-muted-foreground">{getTokenCount("migrated")}</span>
              </div>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-0">
            <TokenTable status="new" viewMode={viewMode} />
          </TabsContent>
          <TabsContent value="final-stretch" className="mt-0">
            <TokenTable status="final-stretch" viewMode={viewMode} />
          </TabsContent>
          <TabsContent value="migrated" className="mt-0">
            <TokenTable status="migrated" viewMode={viewMode} />
          </TabsContent>
        </Tabs>
      </div>
    </ErrorBoundary>
  );
}
