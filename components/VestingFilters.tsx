"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, X } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface FilterState {
  status: string[];
  token: string[];
  vestingType: string[];
  dateRange: {
    from?: Date;
    to?: Date;
  };
}

export function VestingFilters() {
  const [filters, setFilters] = useState<FilterState>({
    status: [],
    token: [],
    vestingType: [],
    dateRange: {}
  });

  const statusOptions = ["Active", "Pending", "Completed", "Cancelled"];
  const tokenOptions = ["USDC", "ETH", "USDT", "ARB", "OP"];
  const vestingTypeOptions = ["Linear", "Cliff", "Step"];

  const handleStatusFilter = (status: string) => {
    setFilters(prev => ({
      ...prev,
      status: prev.status.includes(status)
        ? prev.status.filter(s => s !== status)
        : [...prev.status, status]
    }));
  };

  const handleTokenFilter = (token: string) => {
    setFilters(prev => ({
      ...prev,
      token: prev.token.includes(token)
        ? prev.token.filter(t => t !== token)
        : [...prev.token, token]
    }));
  };

  const handleVestingTypeFilter = (type: string) => {
    setFilters(prev => ({
      ...prev,
      vestingType: prev.vestingType.includes(type)
        ? prev.vestingType.filter(t => t !== type)
        : [...prev.vestingType, type]
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      status: [],
      token: [],
      vestingType: [],
      dateRange: {}
    });
  };

  const hasActiveFilters = 
    filters.status.length > 0 || 
    filters.token.length > 0 || 
    filters.vestingType.length > 0 ||
    filters.dateRange.from ||
    filters.dateRange.to;

  return (
    <div className="space-y-4 p-4 bg-muted/20 rounded-lg border">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Filters</h3>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearAllFilters}>
            <X className="w-3 h-3 mr-1" />
            Clear All
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Status Filter */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Status
          </label>
          <div className="flex flex-wrap gap-1">
            {statusOptions.map((status) => (
              <Badge
                key={status}
                variant={filters.status.includes(status) ? "default" : "outline"}
                className="cursor-pointer hover:bg-primary/80"
                onClick={() => handleStatusFilter(status)}
              >
                {status}
              </Badge>
            ))}
          </div>
        </div>

        {/* Token Filter */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Token
          </label>
          <div className="flex flex-wrap gap-1">
            {tokenOptions.map((token) => (
              <Badge
                key={token}
                variant={filters.token.includes(token) ? "default" : "outline"}
                className="cursor-pointer hover:bg-primary/80"
                onClick={() => handleTokenFilter(token)}
              >
                {token}
              </Badge>
            ))}
          </div>
        </div>

        {/* Vesting Type Filter */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Vesting Type
          </label>
          <div className="flex flex-wrap gap-1">
            {vestingTypeOptions.map((type) => (
              <Badge
                key={type}
                variant={filters.vestingType.includes(type) ? "default" : "outline"}
                className="cursor-pointer hover:bg-primary/80"
                onClick={() => handleVestingTypeFilter(type)}
              >
                {type}
              </Badge>
            ))}
          </div>
        </div>

        {/* Date Range Filter */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            End Date Range
          </label>
          <div className="flex gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "justify-start text-left font-normal",
                    !filters.dateRange.from && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-3 w-3" />
                  {filters.dateRange.from ? (
                    format(filters.dateRange.from, "MMM dd")
                  ) : (
                    "From"
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={filters.dateRange.from}
                  onSelect={(date) => 
                    setFilters(prev => ({
                      ...prev,
                      dateRange: { ...prev.dateRange, from: date }
                    }))
                  }
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "justify-start text-left font-normal",
                    !filters.dateRange.to && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-3 w-3" />
                  {filters.dateRange.to ? (
                    format(filters.dateRange.to, "MMM dd")
                  ) : (
                    "To"
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={filters.dateRange.to}
                  onSelect={(date) => 
                    setFilters(prev => ({
                      ...prev,
                      dateRange: { ...prev.dateRange, to: date }
                    }))
                  }
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-1 pt-2 border-t">
          {filters.status.map((status) => (
            <Badge key={status} variant="secondary" className="text-xs">
              Status: {status}
              <X 
                className="w-3 h-3 ml-1 cursor-pointer" 
                onClick={() => handleStatusFilter(status)}
              />
            </Badge>
          ))}
          {filters.token.map((token) => (
            <Badge key={token} variant="secondary" className="text-xs">
              Token: {token}
              <X 
                className="w-3 h-3 ml-1 cursor-pointer" 
                onClick={() => handleTokenFilter(token)}
              />
            </Badge>
          ))}
          {filters.vestingType.map((type) => (
            <Badge key={type} variant="secondary" className="text-xs">
              Type: {type}
              <X 
                className="w-3 h-3 ml-1 cursor-pointer" 
                onClick={() => handleVestingTypeFilter(type)}
              />
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}