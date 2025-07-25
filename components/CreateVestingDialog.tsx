"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, Plus, X } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface CreateVestingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface VestingFormData {
  beneficiaryAddress: string;
  beneficiaryName: string;
  token: string;
  totalAmount: string;
  startDate?: Date;
  cliffDate?: Date;
  endDate?: Date;
  vestingType: string;
  releaseFrequency: string;
  description: string;
}

export function CreateVestingDialog({ open, onOpenChange }: CreateVestingDialogProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState<VestingFormData>({
    beneficiaryAddress: "",
    beneficiaryName: "",
    token: "",
    totalAmount: "",
    vestingType: "",
    releaseFrequency: "",
    description: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const tokens = ["USDC", "ETH", "USDT", "ARB", "OP", "MATIC"];
  const vestingTypes = [
    { value: "linear", label: "Linear Vesting" },
    { value: "cliff", label: "Cliff Vesting" },
    { value: "step", label: "Step Vesting" }
  ];
  const releaseFrequencies = [
    { value: "daily", label: "Daily" },
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
    { value: "quarterly", label: "Quarterly" }
  ];

  const handleInputChange = (field: keyof VestingFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDateChange = (field: 'startDate' | 'cliffDate' | 'endDate', date?: Date) => {
    setFormData(prev => ({ ...prev, [field]: date }));
  };

  const validateForm = () => {
    const required = [
      'beneficiaryAddress',
      'beneficiaryName', 
      'token',
      'totalAmount',
      'vestingType',
      'releaseFrequency'
    ];
    
    const missing = required.filter(field => !formData[field as keyof VestingFormData]);
    
    if (missing.length > 0) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return false;
    }

    if (!formData.startDate || !formData.endDate) {
      toast({
        title: "Validation Error", 
        description: "Please select start and end dates",
        variant: "destructive"
      });
      return false;
    }

    if (formData.endDate <= formData.startDate) {
      toast({
        title: "Validation Error",
        description: "End date must be after start date",
        variant: "destructive"
      });
      return false;
    }

    if (formData.cliffDate && (formData.cliffDate < formData.startDate || formData.cliffDate > formData.endDate)) {
      toast({
        title: "Validation Error",
        description: "Cliff date must be between start and end dates",
        variant: "destructive"
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Vesting Schedule Created",
        description: `Successfully created vesting schedule for ${formData.beneficiaryName}`,
      });
      
      // Reset form and close dialog
      setFormData({
        beneficiaryAddress: "",
        beneficiaryName: "",
        token: "",
        totalAmount: "",
        vestingType: "",
        releaseFrequency: "",
        description: ""
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create vesting schedule. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Vesting Schedule</DialogTitle>
          <DialogDescription>
            Set up a new token vesting schedule for a beneficiary
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Beneficiary Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Beneficiary Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="beneficiaryName">Beneficiary Name *</Label>
                <Input
                  id="beneficiaryName"
                  placeholder="Enter beneficiary name"
                  value={formData.beneficiaryName}
                  onChange={(e) => handleInputChange('beneficiaryName', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="beneficiaryAddress">Wallet Address *</Label>
                <Input
                  id="beneficiaryAddress"
                  placeholder="0x..."
                  value={formData.beneficiaryAddress}
                  onChange={(e) => handleInputChange('beneficiaryAddress', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Token Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Token Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="token">Token *</Label>
                <Select value={formData.token} onValueChange={(value) => handleInputChange('token', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select token" />
                  </SelectTrigger>
                  <SelectContent>
                    {tokens.map((token: string) => (
                      <SelectItem key={token} value={token}>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{token}</Badge>
                          {token}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="totalAmount">Total Amount *</Label>
                <Input
                  id="totalAmount"
                  type="number"
                  placeholder="0.00"
                  value={formData.totalAmount}
                  onChange={(e) => handleInputChange('totalAmount', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Vesting Configuration */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Vesting Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="vestingType">Vesting Type *</Label>
                <Select value={formData.vestingType} onValueChange={(value) => handleInputChange('vestingType', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select vesting type" />
                  </SelectTrigger>
                  <SelectContent>
                    {vestingTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="releaseFrequency">Release Frequency *</Label>
                <Select value={formData.releaseFrequency} onValueChange={(value) => handleInputChange('releaseFrequency', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    {releaseFrequencies.map((freq) => (
                      <SelectItem key={freq.value} value={freq.value}>
                        {freq.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Date Configuration */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Schedule Dates</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Start Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.startDate ? format(formData.startDate, "PPP") : "Pick start date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={formData.startDate}
                      onSelect={(date) => handleDateChange('startDate', date)}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>Cliff Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.cliffDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.cliffDate ? format(formData.cliffDate, "PPP") : "Pick cliff date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={formData.cliffDate}
                      onSelect={(date) => handleDateChange('cliffDate', date)}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>End Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.endDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.endDate ? format(formData.endDate, "PPP") : "Pick end date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={formData.endDate}
                      onSelect={(date) => handleDateChange('endDate', date)}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Enter a description for this vesting schedule..."
              rows={3}
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create Schedule"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}