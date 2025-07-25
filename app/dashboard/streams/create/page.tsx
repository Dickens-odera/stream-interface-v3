'use client';

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ArrowRight, Calendar, DollarSign, Settings, Zap } from "lucide-react";

export default function NewStream() {
  const [streamType, setStreamType] = useState<"payment" | "vesting" | "salary">("payment");

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Create New Stream
        </h1>
        <p className="text-muted-foreground">
          Set up real-time token streaming for payments, vesting, or salary distribution.
        </p>
      </div>

      {/* Stream Type Selection */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle className="text-xl text-foreground flex items-center gap-2">
            <Zap className="w-5 h-5 text-crypto-cyan" />
            Stream Type
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => setStreamType("payment")}
              className={`p-4 rounded-lg border transition-all duration-300 text-left ${
                streamType === "payment" 
                  ? "border-primary bg-primary/10 shadow-glow" 
                  : "border-border/50 hover:border-primary/50"
              }`}
            >
              <h3 className="font-semibold text-foreground mb-2">Linear Payment</h3>
              <p className="text-sm text-muted-foreground">Stream tokens linearly over a specified duration, in real-time</p>
            </button>
            
            <button
              onClick={() => setStreamType("vesting")}
              className={`p-4 rounded-lg border transition-all duration-300 text-left ${
                streamType === "vesting" 
                  ? "border-primary bg-primary/10 shadow-glow" 
                  : "border-border/50 hover:border-primary/50"
              }`}
            >
              <h3 className="font-semibold text-foreground mb-2">Token Vesting</h3>
              <p className="text-sm text-muted-foreground">Create vesting schedules with cliffs</p>
            </button>
            
            <button
              onClick={() => setStreamType("salary")}
              className={`p-4 rounded-lg border transition-all duration-300 text-left ${
                streamType === "salary" 
                  ? "border-primary bg-primary/10 shadow-glow" 
                  : "border-border/50 hover:border-primary/50"
              }`}
            >
              <h3 className="font-semibold text-foreground mb-2">Recurring Salary</h3>
              <p className="text-sm text-muted-foreground">Set up continuous salary payments</p>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Stream Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Basic Configuration */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="text-xl text-foreground flex items-center gap-2">
              <Settings className="w-5 h-5 text-crypto-orange" />
              Basic Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="recipient" className="text-foreground">Recipient Address</Label>
              <Input 
                id="recipient"
                placeholder="0x742d35cc6abf4f1a..." 
                className="bg-muted/20 border-border/50 focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="token" className="text-foreground">Token</Label>
                <Select>
                  <SelectTrigger className="bg-muted/20 border-border/50">
                    <SelectValue placeholder="Select token" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="usdc">USDC</SelectItem>
                    <SelectItem value="eth">ETH</SelectItem>
                    <SelectItem value="matic">MATIC</SelectItem>
                    <SelectItem value="avax">AVAX</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="chain" className="text-foreground">Chain</Label>
                <Select>
                  <SelectTrigger className="bg-muted/20 border-border/50">
                    <SelectValue placeholder="Select chain" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="base">Base</SelectItem>
                    <SelectItem value="arbitrum">Arbitrum</SelectItem>
                    <SelectItem value="optimism">Optimism</SelectItem>
                    <SelectItem value="avalanche">Avalanche</SelectItem>
                    <SelectItem value="celo">Celo</SelectItem>
                    <SelectItem value="linea">Linea</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount" className="text-foreground">Total Amount</Label>
              <Input 
                id="amount"
                placeholder="1000.00" 
                type="number"
                className="bg-muted/20 border-border/50 focus:border-primary"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-foreground">Description (Optional)</Label>
              <Textarea 
                id="description"
                placeholder="Payment for services rendered..."
                className="bg-muted/20 border-border/50 focus:border-primary resize-none"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Stream Timing */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="text-xl text-foreground flex items-center gap-2">
              <Calendar className="w-5 h-5 text-crypto-pink" />
              Stream Timing
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate" className="text-foreground">Start Date</Label>
                <Input 
                  id="startDate"
                  type="datetime-local"
                  className="bg-muted/20 border-border/50 focus:border-primary"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration" className="text-foreground">Duration</Label>
                <Select>
                  <SelectTrigger className="bg-muted/20 border-border/50">
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1hour">1 Hour</SelectItem>
                    <SelectItem value="1day">1 Day</SelectItem>
                    <SelectItem value="1week">1 Week</SelectItem>
                    <SelectItem value="1month">1 Month</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {streamType === "vesting" && (
              <div className="space-y-4 p-4 bg-muted/10 rounded-lg border border-border/30">
                <h4 className="font-medium text-foreground">Vesting Parameters</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cliffPeriod" className="text-foreground">Cliff Period</Label>
                    <Input 
                      id="cliffPeriod"
                      placeholder="30 days" 
                      className="bg-muted/20 border-border/50 focus:border-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vestingPeriod" className="text-foreground">Vesting Period</Label>
                    <Input 
                      id="vestingPeriod"
                      placeholder="365 days" 
                      className="bg-muted/20 border-border/50 focus:border-primary"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Stream Preview */}
            <div className="p-4 bg-gradient-cosmic rounded-lg border border-border/50">
              <h4 className="font-medium text-foreground mb-3">Stream Preview</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rate per second:</span>
                  <span className="text-crypto-cyan font-mono">0.001157 USDC</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rate per hour:</span>
                  <span className="text-crypto-cyan font-mono">4.167 USDC</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Estimated gas:</span>
                  <span className="text-foreground">~$0.50</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        <Button variant="outline" className="px-8">
          Save as Draft
        </Button>
        <Button className="bg-gradient-primary hover:opacity-90 text-white px-8 shadow-glow">
          Create Stream
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}