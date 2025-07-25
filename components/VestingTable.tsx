"use client"

import { useState, useMemo } from "react";
import { VestingDetailsDialog } from "./VestingDetailsDialog";
import { ReleaseHistoryDialog } from "./ReleaseHistoryDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  ArrowUpDown, 
  MoreHorizontal, 
  Eye, 
  Edit, 
  Trash2,
  ExternalLink,
  Calendar
} from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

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

interface VestingTableProps {
  vestingSchedules: VestingSchedule[];
  searchTerm: string;
}

type SortField = 'beneficiaryName' | 'token' | 'totalAmount' | 'progress' | 'status' | 'endDate';
type SortDirection = 'asc' | 'desc';

export function VestingTable({ vestingSchedules, searchTerm }: VestingTableProps) {
  const [sortField, setSortField] = useState<SortField>('endDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSchedule, setSelectedSchedule] = useState<VestingSchedule | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showHistoryDialog, setShowHistoryDialog] = useState(false);
  const [historySchedule, setHistorySchedule] = useState<VestingSchedule | null>(null);
  const itemsPerPage = 10;

  // Filter and sort data
  const filteredAndSortedData = useMemo(() => {
    let filtered = vestingSchedules.filter((schedule) =>
      schedule.beneficiaryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      schedule.beneficiary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      schedule.token.toLowerCase().includes(searchTerm.toLowerCase()) ||
      schedule.status.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Sort data
    filtered.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      if (sortField === 'totalAmount' || sortField === 'progress') {
        aValue = Number(aValue);
        bValue = Number(bValue);
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [vestingSchedules, searchTerm, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredAndSortedData.slice(startIndex, startIndex + itemsPerPage);

  const handleSort = (field: SortField) => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatAmount = (amount: number, token: string) => {
    return `${amount.toLocaleString()} ${token}`;
  };

  const handleViewDetails = (schedule: VestingSchedule) => {
    setSelectedSchedule(schedule);
    setShowDetailsDialog(true);
  };

  const handleViewHistory = (schedule: VestingSchedule) => {
    setHistorySchedule(schedule);
    setShowHistoryDialog(true);
  };

  const handleViewOnExplorer = (schedule: VestingSchedule) => {
    // This would use the appropriate explorer for the current chain
    // For now using Etherscan as example
    window.open(`https://etherscan.io/address/${schedule.beneficiary}`, '_blank');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('beneficiaryName')}
              >
                <div className="flex items-center gap-1">
                  Beneficiary
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('token')}
              >
                <div className="flex items-center gap-1">
                  Token
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('totalAmount')}
              >
                <div className="flex items-center gap-1">
                  Total Amount
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('progress')}
              >
                <div className="flex items-center gap-1">
                  Progress
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </TableHead>
              <TableHead>Next Release</TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('endDate')}
              >
                <div className="flex items-center gap-1">
                  End Date
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </TableHead>
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('status')}
              >
                <div className="flex items-center gap-1">
                  Status
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  No vesting schedules found
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((schedule) => (
                <TableRow key={schedule.id} className="hover:bg-muted/20">
                  <TableCell>
                    <div>
                      <div className="font-medium">{schedule.beneficiaryName}</div>
                      <div className="text-sm text-muted-foreground font-mono">
                        {schedule.beneficiary}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{schedule.token}</Badge>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {formatAmount(schedule.totalAmount, schedule.token)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Released: {formatAmount(schedule.releasedAmount, schedule.token)}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-2">
                      <Progress value={schedule.progress} className="w-20" />
                      <span className="text-sm text-muted-foreground">
                        {schedule.progress}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {schedule.nextRelease ? (
                      <div>
                        <div className="text-sm font-medium">
                          {formatDate(schedule.nextRelease)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {formatAmount(schedule.releaseAmount, schedule.token)}
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {formatDate(schedule.endDate)}
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(schedule.status)}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-card border">
                        <DropdownMenuItem onClick={() => handleViewDetails(schedule)}>
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="w-4 h-4 mr-2" />
                          Edit Schedule
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleViewHistory(schedule)}>
                          <Calendar className="w-4 h-4 mr-2" />
                          Release History
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleViewOnExplorer(schedule)}>
                          <ExternalLink className="w-4 h-4 mr-2" />
                          View on Explorer
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="w-4 h-4 mr-2" />
                          Cancel Schedule
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredAndSortedData.length)} of{" "}
            {filteredAndSortedData.length} results
          </div>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                if (
                  page === 1 ||
                  page === totalPages ||
                  (page >= currentPage - 1 && page <= currentPage + 1)
                ) {
                  return (
                    <PaginationItem key={page}>
                      <PaginationLink
                        onClick={() => setCurrentPage(page)}
                        isActive={currentPage === page}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  );
                } else if (page === currentPage - 2 || page === currentPage + 2) {
                  return (
                    <PaginationItem key={page}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  );
                }
                return null;
              })}
              
              <PaginationItem>
                <PaginationNext 
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* Dialogs */}
      <VestingDetailsDialog
        open={showDetailsDialog}
        onOpenChange={setShowDetailsDialog}
        schedule={selectedSchedule}
      />

      <ReleaseHistoryDialog
        open={showHistoryDialog}
        onOpenChange={setShowHistoryDialog}
        beneficiaryName={historySchedule?.beneficiaryName || ''}
        token={historySchedule?.token || ''}
      />
    </div>
  );
}