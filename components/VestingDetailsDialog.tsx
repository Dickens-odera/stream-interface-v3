"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar, Clock, DollarSign, TrendingUp, User, Zap } from "lucide-react";

interface VestingSchedule {
  id: string;
  beneficiary: string;
  beneficiaryName: string;
  token: string;
  totalAmount: number;
  releasedAmount: number;
  remainingAmount: number;
  startDate: string;
  cliffDate: string;
  endDate: string;
  vestingType: string;
  status: string;
  progress: number;
  nextRelease: string | null;
  releaseAmount: number;
}

interface VestingDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule: VestingSchedule | null;
}

export function VestingDetailsDialog({ open, onOpenChange, schedule }: VestingDetailsDialogProps) {
  if (!schedule) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatAmount = (amount: number, token: string) => {
    return `${amount.toLocaleString()} ${token}`;
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      Active: "default",
      Pending: "secondary", 
      Completed: "outline",
      Cancelled: "destructive"
    } as const;
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || "default"}>
        {status}
      </Badge>
    );
  };

  const daysUntilCompletion = Math.ceil(
    (new Date(schedule.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Vesting Schedule Details
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <div className="space-y-6">
            {/* Header Info */}
            <div className="bg-gradient-cosmic rounded-lg p-4 border border-border/50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <User className="w-6 h-6 text-primary" />
                  <div>
                    <h3 className="font-semibold text-lg">{schedule.beneficiaryName}</h3>
                    <p className="text-sm text-muted-foreground font-mono">{schedule.beneficiary}</p>
                  </div>
                </div>
                {getStatusBadge(schedule.status)}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">Token: </span>
                  <Badge variant="outline">{schedule.token}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">Type: </span>
                  <span className="font-medium">{schedule.vestingType}</span>
                </div>
              </div>
            </div>

            {/* Progress Section */}
            <div className="space-y-4">
              <h4 className="font-semibold text-lg flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Vesting Progress
              </h4>
              
              <div className="bg-card/50 rounded-lg p-4 border border-border/50">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span className="font-medium">{schedule.progress}%</span>
                  </div>
                  <Progress value={schedule.progress} className="h-3" />
                  
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Total Amount</p>
                      <p className="font-semibold">{formatAmount(schedule.totalAmount, schedule.token)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Released</p>
                      <p className="font-semibold text-crypto-cyan">{formatAmount(schedule.releasedAmount, schedule.token)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Remaining</p>
                      <p className="font-semibold">{formatAmount(schedule.remainingAmount, schedule.token)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Timeline Section */}
            <div className="space-y-4">
              <h4 className="font-semibold text-lg flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Timeline
              </h4>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-card/50 rounded-lg border border-border/50">
                  <div>
                    <p className="font-medium">Start Date</p>
                    <p className="text-sm text-muted-foreground">{formatDate(schedule.startDate)}</p>
                  </div>
                  <Badge variant="outline">Started</Badge>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-card/50 rounded-lg border border-border/50">
                  <div>
                    <p className="font-medium">Cliff Date</p>
                    <p className="text-sm text-muted-foreground">{formatDate(schedule.cliffDate)}</p>
                  </div>
                  <Badge variant="secondary">Cliff</Badge>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-card/50 rounded-lg border border-border/50">
                  <div>
                    <p className="font-medium">End Date</p>
                    <p className="text-sm text-muted-foreground">{formatDate(schedule.endDate)}</p>
                  </div>
                  <Badge variant={daysUntilCompletion > 0 ? "default" : "outline"}>
                    {daysUntilCompletion > 0 ? `${daysUntilCompletion} days left` : "Completed"}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Next Release */}
            {schedule.nextRelease && (
              <>
                <Separator />
                <div className="space-y-4">
                  <h4 className="font-semibold text-lg flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    Next Release
                  </h4>
                  
                  <div className="bg-gradient-primary/10 rounded-lg p-4 border border-primary/20">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium">Release Date</p>
                        <p className="text-sm text-muted-foreground">{formatDate(schedule.nextRelease)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">Amount</p>
                        <p className="text-lg font-bold text-primary">{formatAmount(schedule.releaseAmount, schedule.token)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Contract Info */}
            <Separator />
            <div className="space-y-4">
              <h4 className="font-semibold text-lg">Contract Information</h4>
              
              <div className="bg-card/50 rounded-lg p-4 border border-border/50 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Schedule ID:</span>
                  <span className="font-mono">{schedule.id}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Vesting Type:</span>
                  <span>{schedule.vestingType}</span>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}