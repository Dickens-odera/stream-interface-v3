'use client'

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { 
  ArrowDownToLine, 
  ArrowUpFromLine, 
  PieChart, 
  Plus,
  Wallet,
  Activity,
  Users,
  Calendar,
  Zap,
  LayoutDashboard,
  PiggyBankIcon,
  TrendingUp,
  ArrowRightLeft
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

import Logo from '@/images/favicon.ico'

interface NavigationItem {
  title: string;
  url: string;
  icon: any;
  description: string;
}

const navigationItems = [
  { 
    title: "Dashboard", 
    url: "/dashboard", 
    icon: LayoutDashboard,
    description: "Dashboard overview"
  },
  { 
    title: "New Stream", 
    url: "/dashboard/streams/create", 
    icon: Plus,
    description: "Create new stream"
  },
  { 
    title: "Incoming Streams", 
    url: "/dashboard/streams/incoming", 
    icon: ArrowDownToLine,
    description: "Tokens flowing to you"
  },
  { 
    title: "Outgoing Streams", 
    url: "/dashboard/streams/outgoing", 
    icon: ArrowUpFromLine,
    description: "Tokens you're streaming"
  },
  // { 
  //   title: "Token Vesting", //TODO Activate Porfolio, vesting,
  //   url: "/dashboard/vesting", 
  //   icon: Calendar,
  //   description: "Manage vesting schedules"
  // },
  // { 
  //   title: "Portfolio", 
  //   url: "/dashboard/portfolio", 
  //   icon: PieChart,
  //   description: "An overview of your assets"
  // },
  {
    title: "Swap",
    url: "/dashboard/swap",
    icon: ArrowRightLeft,
    description: "Cross-chain swaps"
  },
  { 
    title: "Presale", 
    url: "/dashboard/presale", 
    icon: Wallet,
    description: "Buy $AJP"
  },
  { 
    title: "Staking", 
    url: "/dashboard/staking", 
    icon: PiggyBankIcon,
    description: "Stake to earn AJP"
  },
  { 
    title: "Refer & Earn", 
    url: "/dashboard/referrals", 
    icon: Users,
    description: "Earn rewards from referrals"
  },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;
  const getNavClasses = (path: string) => {
    const active = isActive(path);
    return active 
      ? "bg-gradient-primary text-white shadow-glow" 
      : "hover:bg-muted/10 hover:backdrop-blur-sm transition-all duration-300";
  };

  return (
    <Sidebar className="bg-gradient-cosmic border-r border-border/50 backdrop-blur-md" collapsible="icon">
      <SidebarContent className="px-3 py-6">
        <div className="mb-8 px-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center">
              <Image 
                src={Logo} 
                alt="Ajira Pay Finance Logo" 
                width={30} 
                height={30} 
                className="text-white"
              />
            </div>
            {!collapsed && (
              <div>
                <h2 className="text-lg font-bold bg-gradient-primary bg-clip-text text-transparent">
                  Ajira Pay Finance
                </h2>
                <p className="text-xs text-muted-foreground">Token Streaming</p>
              </div>
            )}
          </div>
        </div>

          <SidebarGroup>
            <SidebarGroupLabel className="text-muted-foreground text-xs uppercase tracking-wider mb-4">
              Navigation
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-2">
                {navigationItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <Link 
                        href={item.url} 
                        className={`${getNavClasses(item.url)} group relative overflow-hidden flex items-center rounded-lg transition-all duration-200`}
                      >
                        <div className="flex items-center gap-3 px-3 py-2 w-full">
                          <div className="flex-shrink-0">
                            <item.icon className="w-5 h-5" />
                          </div>
                          {!collapsed && (
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="font-medium text-sm leading-none truncate">
                                {item.title}
                              </span>
                              <span className="text-xs text-muted-foreground group-hover:text-foreground/70 transition-colors leading-none truncate mt-0.5">
                                {item.description}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="absolute inset-0 bg-gradient-primary opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

        {/* {!collapsed && (
          <div className="mt-8 px-3">
            <div className="bg-muted/20 backdrop-blur-sm rounded-lg p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-3">
                <Wallet className="w-4 h-4 text-crypto-cyan" />
                <span className="text-sm font-medium">Quick Stats</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Active Streams</span>
                  <span className="text-crypto-cyan font-mono">12</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Volume</span>
                  <span className="text-crypto-orange font-mono">$24.5K</span>
                </div>
              </div>
            </div>
          </div>
        )} */}
      </SidebarContent>
    </Sidebar>
  );
}