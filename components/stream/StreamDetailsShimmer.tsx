import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  DollarSign,
  TrendingUp,
  Activity,
  Clock,
  BarChart3
} from "lucide-react";

const StreamDetailsShimmer = () => {
  return (
    <div className="space-y-8 mb-10">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="outline" 
          size="icon"
          className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="h-9 bg-gradient-to-r from-muted/40 via-muted/20 to-muted/40 rounded-lg w-48 animate-pulse"></div>
            <Badge className="bg-muted/40 text-transparent border-muted/50 animate-pulse w-20 h-6">
              Loading
            </Badge>
          </div>
          <div className="flex flex-row justify-start items-center gap-2 mt-1">
            <div className="h-4 bg-muted/40 rounded w-12 animate-pulse"></div>
            <div className="w-5 h-5 bg-muted/40 rounded-full animate-pulse"></div>
            <div className="h-4 bg-muted/40 rounded w-20 animate-pulse"></div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed animate-pulse"
          >
            <div className="w-16 h-4 bg-muted/40 rounded"></div>
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="h-4 bg-muted/40 rounded w-24 mb-2 animate-pulse"></div>
                <div className="h-8 bg-muted/40 rounded w-32 animate-pulse"></div>
              </div>
              <DollarSign className="w-8 h-8 text-muted/40 animate-pulse" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="h-4 bg-muted/40 rounded w-28 mb-2 animate-pulse"></div>
                <div className="h-8 bg-muted/40 rounded w-36 animate-pulse"></div>
                <div className="h-4 bg-muted/40 rounded w-20 mt-1 animate-pulse"></div>
              </div>
              <TrendingUp className="w-8 h-8 text-muted/40 animate-pulse" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="h-4 bg-muted/40 rounded w-24 mb-2 animate-pulse"></div>
                <div className="h-8 bg-muted/40 rounded w-32 animate-pulse"></div>
              </div>
              <Activity className="w-8 h-8 text-muted/40 animate-pulse" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="h-4 bg-muted/40 rounded w-28 mb-2 animate-pulse"></div>
                <div className="h-8 bg-muted/40 rounded w-24 animate-pulse"></div>
                <div className="h-4 bg-muted/40 rounded w-32 mt-1 animate-pulse"></div>
              </div>
              <Clock className="w-8 h-8 text-muted/40 animate-pulse" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-muted/20">
          <TabsTrigger value="overview" className="opacity-50 cursor-not-allowed">Overview</TabsTrigger>
          <TabsTrigger value="analytics" className="opacity-50 cursor-not-allowed">Analytics</TabsTrigger>
          <TabsTrigger value="details" className="opacity-50 cursor-not-allowed">Details</TabsTrigger>
          <TabsTrigger value="activity" className="opacity-50 cursor-not-allowed">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Withdraw Terminal Placeholder */}
          <Card className="bg-gradient-cosmic border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-muted/40" />
                <div className="h-5 bg-muted/40 rounded w-40 animate-pulse"></div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 bg-muted/10 rounded-lg border border-border/50">
                <div className="flex-1">
                  <div className="h-8 bg-muted/40 rounded w-32 mb-2 animate-pulse"></div>
                  <div className="h-4 bg-muted/40 rounded w-40 animate-pulse"></div>
                </div>
                <Button 
                  className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed animate-pulse"
                >
                  <div className="w-20 h-4 bg-muted/40 rounded"></div>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Stream Progress Visualization */}
          <Card className="bg-gradient-cosmic border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-muted/40" />
                <div className="h-5 bg-muted/40 rounded w-32 animate-pulse"></div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <div className="h-4 bg-muted/40 rounded w-16 animate-pulse"></div>
                  <div className="h-4 bg-muted/40 rounded w-12 animate-pulse"></div>
                </div>
                <div className="w-full bg-muted/20 rounded-full h-3 mb-3">
                  <div className="bg-muted/40 h-3 rounded-full w-1/3 animate-pulse"></div>
                </div>
                <div className="flex justify-between text-xs mt-1">
                  <div className="h-3 bg-muted/40 rounded w-20 animate-pulse"></div>
                  <div className="h-3 bg-muted/40 rounded w-20 animate-pulse"></div>
                </div>
              </div>

              {/* Chart Placeholder */}
              <div className="h-80 bg-muted/10 rounded-lg flex items-center justify-center animate-pulse">
                <div className="text-center">
                  <BarChart3 className="w-12 h-12 text-muted/40 mx-auto mb-2" />
                  <div className="h-4 bg-muted/40 rounded w-32 animate-pulse"></div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stream Info Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gradient-cosmic border-border/50">
              <CardHeader>
                <CardTitle>
                  <div className="h-6 bg-muted/40 rounded w-32 animate-pulse"></div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  {[1, 2, 3].map((index) => (
                    <div key={index} className="p-3 bg-muted/10 rounded-lg">
                      <div className="h-4 bg-muted/40 rounded w-20 mb-2 animate-pulse"></div>
                      <div className="h-6 bg-muted/40 rounded w-40 mb-1 animate-pulse"></div>
                      <div className="h-3 bg-muted/40 rounded w-24 animate-pulse"></div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-cosmic border-border/50">
              <CardHeader>
                <CardTitle>
                  <div className="h-6 bg-muted/40 rounded w-28 animate-pulse"></div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[1, 2].map((index) => (
                  <div key={index} className="p-3 bg-muted/10 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="h-4 bg-muted/40 rounded w-16 animate-pulse"></div>
                      <Button variant="ghost" size="sm" className="p-1 h-auto opacity-50 cursor-not-allowed">
                        <div className="w-3 h-3 bg-muted/40 rounded"></div>
                      </Button>
                    </div>
                    <div className="h-4 bg-muted/40 rounded w-32 mb-2 animate-pulse"></div>
                    <Badge variant="outline" className="bg-muted/20 text-transparent border-muted/50 animate-pulse w-8 h-5">
                      
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Financial Summary */}
          <Card className="bg-gradient-cosmic border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="h-6 bg-muted/40 rounded w-36 animate-pulse"></div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((index) => (
                  <Card key={index} className="bg-gradient-cosmic border-border/50">
                    <CardContent className="p-6 text-center">
                      <div className="h-4 bg-muted/40 rounded w-20 mx-auto mb-2 animate-pulse"></div>
                      <div className="h-6 bg-muted/40 rounded w-24 mx-auto animate-pulse"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card className="bg-gradient-cosmic border-border/50">
            <CardHeader>
              <CardTitle>
                <div className="h-6 bg-muted/40 rounded w-40 animate-pulse"></div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80 bg-muted/10 rounded-lg flex items-center justify-center animate-pulse">
                <div className="text-center">
                  <BarChart3 className="w-12 h-12 text-muted/40 mx-auto mb-2" />
                  <div className="h-4 bg-muted/40 rounded w-40 animate-pulse"></div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rate Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((index) => (
              <Card key={index} className="bg-gradient-cosmic border-border/50">
                <CardContent className="p-6 text-center">
                  <div className="h-4 bg-muted/40 rounded w-16 mx-auto mb-2 animate-pulse"></div>
                  <div className="h-6 bg-muted/40 rounded w-24 mx-auto animate-pulse"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <Card className="bg-gradient-cosmic border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="h-6 bg-muted/40 rounded w-32 animate-pulse"></div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3].map((index) => (
                  <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-muted/10 border border-border/50">
                    <div className="w-2 h-2 bg-muted/40 rounded-full animate-pulse"></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div className="h-5 bg-muted/40 rounded w-24 animate-pulse"></div>
                        <Button variant="ghost" size="sm" className="p-1 h-auto opacity-50 cursor-not-allowed">
                          <div className="w-3 h-3 bg-muted/40 rounded"></div>
                        </Button>
                      </div>
                      <div className="h-4 bg-muted/40 rounded w-40 mb-2 animate-pulse"></div>
                      <div className="flex items-center justify-between">
                        <div className="h-4 bg-muted/40 rounded w-32 animate-pulse"></div>
                        <Button variant="ghost" size="sm" className="p-2 h-auto opacity-50 cursor-not-allowed">
                          <div className="flex flex-row items-center gap-2">
                            <div className="w-3 h-3 bg-muted/40 rounded"></div>
                            <div className="w-8 h-3 bg-muted/40 rounded"></div>
                          </div>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="details" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gradient-cosmic border-border/50">
              <CardHeader>
                <CardTitle>
                  <div className="h-6 bg-muted/40 rounded w-40 animate-pulse"></div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[1, 2].map((index) => (
                  <div key={index} className="p-3 bg-muted/10 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="h-4 bg-muted/40 rounded w-32 animate-pulse"></div>
                      <Button variant="ghost" size="sm" className="p-1 h-auto opacity-50 cursor-not-allowed">
                        <div className="w-3 h-3 bg-muted/40 rounded"></div>
                      </Button>
                    </div>
                    <div className="h-4 bg-muted/40 rounded w-40 mb-2 animate-pulse"></div>
                    <Button variant="ghost" size="sm" className="p-2 h-auto opacity-50 cursor-not-allowed">
                      <div className="flex flex-row items-center gap-2">
                        <div className="w-3 h-3 bg-muted/40 rounded"></div>
                        <div className="w-20 h-3 bg-muted/40 rounded"></div>
                      </div>
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-gradient-cosmic border-border/50">
              <CardHeader>
                <CardTitle>
                  <div className="h-6 bg-muted/40 rounded w-32 animate-pulse"></div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((index) => (
                    <div key={index} className="p-3 bg-muted/10 rounded-lg">
                      <div className="h-4 bg-muted/40 rounded w-16 mb-2 animate-pulse"></div>
                      <div className="h-5 bg-muted/40 rounded w-20 animate-pulse"></div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export { StreamDetailsShimmer };