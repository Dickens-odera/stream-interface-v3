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
  BarChart3,
  Wallet,
  Target,
  Users,
  ArrowDownUp,
  Coins,
  ArrowDownToLine,
  ChevronDown
} from "lucide-react";

const EnhancedPresaleShimmer = () => {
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
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <div className="flex flex-row items-center gap-2 justify-center">
                  <div className="relative">
                    <div className="w-9 h-9 bg-gradient-to-r from-muted/40 via-muted/20 to-muted/40 rounded-full animate-pulse"></div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-muted/40 rounded-full animate-pulse"></div>
                  </div>
                  <div>
                    <div className="h-8 bg-gradient-to-r from-muted/40 via-muted/20 to-muted/40 rounded-lg w-56 animate-pulse mb-1"></div>
                    <div className="h-4 bg-muted/40 rounded w-32 animate-pulse"></div>
                  </div>
                </div>
                
                <Badge className="bg-muted/40 text-transparent border-muted/50 animate-pulse w-24 h-8">
                  Loading
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="h-4 bg-muted/40 rounded w-24 mb-2 animate-pulse"></div>
                <div className="h-8 bg-muted/40 rounded w-32 mb-1 animate-pulse"></div>
                <div className="h-4 bg-muted/40 rounded w-20 animate-pulse"></div>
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
                <div className="h-8 bg-muted/40 rounded w-24 mb-1 animate-pulse"></div>
                <div className="h-4 bg-muted/40 rounded w-20 animate-pulse"></div>
              </div>
              <Target className="w-8 h-8 text-muted/40 animate-pulse" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="h-4 bg-muted/40 rounded w-24 mb-2 animate-pulse"></div>
                <div className="h-8 bg-muted/40 rounded w-20 mb-1 animate-pulse"></div>
                <div className="h-4 bg-muted/40 rounded w-28 animate-pulse"></div>
              </div>
              <Users className="w-8 h-8 text-muted/40 animate-pulse" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="h-4 bg-muted/40 rounded w-28 mb-2 animate-pulse"></div>
                <div className="h-8 bg-muted/40 rounded w-24 mb-1 animate-pulse"></div>
                <div className="h-4 bg-muted/40 rounded w-20 animate-pulse"></div>
              </div>
              <Clock className="w-8 h-8 text-muted/40 animate-pulse" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="purchase" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-muted/20">
          <TabsTrigger value="purchase" className="opacity-50 cursor-not-allowed">Purchase</TabsTrigger>
          <TabsTrigger value="phases" className="opacity-50 cursor-not-allowed">Phases</TabsTrigger>
          <TabsTrigger value="position" className="opacity-50 cursor-not-allowed">My Position</TabsTrigger>
          <TabsTrigger value="details" className="opacity-50 cursor-not-allowed">Details</TabsTrigger>
        </TabsList>

        <TabsContent value="purchase" className="space-y-6">
          {/* Bento Box Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Purchase Interface - Takes 2/3 width */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-muted/40" />
                    <div className="h-5 bg-muted/40 rounded w-28 animate-pulse"></div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Pay Section */}
                  <div className="bg-muted/20 rounded-xl p-4 border-2 border-border">
                    <div className="flex justify-between items-center mb-3">
                      <div className="h-4 bg-muted/40 rounded w-16 animate-pulse"></div>
                      <div className="h-3 bg-muted/40 rounded w-32 animate-pulse"></div>
                    </div>
                    <div className="flex gap-3 items-center bg-background/50 rounded-lg p-3 border border-border/30">
                      <div className="flex-1 h-6 bg-muted/40 rounded animate-pulse"></div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed animate-pulse"
                        >
                          <div className="w-8 h-3 bg-muted/40 rounded"></div>
                        </Button>
                        <div className="flex items-center gap-2 bg-muted/30 px-3 py-2 rounded-lg border border-border/50">
                          <div className="w-6 h-6 bg-muted/40 rounded-full animate-pulse"></div>
                          <div className="w-12 h-4 bg-muted/40 rounded animate-pulse"></div>
                          <ChevronDown className="w-4 h-4 text-muted/40" />
                        </div>
                      </div>
                    </div>
                    <div className="h-3 bg-muted/40 rounded w-24 mt-1 animate-pulse"></div>
                  </div>

                  {/* Swap Arrow */}
                  <div className="flex justify-center">
                    <div className="bg-muted/20 border border-border/50 rounded-lg p-2">
                      <ArrowDownUp className="w-4 h-4 text-muted/40" />
                    </div>
                  </div>

                  {/* Receive Section */}
                  <div className="bg-muted/20 rounded-xl p-4 border-2 border-border">
                    <div className="flex justify-between items-center mb-3">
                      <div className="h-4 bg-muted/40 rounded w-20 animate-pulse"></div>
                    </div>
                    <div className="flex gap-3 items-center bg-background/50 rounded-lg p-3 border border-border/30">
                      <div className="flex-1 h-6 bg-muted/40 rounded animate-pulse"></div>
                      <div className="flex items-center gap-2 bg-muted/30 px-3 py-2 rounded-lg border border-border/50">
                        <div className="w-6 h-6 bg-muted/40 rounded-full animate-pulse"></div>
                        <div className="w-8 h-4 bg-muted/40 rounded animate-pulse"></div>
                      </div>
                    </div>
                    <div className="h-3 bg-muted/40 rounded w-28 mt-1 animate-pulse"></div>
                  </div>

                  {/* Purchase Button */}
                  <Button
                    className="w-full h-12 bg-muted/20 border-border/50 opacity-50 cursor-not-allowed animate-pulse"
                  >
                    <div className="w-20 h-4 bg-muted/40 rounded"></div>
                  </Button>
                </CardContent>
              </Card>

              {/* Transaction Details */}
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle>
                    <div className="h-5 bg-muted/40 rounded w-40 animate-pulse"></div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[1, 2, 3, 4, 5, 6].map((index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <div className="h-4 bg-muted/40 rounded w-20 animate-pulse"></div>
                        <div className="h-4 bg-muted/40 rounded w-16 animate-pulse"></div>
                      </div>
                    ))}
                    <hr className="border-border/50" />
                    <div className="flex justify-between text-lg font-bold">
                      <div className="h-5 bg-muted/40 rounded w-24 animate-pulse"></div>
                      <div className="h-5 bg-muted/40 rounded w-20 animate-pulse"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar - Takes 1/3 width */}
            <div className="space-y-6">
              {/* Current Phase Info */}
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Activity className="w-4 h-4 text-muted/40" />
                    <div className="h-5 bg-muted/40 rounded w-32 animate-pulse"></div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="h-8 bg-muted/40 rounded w-20 mx-auto mb-1 animate-pulse"></div>
                    <div className="h-4 bg-muted/40 rounded w-24 mx-auto animate-pulse"></div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <div className="h-4 bg-muted/40 rounded w-16 animate-pulse"></div>
                      <div className="h-4 bg-muted/40 rounded w-12 animate-pulse"></div>
                    </div>
                    <div className="w-full bg-muted/20 rounded-full h-2">
                      <div className="bg-muted/40 h-2 rounded-full w-1/3 animate-pulse"></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 text-sm">
                    {[1, 2, 3].map((index) => (
                      <div key={index} className="flex justify-between">
                        <div className="h-4 bg-muted/40 rounded w-16 animate-pulse"></div>
                        <div className="h-4 bg-muted/40 rounded w-20 animate-pulse"></div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <BarChart3 className="w-4 h-4 text-muted/40" />
                    <div className="h-5 bg-muted/40 rounded w-24 animate-pulse"></div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 text-sm">
                    {[1, 2, 3, 4].map((index) => (
                      <div key={index} className="flex justify-between">
                        <div className="h-4 bg-muted/40 rounded w-20 animate-pulse"></div>
                        <div className="h-4 bg-muted/40 rounded w-16 animate-pulse"></div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Phase Timeline */}
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Clock className="w-4 h-4 text-muted/40" />
                    <div className="h-5 bg-muted/40 rounded w-32 animate-pulse"></div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[1, 2, 3].map((index) => (
                      <div key={index} className="flex items-center gap-3 p-2 rounded-lg">
                        <div className="w-3 h-3 bg-muted/40 rounded-full animate-pulse" />
                        <div className="flex-1">
                          <div className="flex justify-between items-center mb-1">
                            <div className="h-4 bg-muted/40 rounded w-24 animate-pulse"></div>
                            <div className="h-3 bg-muted/40 rounded w-12 animate-pulse"></div>
                          </div>
                          <div className="h-3 bg-muted/40 rounded w-20 animate-pulse"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="phases" className="space-y-6">
          {/* Phase Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((index) => (
              <Card key={index} className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="h-5 bg-muted/40 rounded w-28 animate-pulse"></div>
                    <Badge className="bg-muted/40 text-transparent border-muted/50 animate-pulse w-16 h-6">
                      Loading
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center p-4 bg-muted/10 rounded-xl border border-border/50">
                    <div className="h-8 bg-muted/40 rounded w-20 mx-auto mb-1 animate-pulse"></div>
                    <div className="h-4 bg-muted/40 rounded w-16 mx-auto animate-pulse"></div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <div className="h-4 bg-muted/40 rounded w-16 animate-pulse"></div>
                      <div className="h-4 bg-muted/40 rounded w-12 animate-pulse"></div>
                    </div>
                    <div className="w-full bg-muted/20 rounded-full h-2">
                      <div className="bg-muted/40 h-2 rounded-full w-1/4 animate-pulse"></div>
                    </div>
                    <div className="flex justify-between text-xs">
                      <div className="h-3 bg-muted/40 rounded w-16 animate-pulse"></div>
                      <div className="h-3 bg-muted/40 rounded w-16 animate-pulse"></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="h-4 bg-muted/40 rounded w-20 mb-1 animate-pulse"></div>
                      <div className="h-5 bg-muted/40 rounded w-12 animate-pulse"></div>
                    </div>
                    <div>
                      <div className="h-4 bg-muted/40 rounded w-16 mb-1 animate-pulse"></div>
                      <div className="h-5 bg-muted/40 rounded w-20 animate-pulse"></div>
                    </div>
                  </div>

                  <div className="h-3 bg-muted/40 rounded w-24 animate-pulse"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="position" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Position Overview - Spans 2 columns */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Coins className="w-5 h-5 text-muted/40" />
                    <div className="h-5 bg-muted/40 rounded w-40 animate-pulse"></div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    {[1, 2].map((index) => (
                      <div key={index} className="text-center p-4 bg-muted/10 rounded-xl border border-border/50">
                        <div className="h-4 bg-muted/40 rounded w-20 mx-auto mb-1 animate-pulse"></div>
                        <div className="h-8 bg-muted/40 rounded w-24 mx-auto mb-1 animate-pulse"></div>
                        <div className="h-3 bg-muted/40 rounded w-16 mx-auto animate-pulse"></div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {[1, 2].map((index) => (
                      <div key={index} className="flex justify-between p-3 bg-muted/5 rounded-lg">
                        <div className="h-4 bg-muted/40 rounded w-24 animate-pulse"></div>
                        <div className="h-4 bg-muted/40 rounded w-16 animate-pulse"></div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    {[1, 2].map((index) => (
                      <div key={index} className="text-center p-4 bg-muted/10 rounded-xl border border-border/50">
                        <div className="h-4 bg-muted/40 rounded w-24 mx-auto mb-1 animate-pulse"></div>
                        <div className="h-8 bg-muted/40 rounded w-20 mx-auto mb-1 animate-pulse"></div>
                        <div className="h-3 bg-muted/40 rounded w-20 mx-auto animate-pulse"></div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Contribution History */}
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-muted/40" />
                    <div className="h-5 bg-muted/40 rounded w-36 animate-pulse"></div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <div className="w-12 h-12 bg-muted/40 rounded-full mx-auto mb-4 animate-pulse"></div>
                    <div className="h-6 bg-muted/40 rounded w-40 mx-auto mb-2 animate-pulse"></div>
                    <div className="h-4 bg-muted/40 rounded w-56 mx-auto animate-pulse"></div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Claims Section - Spans 2 columns */}
            <div className="lg:col-span-2 space-y-6">
              {/* Claimable Tokens */}
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ArrowDownToLine className="w-5 h-5 text-muted/40" />
                    <div className="h-5 bg-muted/40 rounded w-32 animate-pulse"></div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center p-6 bg-muted/5 rounded-xl border border-border/20">
                    <div className="h-12 bg-muted/40 rounded w-24 mx-auto mb-2 animate-pulse"></div>
                    <div className="h-4 bg-muted/40 rounded w-20 mx-auto mb-4 animate-pulse"></div>
                    <Button className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed animate-pulse">
                      <div className="w-12 h-4 bg-muted/40 rounded"></div>
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 text-sm">
                    {[1, 2].map((index) => (
                      <div key={index} className="flex justify-between p-3 bg-muted/5 rounded-lg">
                        <div className="h-4 bg-muted/40 rounded w-32 animate-pulse"></div>
                        <div className="h-4 bg-muted/40 rounded w-20 animate-pulse"></div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="details" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gradient-cosmic border-border/50">
              <CardHeader>
                <CardTitle>
                  <div className="h-6 bg-muted/40 rounded w-36 animate-pulse"></div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="grid grid-cols-1 gap-4">
                  {[1, 2, 3, 4, 5].map((index) => (
                    <div key={index} className="p-3 bg-muted/10 rounded-lg">
                      <div className="h-4 bg-muted/40 rounded w-16 mb-2 animate-pulse"></div>
                      <div className="h-5 bg-muted/40 rounded w-24 animate-pulse"></div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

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
                      <div className="h-4 bg-muted/40 rounded w-28 animate-pulse"></div>
                      <Button variant="ghost" size="sm" className="p-1 h-auto opacity-50 cursor-not-allowed">
                        <div className="w-3 h-3 bg-muted/40 rounded"></div>
                      </Button>
                    </div>
                    <div className="h-4 bg-muted/40 rounded w-32 mb-2 animate-pulse"></div>
                    <Button variant="ghost" size="sm" className="p-2 h-auto opacity-50 cursor-not-allowed">
                      <div className="flex flex-row items-center gap-2">
                        <div className="w-3 h-3 bg-muted/40 rounded"></div>
                        <div className="w-24 h-3 bg-muted/40 rounded"></div>
                      </div>
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export { EnhancedPresaleShimmer };