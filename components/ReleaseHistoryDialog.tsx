import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ExternalLink, Calendar, DollarSign, Hash } from "lucide-react";

interface ReleaseRecord {
  id: string;
  date: string;
  amount: number;
  token: string;
  transactionHash: string;
  blockNumber: number;
  status: 'completed' | 'pending' | 'failed';
}

interface ReleaseHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  beneficiaryName: string;
  token: string;
}

export function ReleaseHistoryDialog({ open, onOpenChange, beneficiaryName, token }: ReleaseHistoryDialogProps) {
  // Mock data - in real app this would come from blockchain/API
  const releaseHistory: ReleaseRecord[] = [
    {
      id: "1",
      date: "2024-01-15T10:30:00Z",
      amount: 1000,
      token: token,
      transactionHash: "0x1234567890abcdef1234567890abcdef12345678",
      blockNumber: 18950123,
      status: 'completed'
    },
    {
      id: "2", 
      date: "2024-02-15T10:30:00Z",
      amount: 1000,
      token: token,
      transactionHash: "0xabcdef1234567890abcdef1234567890abcdef12",
      blockNumber: 19150456,
      status: 'completed'
    },
    {
      id: "3",
      date: "2024-03-15T10:30:00Z", 
      amount: 1000,
      token: token,
      transactionHash: "0xfedcba0987654321fedcba0987654321fedcba09",
      blockNumber: 19350789,
      status: 'completed'
    },
    {
      id: "4",
      date: "2024-04-15T10:30:00Z",
      amount: 1000, 
      token: token,
      transactionHash: "0x9876543210fedcba9876543210fedcba98765432",
      blockNumber: 19550012,
      status: 'pending'
    }
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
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
      completed: "default",
      pending: "secondary",
      failed: "destructive"
    } as const;
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || "default"}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const shortenHash = (hash: string) => {
    return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
  };

  const totalReleased = releaseHistory
    .filter(record => record.status === 'completed')
    .reduce((sum, record) => sum + record.amount, 0);

  const openInExplorer = (hash: string) => {
    // This would use the appropriate explorer for the current chain
    window.open(`https://etherscan.io/tx/${hash}`, '_blank');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Release History
          </DialogTitle>
          <p className="text-muted-foreground">
            Viewing release history for {beneficiaryName}
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-card/50 rounded-lg p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4 text-crypto-cyan" />
                <span className="text-sm text-muted-foreground">Total Released</span>
              </div>
              <p className="text-2xl font-bold text-crypto-cyan">{formatAmount(totalReleased, token)}</p>
            </div>
            
            <div className="bg-card/50 rounded-lg p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-primary" />
                <span className="text-sm text-muted-foreground">Total Releases</span>
              </div>
              <p className="text-2xl font-bold">{releaseHistory.length}</p>
            </div>
            
            <div className="bg-card/50 rounded-lg p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <Hash className="w-4 h-4 text-orange-500" />
                <span className="text-sm text-muted-foreground">Completed</span>
              </div>
              <p className="text-2xl font-bold">{releaseHistory.filter(r => r.status === 'completed').length}</p>
            </div>
          </div>

          {/* Release History Table */}
          <div className="space-y-4">
            <h4 className="font-semibold text-lg">Transaction History</h4>
            
            <div className="rounded-lg border bg-card">
              <ScrollArea className="h-96">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Transaction Hash</TableHead>
                      <TableHead>Block</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {releaseHistory.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No release history found
                        </TableCell>
                      </TableRow>
                    ) : (
                      releaseHistory.map((record) => (
                        <TableRow key={record.id} className="hover:bg-muted/20">
                          <TableCell>
                            <div className="text-sm">
                              {formatDate(record.date)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">
                              {formatAmount(record.amount, record.token)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-mono text-sm">
                              {shortenHash(record.transactionHash)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-muted-foreground">
                              #{record.blockNumber.toLocaleString()}
                            </div>
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(record.status)}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openInExplorer(record.transactionHash)}
                              className="hover:bg-muted/50"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </ScrollArea>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}