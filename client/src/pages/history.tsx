import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Layout } from "@/components/Layout";
import { TransactionModal } from "@/components/TransactionModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  ArrowLeft,
  Search,
  Filter,
  RotateCcw,
  Download,
  Eye,
  ArrowUpCircle,
  ArrowDownCircle,
  CheckCircle,
  Clock,
  XCircle,
  Ban,
  RotateCw
} from "lucide-react";
import { useLocation } from "wouter";

export default function History() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  
  const [selectedTransaction, setSelectedTransaction] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    type: "all",
    status: "all",
    search: "",
    fromDate: "",
    toDate: "",
    minAmount: "",
    maxAmount: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { data: transactionsData, isLoading } = useQuery<{ transactions: any[]; total: number }>({
    queryKey: ['/api/transactions', filters, currentPage],
    enabled: !!user,
  });

  const transactions = transactionsData?.transactions || [];
  const totalTransactions = transactionsData?.total || 0;
  const totalPages = Math.ceil(totalTransactions / itemsPerPage);

  const getStatusIcon = (status: string) => {
    const icons = {
      pending: <Clock className="w-3.5 h-3.5" />,
      processing: <Clock className="w-3.5 h-3.5 animate-pulse" />,
      completed: <CheckCircle className="w-3.5 h-3.5" />,
      failed: <XCircle className="w-3.5 h-3.5" />,
      cancelled: <Ban className="w-3.5 h-3.5" />,
      refunded: <RotateCw className="w-3.5 h-3.5" />,
    };
    return icons[status as keyof typeof icons] || icons.pending;
  };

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

  const resetFilters = () => {
    setFilters({
      type: "all",
      status: "all",
      search: "",
      fromDate: "",
      toDate: "",
      minAmount: "",
      maxAmount: "",
    });
    setCurrentPage(1);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Layout>
      <div className="p-4 lg:p-8">
        {/* Page Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-4 text-muted-foreground hover:text-foreground lg:hidden"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Dashboard
          </Button>
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">Transaction History</h1>
          <p className="text-muted-foreground">View and manage all your transactions</p>
        </div>

        {/* Filters & Search */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Filters & Search</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Search */}
              <div className="lg:col-span-2">
                <Label className="text-sm font-semibold text-foreground mb-2">Search</Label>
                <div className="relative">
                  <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input 
                    type="text" 
                    placeholder="Transaction ID, amount..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    className="pl-10"
                    data-testid="input-search"
                  />
                </div>
              </div>

              {/* Type Filter */}
              <div>
                <Label className="text-sm font-semibold text-foreground mb-2">Type</Label>
                <Select value={filters.type} onValueChange={(value) => handleFilterChange('type', value)}>
                  <SelectTrigger data-testid="select-type">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="topup">Top Up</SelectItem>
                    <SelectItem value="withdrawal">Withdrawal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Status Filter */}
              <div>
                <Label className="text-sm font-semibold text-foreground mb-2">Status</Label>
                <Select value={filters.status} onValueChange={(value) => handleFilterChange('status', value)}>
                  <SelectTrigger data-testid="select-status">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Date Range */}
              <div>
                <Label className="text-sm font-semibold text-foreground mb-2">From Date</Label>
                <Input 
                  type="date" 
                  value={filters.fromDate}
                  onChange={(e) => handleFilterChange('fromDate', e.target.value)}
                  data-testid="input-from-date"
                />
              </div>

              <div>
                <Label className="text-sm font-semibold text-foreground mb-2">To Date</Label>
                <Input 
                  type="date" 
                  value={filters.toDate}
                  onChange={(e) => handleFilterChange('toDate', e.target.value)}
                  data-testid="input-to-date"
                />
              </div>

              {/* Amount Range */}
              <div>
                <Label className="text-sm font-semibold text-foreground mb-2">Min Amount</Label>
                <Input 
                  type="number" 
                  placeholder="₱ 0"
                  value={filters.minAmount}
                  onChange={(e) => handleFilterChange('minAmount', e.target.value)}
                  data-testid="input-min-amount"
                />
              </div>

              <div>
                <Label className="text-sm font-semibold text-foreground mb-2">Max Amount</Label>
                <Input 
                  type="number" 
                  placeholder="₱ 100,000"
                  value={filters.maxAmount}
                  onChange={(e) => handleFilterChange('maxAmount', e.target.value)}
                  data-testid="input-max-amount"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              <Button className="bg-primary hover:bg-primary/90" data-testid="button-apply-filters">
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
              <Button variant="outline" onClick={resetFilters} data-testid="button-reset-filters">
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
              <Button variant="outline" className="ml-auto" data-testid="button-export">
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Transactions Table */}
        <Card className="overflow-hidden">
          {/* Desktop Table Header */}
          <div className="hidden lg:grid grid-cols-7 gap-4 p-4 bg-muted border-b border-border text-sm font-semibold text-foreground">
            <div>Transaction ID</div>
            <div>Date & Time</div>
            <div>Type</div>
            <div>Method</div>
            <div>Amount</div>
            <div>Status</div>
            <div>Actions</div>
          </div>

          {/* Transactions List */}
          <div className="divide-y divide-border">
            {isLoading ? (
              <div className="p-8 text-center">
                <div className="shimmer w-full h-8 rounded mb-4"></div>
                <div className="shimmer w-3/4 h-6 rounded mx-auto"></div>
              </div>
            ) : transactions.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <ArrowUpCircle className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">No transactions found</p>
                <p className="text-sm text-muted-foreground mt-2">Try adjusting your filters or make your first transaction</p>
              </div>
            ) : (
              transactions.map((transaction: any) => (
                <div 
                  key={transaction.id} 
                  className="grid grid-cols-1 lg:grid-cols-7 gap-4 p-4 hover:bg-muted/50 transition"
                  data-testid={`transaction-row-${transaction.id}`}
                >
                  <div>
                    <p className="text-xs text-muted-foreground lg:hidden mb-1">Transaction ID</p>
                    <p className="font-mono text-sm font-semibold text-primary">{transaction.id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground lg:hidden mb-1">Date & Time</p>
                    <p className="text-sm text-foreground">{formatDate(transaction.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground lg:hidden mb-1">Type</p>
                    <div className="flex items-center">
                      {transaction.type === 'topup' ? (
                        <ArrowDownCircle className="w-4 h-4 text-success mr-2" />
                      ) : (
                        <ArrowUpCircle className="w-4 h-4 text-destructive mr-2" />
                      )}
                      <span className="text-sm font-medium">
                        {transaction.type === 'topup' ? 'Top Up' : 'Withdrawal'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground lg:hidden mb-1">Method</p>
                    <p className="text-sm text-foreground capitalize">
                      {transaction.paymentMethod?.replace('_', ' ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground lg:hidden mb-1">Amount</p>
                    <p className={`font-bold ${
                      transaction.type === 'topup' ? 'text-success' : 'text-destructive'
                    }`}>
                      {transaction.type === 'topup' ? '+' : '-'}₱ {parseFloat(transaction.amount).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground lg:hidden mb-1">Status</p>
                    {getStatusBadge(transaction.status)}
                  </div>
                  <div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedTransaction(transaction.id)}
                      className="text-primary hover:underline"
                      data-testid={`button-view-${transaction.id}`}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-border">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Showing {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, totalTransactions)} of {totalTransactions} transactions
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    data-testid="button-previous-page"
                  >
                    Previous
                  </Button>
                  
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(page)}
                        data-testid={`button-page-${page}`}
                      >
                        {page}
                      </Button>
                    );
                  })}
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    data-testid="button-next-page"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Transaction Details Modal */}
        {selectedTransaction && (
          <TransactionModal
            transactionId={selectedTransaction}
            isOpen={!!selectedTransaction}
            onClose={() => setSelectedTransaction(null)}
          />
        )}
      </div>
    </Layout>
  );
}
