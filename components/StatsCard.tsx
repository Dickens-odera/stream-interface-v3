import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    positive: boolean;
  };
  gradient?: "primary" | "secondary" | "cyan" | "orange";
  isLoading?: boolean;
}

export function StatsCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  trend,
  gradient = "primary",
  isLoading = false 
}: StatsCardProps) {
  const gradientClasses = {
    primary: "bg-gradient-primary",
    secondary: "bg-gradient-secondary", 
    cyan: "bg-crypto-cyan",
    orange: "bg-crypto-orange"
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-card group">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-lg ${gradientClasses[gradient]} bg-opacity-20`}>
          <Icon className="h-4 w-4 text-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-8 bg-muted animate-pulse rounded w-20"></div>
            {subtitle && (
              <div className="h-4 bg-muted animate-pulse rounded w-24"></div>
            )}
          </div>
        ) : (
          <>
            <div className="text-2xl font-bold text-foreground mb-1">{value}</div>
            <div className="flex items-center justify-between">
              {subtitle && (
                <p className="text-xs text-muted-foreground">{subtitle}</p>
              )}
              {trend && (
                <div className={`text-xs flex items-center ${
                  trend.positive ? 'text-crypto-cyan' : 'text-destructive'
                }`}>
                  <span>{trend.positive ? '+' : ''}{trend.value}</span>
                </div>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}