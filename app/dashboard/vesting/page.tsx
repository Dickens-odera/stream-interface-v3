"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, Plus, Search, Filter, Download, Clock, TrendingUp, Users } from "lucide-react";
import { VestingTable } from "@/components/VestingTable";
import { CreateVestingDialog } from "@/components/CreateVestingDialog";
import { VestingFilters } from "@/components/VestingFilters";
import { StatsCard } from "@/components/StatsCard";

const mockVestingSchedules = [
  {
    id: "vest-001",
    beneficiary: "0x742d...4B63",
    beneficiaryName: "John Smith",
    token: "USDC",
    totalAmount: 100000,
    releasedAmount: 25000,
    remainingAmount: 75000,
    startDate: "2024-01-01",
    cliffDate: "2024-04-01",
    endDate: "2024-12-31",
    vestingType: "Linear",
    status: "Active",
    progress: 25,
    nextRelease: "2024-02-01",
    releaseAmount: 8333.33,
  },
  {
    id: "vest-002",
    beneficiary: "0x8f9a...7E12",
    beneficiaryName: "Alice Johnson",
    token: "ETH",
    totalAmount: 50,
    releasedAmount: 12.5,
    remainingAmount: 37.5,
    startDate: "2024-02-15",
    cliffDate: "2024-05-15",
    endDate: "2025-02-15",
    vestingType: "Cliff",
    status: "Active",
    progress: 25,
    nextRelease: "2024-03-15",
    releaseAmount: 4.17,
  },
  {
    id: "vest-003",
    beneficiary: "0x3c4d...9A21",
    beneficiaryName: "Bob Wilson",
    token: "USDT",
    totalAmount: 75000,
    releasedAmount: 75000,
    remainingAmount: 0,
    startDate: "2023-06-01",
    cliffDate: "2023-09-01",
    endDate: "2024-06-01",
    vestingType: "Linear",
    status: "Completed",
    progress: 100,
    nextRelease: null,
    releaseAmount: 0,
  },
  {
    id: "vest-004",
    beneficiary: "0x5e6f...2B84",
    beneficiaryName: "Emma Davis",
    token: "ARB",
    totalAmount: 200000,
    releasedAmount: 0,
    remainingAmount: 200000,
    startDate: "2024-03-01",
    cliffDate: "2024-09-01",
    endDate: "2025-03-01",
    vestingType: "Cliff",
    status: "Pending",
    progress: 0,
    nextRelease: "2024-09-01",
    releaseAmount: 16666.67,
  },
];

export default function VestingSchedules() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [vestingSchedules] = useState(mockVestingSchedules);

  const activeSchedules = vestingSchedules.filter((v) => v.status === "Active").length;
  const totalValue = vestingSchedules.reduce((sum, v) => sum + v.totalAmount, 0);
  const totalReleased = vestingSchedules.reduce((sum, v) => sum + v.releasedAmount, 0);

  return (
    <div className="relative min-h-screen">
      {/* Blurred Background Content */}
      <div className="absolute inset-0 blur-sm opacity-30 pointer-events-none">
        <div className="space-y-6 p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                Vesting Schedules
              </h1>
              <p className="text-muted-foreground mt-1">
                Create and manage token vesting schedules for your organization
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                New Schedule
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatsCard
              title="Active Schedules"
              value={activeSchedules.toString()}
              subtitle="Currently vesting"
              icon={Clock}
              trend={{ value: "2", positive: true }}
            />
            <StatsCard
              title="Total Value Locked"
              value={`$${totalValue.toLocaleString()}`}
              subtitle="Across all schedules"
              icon={TrendingUp}
              trend={{ value: "12%", positive: true }}
            />
            <StatsCard
              title="Total Released"
              value={`$${totalReleased.toLocaleString()}`}
              subtitle="Released to date"
              icon={Users}
              trend={{ value: "8%", positive: true }}
            />
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  All Vesting Schedules
                </CardTitle>
                <div className="flex gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search by beneficiary, token..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setIsFiltersOpen(!isFiltersOpen)}>
                    <Filter className="w-4 h-4 mr-2" />
                    Filters
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isFiltersOpen && (
                <div className="mb-6">
                  <VestingFilters />
                </div>
              )}
              <VestingTable vestingSchedules={vestingSchedules} searchTerm={searchTerm} />
            </CardContent>
          </Card>

          <CreateVestingDialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen} />
        </div>
      </div>

      {/* Coming Soon Overlay */}
      <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
        <div className="text-center space-y-6 p-8 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-2xl max-w-md mx-4">
          <div className="flex justify-center">
            <div className="p-4 rounded-full bg-gradient-primary/20 border border-primary/30">
              <Calendar className="w-12 h-12 text-primary" />
            </div>
          </div>
          
          <div className="space-y-3">
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Coming Soon
            </h1>
            <p className="text-xl text-foreground font-medium">
              Vesting Schedules
            </p>
            <p className="text-muted-foreground leading-relaxed">
              We're building powerful vesting tools to help you manage token distributions, 
              cliff periods, and automated releases with complete transparency and control.
            </p>
          </div>

          <div className="pt-4">
            <div className="flex justify-center space-x-2 mb-4">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
              <div className="w-2 h-2 bg-primary/60 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
              <div className="w-2 h-2 bg-primary/30 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
            </div>
            <p className="text-sm text-muted-foreground">
              Expected launch: Q3 2025
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}