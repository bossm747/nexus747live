import { useQuery } from "@tanstack/react-query";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  X, 
  Download, 
  Mail, 
  Printer, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  ArrowUpCircle,
  ArrowDownCircle,
  Circle
} from "lucide-react";

interface TransactionModalProps {
  transactionId: string;
  isOpen: boolean;
  onClose: () => void;
}

interface TransactionDetails {
  transaction: {
    id: string;
    userId: string;
    type: 'topup' | 'withdrawal';
    amount: string;
    fee: string;
    status: string;
    paymentMethod?: string;
    recipientAccount?: string;
    recipientName?: string;
    referenceNumber?: string;
    createdAt: string;
    updatedAt: string;
    processedAt?: string;
  };
  logs: Array<{
    id: string;
    status: string;
    message: string;
    createdAt: string;
    metadata?: any;
  }>;
}

export function TransactionModal({ transactionId, isOpen, onClose }: TransactionModalProps) {
  const { data, isLoading } = useQuery<TransactionDetails>({
    queryKey: [`/api/transactions/${transactionId}`],
    enabled: isOpen && !!transactionId,
  });

  const transaction = data?.transaction;
  const logs = data?.logs || [];

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { className: "status-pending", text: "Pending" },
      processing: { className: "status-processing", text: "Processing" },
      completed: { className: "status-completed", text: "Completed" },
      failed: { className: "status-failed", text: "Failed" },
      cancelled: { className: "status-cancelled", text: "Cancelled" },
      refunded: { className: "status-refunded", text: "Refunded" },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return (
      <Badge className={`status-badge ${config.className}`}>
        <span className={`status-dot status-${status}`}></span>
        {config.text}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTimelineIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-success" />;
      case 'processing':
        return <Clock className="w-5 h-5 text-blue-600 animate-pulse" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-destructive" />;
      default:
        return <Circle className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const handleDownloadReceipt = () => {
    // TODO: Implement PDF generation
    console.log("Download receipt for transaction:", transactionId);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="transaction-modal">
        <DialogHeader className="bg-gradient-to-r from-primary to-destructive text-white p-6 -m-6 mb-6 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl font-bold mb-1">Transaction Details</DialogTitle>
              <p className="text-sm opacity-90">Transaction ID: {transactionId}</p>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClose}
              className="text-white hover:bg-white/10"
              data-testid="button-close-modal"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4">
            <div className="shimmer h-8 rounded w-3/4"></div>
            <div className="shimmer h-6 rounded w-1/2"></div>
            <div className="shimmer h-32 rounded"></div>
          </div>
        ) : transaction ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Transaction Type</p>
                <div className="flex items-center gap-2">
                  {transaction.type === 'topup' ? (
                    <ArrowDownCircle className="w-5 h-5 text-success" />
                  ) : (
                    <ArrowUpCircle className="w-5 h-5 text-destructive" />
                  )}
                  <p className="font-semibold text-foreground capitalize">
                    {transaction.type === 'topup' ? 'Top Up' : 'Withdrawal'}
                  </p>
                </div>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground mb-1">Status</p>
                {getStatusBadge(transaction.status)}
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground mb-1">Amount</p>
                <p className={`text-3xl font-bold ${
                  transaction.type === 'topup' ? 'text-success' : 'text-destructive'
                }`}>
                  {transaction.type === 'topup' ? '+' : ''}₱ {parseFloat(transaction.amount).toLocaleString()}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground mb-1">Processing Fee</p>
                <p className="font-semibold text-foreground">₱ {parseFloat(transaction.fee || '0').toFixed(2)}</p>
              </div>
              
              {transaction.paymentMethod && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Payment Method</p>
                  <p className="font-semibold text-foreground capitalize">
                    {transaction.paymentMethod.replace('_', ' ')}
                  </p>
                </div>
              )}
              
              <div>
                <p className="text-sm text-muted-foreground mb-1">Date & Time</p>
                <p className="font-semibold text-foreground">{formatDate(transaction.createdAt)}</p>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground mb-1">User ID</p>
                <p className="font-mono text-sm font-semibold text-foreground">{transaction.userId}</p>
              </div>
              
              {transaction.referenceNumber && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Reference Number</p>
                  <p className="font-mono text-sm font-semibold text-foreground">{transaction.referenceNumber}</p>
                </div>
              )}

              {transaction.recipientAccount && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Recipient Account</p>
                  <p className="font-mono text-sm font-semibold text-foreground">{transaction.recipientAccount}</p>
                </div>
              )}

              {transaction.recipientName && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Recipient Name</p>
                  <p className="font-semibold text-foreground">{transaction.recipientName}</p>
                </div>
              )}
            </div>
            
            {/* Transaction Timeline */}
            <div className="border-t border-border pt-6">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Transaction Timeline
              </h3>
              <div className="space-y-4">
                {logs.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No timeline data available</p>
                ) : (
                  logs.map((log, index) => (
                    <div key={log.id} className="flex items-start gap-4">
                      <div className="flex-shrink-0 mt-1">
                        {getTimelineIcon(log.status)}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-foreground capitalize">
                          {log.message || `Status: ${log.status}`}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(log.createdAt)}
                        </p>
                        {log.metadata && (
                          <pre className="text-xs text-muted-foreground mt-1 bg-muted p-2 rounded overflow-x-auto">
                            {JSON.stringify(log.metadata, null, 2)}
                          </pre>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
              <Button 
                onClick={handleDownloadReceipt} 
                className="flex-1"
                data-testid="button-download-receipt"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Receipt (PDF)
              </Button>
              <Button variant="outline" size="sm" data-testid="button-email-receipt">
                <Mail className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" data-testid="button-print-receipt">
                <Printer className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Transaction not found or you don't have permission to view it.</p>
            </CardContent>
          </Card>
        )}
      </DialogContent>
    </Dialog>
  );
}
