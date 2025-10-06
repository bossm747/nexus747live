import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Layout } from "@/components/Layout";
import { TransactionModal } from "@/components/TransactionModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import {
  Shield,
  TrendingUp,
  CheckCircle,
  Clock,
  Users,
  CornerLeftUp,
  Filter,
  Download,
  Eye,
  AlertTriangle,
  RotateCcw,
  ArrowUpCircle,
  ArrowDownCircle,
  UserPlus,
  DollarSign,
  FileText,
  Settings,
  Bot,
  Zap,
  Activity
} from "lucide-react";

interface AdminStats {
  totalTransactions: number;
  completedTransactions: number;
  pendingTransactions: number;
  totalVolume: string;
}

interface Transaction {
  id: string;
  userId: string;
  type: 'topup' | 'withdrawal';
  amount: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded';
  paymentMethod?: string;
  createdAt: string;
  updatedAt: string;
}

interface User {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  casinoUsername: string | null;
  mobileNumber: string | null;
  balance: string;
  isAdmin: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export default function Admin() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedTransaction, setSelectedTransaction] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [filters, setFilters] = useState({
    type: "",
    status: "",
    limit: "50",
    offset: "0"
  });
  const [userSearch, setUserSearch] = useState("");

  // Redirect if not admin
  if (user && user.isAdmin !== 'true') {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6 text-center">
              <Shield className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-foreground mb-2">Access Denied</h1>
              <p className="text-muted-foreground">You don't have permission to access the admin panel.</p>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  const { data: statsData } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
    retry: false,
  });

  const { data: transactionsData, isLoading: transactionsLoading } = useQuery<{ transactions: Transaction[]; total: number }>({
    queryKey: ['/api/admin/transactions', filters],
    retry: false,
  });

  const { data: usersData, isLoading: usersLoading } = useQuery<{ users: User[]; total: number }>({
    queryKey: ['/api/admin/users', { search: userSearch }],
    retry: false,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: string; notes?: string }) => {
      return await apiRequest("PUT", `/api/admin/transactions/${id}/status`, { status, notes });
    },
    onSuccess: () => {
      toast({
        title: "Transaction Updated",
        description: "Transaction status has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to update transaction",
        variant: "destructive",
      });
    },
  });

  const updateUserAdminMutation = useMutation({
    mutationFn: async ({ id, isAdmin }: { id: string; isAdmin: boolean }) => {
      return await apiRequest("PUT", `/api/admin/users/${id}/admin`, { isAdmin });
    },
    onSuccess: () => {
      toast({
        title: "User Updated",
        description: "User admin status has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to update user",
        variant: "destructive",
      });
    },
  });

  const transactions = transactionsData?.transactions || [];
  const totalTransactions = transactionsData?.total || 0;
  const users = usersData?.users || [];
  const totalUsers = usersData?.total || 0;

  const handleStatusUpdate = (transactionId: string, status: string) => {
    updateStatusMutation.mutate({ id: transactionId, status });
  };

  const handleToggleAdmin = (userId: string, currentIsAdmin: string) => {
    const newIsAdmin = currentIsAdmin !== 'true';
    updateUserAdminMutation.mutate({ id: userId, isAdmin: newIsAdmin });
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
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="bg-gradient-to-r from-primary via-primary to-secondary text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Shield className="text-2xl" />
                <div>
                  <h1 className="text-xl font-bold">Admin Panel</h1>
                  <p className="text-sm opacity-90">747.LIVE Transaction Hub</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                  <Settings className="w-5 h-5" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => window.location.href = '/api/logout'}
                  className="text-white hover:bg-white/10"
                  data-testid="button-logout"
                >
                  <Shield className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Navigation Tabs */}
        <div className="bg-white border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="h-auto p-0 bg-transparent border-0">
                <div className="flex gap-8 overflow-x-auto">
                  <TabsTrigger 
                    value="dashboard" 
                    className="py-4 px-2 border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary whitespace-nowrap"
                    data-testid="tab-dashboard"
                  >
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Dashboard
                  </TabsTrigger>
                  <TabsTrigger 
                    value="transactions" 
                    className="py-4 px-2 border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary whitespace-nowrap"
                    data-testid="tab-transactions"
                  >
                    <CornerLeftUp className="w-4 h-4 mr-2" />
                    Transactions
                  </TabsTrigger>
                  <TabsTrigger 
                    value="users" 
                    className="py-4 px-2 border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary whitespace-nowrap"
                    data-testid="tab-users"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Users
                  </TabsTrigger>
                  <TabsTrigger 
                    value="reports" 
                    className="py-4 px-2 border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary whitespace-nowrap"
                    data-testid="tab-reports"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Reports
                  </TabsTrigger>
                  <TabsTrigger 
                    value="automation" 
                    className="py-4 px-2 border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary whitespace-nowrap"
                    data-testid="tab-automation"
                  >
                    <Bot className="w-4 h-4 mr-2" />
                    Automation
                  </TabsTrigger>
                </div>
              </TabsList>

              {/* Dashboard Tab */}
              <TabsContent value="dashboard" className="mt-0">
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  {/* Key Metrics */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-sm font-semibold text-blue-900">Total Transactions</h3>
                          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                            <CornerLeftUp className="w-5 h-5 text-white" />
                          </div>
                        </div>
                        <p className="text-3xl font-bold text-blue-600" data-testid="metric-total-transactions">
                          {statsData?.totalTransactions || 0}
                        </p>
                        <p className="text-xs text-blue-700 mt-1">All time</p>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-sm font-semibold text-green-900">Success Rate</h3>
                          <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                            <CheckCircle className="w-5 h-5 text-white" />
                          </div>
                        </div>
                        <p className="text-3xl font-bold text-green-600" data-testid="metric-success-rate">
                          {statsData ? Math.round((statsData.completedTransactions / Math.max(statsData.totalTransactions, 1)) * 100) : 0}%
                        </p>
                        <p className="text-xs text-green-700 mt-1">Completion rate</p>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-sm font-semibold text-yellow-900">Pending</h3>
                          <div className="w-10 h-10 bg-yellow-600 rounded-lg flex items-center justify-center">
                            <Clock className="w-5 h-5 text-white" />
                          </div>
                        </div>
                        <p className="text-3xl font-bold text-yellow-600" data-testid="metric-pending-transactions">
                          {statsData?.pendingTransactions || 0}
                        </p>
                        <p className="text-xs text-yellow-700 mt-1">Need attention</p>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-sm font-semibold text-purple-900">Total Volume</h3>
                          <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                            <DollarSign className="w-5 h-5 text-white" />
                          </div>
                        </div>
                        <p className="text-3xl font-bold text-purple-600" data-testid="metric-total-volume">
                          ₱ {statsData?.totalVolume ? parseFloat(statsData.totalVolume).toLocaleString() : '0'}
                        </p>
                        <p className="text-xs text-purple-700 mt-1">Completed transactions</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Real-time Monitoring */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg font-semibold text-foreground">Pending Transactions</CardTitle>
                          <Badge className="status-badge status-pending">
                            <Clock className="w-3.5 h-3.5" />
                            {transactions.filter(t => t.status === 'pending').length} Pending
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {transactions
                            .filter((t: any) => t.status === 'pending')
                            .slice(0, 3)
                            .map((transaction: any) => (
                              <div key={transaction.id} className="bg-muted rounded-lg p-4 flex items-center justify-between">
                                <div>
                                  <p className="font-semibold text-foreground">
                                    {transaction.id} • {transaction.type === 'topup' ? 'Top Up' : 'Withdrawal'}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    ₱{parseFloat(transaction.amount).toLocaleString()} • {formatDate(transaction.createdAt)}
                                  </p>
                                </div>
                                <Button 
                                  size="sm" 
                                  onClick={() => setSelectedTransaction(transaction.id)}
                                  data-testid={`button-review-${transaction.id}`}
                                >
                                  Review
                                </Button>
                              </div>
                            ))}
                          {transactions.filter((t: any) => t.status === 'pending').length === 0 && (
                            <p className="text-sm text-muted-foreground text-center py-4">No pending transactions</p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg font-semibold text-foreground">Automation Status</CardTitle>
                          <Badge className="status-badge status-completed">
                            <CheckCircle className="w-3.5 h-3.5" />
                            Healthy
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <p className="font-semibold text-green-900">Browser Automation</p>
                              <Bot className="w-5 h-5 text-green-600" />
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-green-200 rounded-full h-2">
                                <div className="bg-green-600 h-2 rounded-full" style={{width: '98%'}}></div>
                              </div>
                              <span className="text-sm font-semibold text-green-600">98%</span>
                            </div>
                            <p className="text-xs text-green-700 mt-1">Last successful run: 2 min ago</p>
                          </div>
                          
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <p className="font-semibold text-blue-900">NexusPay Integration</p>
                              <Zap className="w-5 h-5 text-blue-600" />
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-blue-200 rounded-full h-2">
                                <div className="bg-blue-600 h-2 rounded-full" style={{width: '100%'}}></div>
                              </div>
                              <span className="text-sm font-semibold text-blue-600">100%</span>
                            </div>
                            <p className="text-xs text-blue-700 mt-1">All services operational</p>
                          </div>
                          
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <p className="font-semibold text-yellow-900">Notification Service</p>
                              <Activity className="w-5 h-5 text-yellow-600" />
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-yellow-200 rounded-full h-2">
                                <div className="bg-yellow-600 h-2 rounded-full" style={{width: '94%'}}></div>
                              </div>
                              <span className="text-sm font-semibold text-yellow-600">94%</span>
                            </div>
                            <p className="text-xs text-yellow-700 mt-1">Minor delays in SMS delivery</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Quick Actions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card className="hover:shadow-md transition cursor-pointer" data-testid="card-add-user">
                      <CardContent className="p-6 text-left">
                        <UserPlus className="w-8 h-8 text-primary mb-3" />
                        <h4 className="font-semibold text-foreground mb-1">Add User</h4>
                        <p className="text-xs text-muted-foreground">Register new player account</p>
                      </CardContent>
                    </Card>
                    
                    <Card className="hover:shadow-md transition cursor-pointer" data-testid="card-manual-topup">
                      <CardContent className="p-6 text-left">
                        <DollarSign className="w-8 h-8 text-green-600 mb-3" />
                        <h4 className="font-semibold text-foreground mb-1">Manual Top-Up</h4>
                        <p className="text-xs text-muted-foreground">Process manual deposit</p>
                      </CardContent>
                    </Card>
                    
                    <Card className="hover:shadow-md transition cursor-pointer" data-testid="card-generate-report">
                      <CardContent className="p-6 text-left">
                        <FileText className="w-8 h-8 text-blue-600 mb-3" />
                        <h4 className="font-semibold text-foreground mb-1">Generate Report</h4>
                        <p className="text-xs text-muted-foreground">Create custom analytics report</p>
                      </CardContent>
                    </Card>
                    
                    <Card className="hover:shadow-md transition cursor-pointer" data-testid="card-system-settings">
                      <CardContent className="p-6 text-left">
                        <Settings className="w-8 h-8 text-purple-600 mb-3" />
                        <h4 className="font-semibold text-foreground mb-1">System Settings</h4>
                        <p className="text-xs text-muted-foreground">Configure system parameters</p>
                      </CardContent>
                    </Card>
                  </div>
                </main>
              </TabsContent>

              {/* Transactions Tab */}
              <TabsContent value="transactions" className="mt-0">
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  {/* Filters */}
                  <Card className="mb-6">
                    <CardHeader>
                      <CardTitle>Transaction Filters</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <Label className="text-sm font-semibold text-foreground mb-2">Type</Label>
                          <Select 
                            value={filters.type} 
                            onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}
                          >
                            <SelectTrigger data-testid="admin-select-type">
                              <SelectValue placeholder="All Types" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="">All Types</SelectItem>
                              <SelectItem value="topup">Top Up</SelectItem>
                              <SelectItem value="withdrawal">Withdrawal</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <Label className="text-sm font-semibold text-foreground mb-2">Status</Label>
                          <Select 
                            value={filters.status} 
                            onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
                          >
                            <SelectTrigger data-testid="admin-select-status">
                              <SelectValue placeholder="All Statuses" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="">All Statuses</SelectItem>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="processing">Processing</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="failed">Failed</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                              <SelectItem value="refunded">Refunded</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <Label className="text-sm font-semibold text-foreground mb-2">Limit</Label>
                          <Select 
                            value={filters.limit} 
                            onValueChange={(value) => setFilters(prev => ({ ...prev, limit: value }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="25">25</SelectItem>
                              <SelectItem value="50">50</SelectItem>
                              <SelectItem value="100">100</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="flex items-end gap-2">
                          <Button 
                            variant="outline" 
                            onClick={() => setFilters({ type: "", status: "", limit: "50", offset: "0" })}
                            data-testid="button-reset-filters"
                          >
                            <RotateCcw className="w-4 h-4 mr-2" />
                            Reset
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Transactions Table */}
                  <Card className="overflow-hidden">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>All Transactions</CardTitle>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" data-testid="button-admin-export">
                            <Download className="w-4 h-4 mr-2" />
                            Export
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      {/* Table Header */}
                      <div className="hidden lg:grid grid-cols-7 gap-4 p-4 bg-muted border-b text-sm font-semibold text-foreground">
                        <div>Transaction ID</div>
                        <div>User</div>
                        <div>Type</div>
                        <div>Amount</div>
                        <div>Status</div>
                        <div>Time</div>
                        <div>Actions</div>
                      </div>

                      {/* Table Body */}
                      <div className="divide-y divide-border">
                        {transactionsLoading ? (
                          <div className="p-8 text-center">
                            <div className="shimmer w-full h-8 rounded mb-4"></div>
                            <div className="shimmer w-3/4 h-6 rounded mx-auto"></div>
                          </div>
                        ) : transactions.length === 0 ? (
                          <div className="p-8 text-center">
                            <CornerLeftUp className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-muted-foreground">No transactions found</p>
                          </div>
                        ) : (
                          transactions.map((transaction: Transaction) => (
                            <div key={transaction.id} className="grid grid-cols-1 lg:grid-cols-7 gap-4 p-4 hover:bg-muted/50 transition">
                              <div>
                                <p className="text-xs text-muted-foreground lg:hidden mb-1">Transaction ID</p>
                                <p className="font-mono text-sm font-semibold text-primary">{transaction.id}</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground lg:hidden mb-1">User</p>
                                <p className="text-sm text-foreground font-mono">{transaction.userId.substring(0, 8)}...</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground lg:hidden mb-1">Type</p>
                                <div className="flex items-center">
                                  {transaction.type === 'topup' ? (
                                    <ArrowDownCircle className="w-4 h-4 text-success mr-2" />
                                  ) : (
                                    <ArrowUpCircle className="w-4 h-4 text-destructive mr-2" />
                                  )}
                                  <span className="text-sm font-medium capitalize">{transaction.type}</span>
                                </div>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground lg:hidden mb-1">Amount</p>
                                <p className={`font-semibold ${transaction.type === 'topup' ? 'text-success' : 'text-destructive'}`}>
                                  {transaction.type === 'topup' ? '+' : '-'}₱{parseFloat(transaction.amount).toLocaleString()}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground lg:hidden mb-1">Status</p>
                                {getStatusBadge(transaction.status)}
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground lg:hidden mb-1">Time</p>
                                <p className="text-sm text-muted-foreground">{formatDate(transaction.createdAt)}</p>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setSelectedTransaction(transaction.id)}
                                  data-testid={`button-admin-view-${transaction.id}`}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                {(transaction.status === 'pending' || transaction.status === 'failed') && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleStatusUpdate(transaction.id, 'completed')}
                                    disabled={updateStatusMutation.isPending}
                                    className="text-success hover:text-success"
                                    data-testid={`button-approve-${transaction.id}`}
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                  </Button>
                                )}
                                {transaction.status === 'pending' && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleStatusUpdate(transaction.id, 'failed')}
                                    disabled={updateStatusMutation.isPending}
                                    className="text-destructive hover:text-destructive"
                                    data-testid={`button-reject-${transaction.id}`}
                                  >
                                    <AlertTriangle className="w-4 h-4" />
                                  </Button>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </main>
              </TabsContent>

              {/* Users Tab */}
              <TabsContent value="users" className="mt-0">
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <Card>
                    <CardHeader>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                          <CardTitle className="flex items-center gap-2 text-2xl text-foreground">
                            <Users className="w-6 h-6 text-primary" />
                            User Management
                          </CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">
                            Total Users: {totalUsers}
                          </p>
                        </div>
                        <div className="w-full sm:w-auto flex gap-2">
                          <Input
                            placeholder="Search users..."
                            value={userSearch}
                            onChange={(e) => setUserSearch(e.target.value)}
                            className="w-full sm:w-64"
                            data-testid="input-user-search"
                          />
                          <Button variant="outline" size="icon" data-testid="button-export-users">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      {/* Table Header */}
                      <div className="hidden lg:grid grid-cols-6 gap-4 p-4 bg-muted border-b text-sm font-semibold text-foreground">
                        <div>User ID</div>
                        <div>Email</div>
                        <div>Casino Username</div>
                        <div>Balance</div>
                        <div>Status</div>
                        <div>Actions</div>
                      </div>

                      {/* Table Body */}
                      <div className="divide-y divide-border">
                        {usersLoading ? (
                          <div className="p-8 text-center">
                            <div className="shimmer w-full h-8 rounded mb-4"></div>
                            <div className="shimmer w-3/4 h-6 rounded mx-auto"></div>
                          </div>
                        ) : users.length === 0 ? (
                          <div className="p-8 text-center">
                            <UserPlus className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-muted-foreground">No users found</p>
                          </div>
                        ) : (
                          users.map((usr: User) => (
                            <div key={usr.id} className="grid grid-cols-1 lg:grid-cols-6 gap-4 p-4 hover:bg-muted/50 transition">
                              <div>
                                <p className="text-xs text-muted-foreground lg:hidden mb-1">User ID</p>
                                <p className="font-mono text-sm font-semibold text-primary" data-testid={`text-user-id-${usr.id}`}>
                                  {usr.id.substring(0, 8)}...
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground lg:hidden mb-1">Email</p>
                                <p className="text-sm text-foreground" data-testid={`text-email-${usr.id}`}>
                                  {usr.email || 'N/A'}
                                </p>
                                {usr.firstName && usr.lastName && (
                                  <p className="text-xs text-muted-foreground">
                                    {usr.firstName} {usr.lastName}
                                  </p>
                                )}
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground lg:hidden mb-1">Casino Username</p>
                                <p className="text-sm text-foreground font-mono" data-testid={`text-casino-username-${usr.id}`}>
                                  {usr.casinoUsername || 'Not set'}
                                </p>
                                {usr.mobileNumber && (
                                  <p className="text-xs text-muted-foreground">{usr.mobileNumber}</p>
                                )}
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground lg:hidden mb-1">Balance</p>
                                <p className="text-sm font-semibold text-foreground" data-testid={`text-balance-${usr.id}`}>
                                  ₱{parseFloat(usr.balance || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground lg:hidden mb-1">Status</p>
                                {usr.isAdmin === 'true' ? (
                                  <Badge className="bg-purple-500/10 text-purple-600 border-purple-500/20" data-testid={`badge-admin-${usr.id}`}>
                                    <Shield className="w-3 h-3 mr-1" />
                                    Admin
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" data-testid={`badge-user-${usr.id}`}>
                                    User
                                  </Badge>
                                )}
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground lg:hidden mb-1">Actions</p>
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant={usr.isAdmin === 'true' ? "destructive" : "default"}
                                    size="sm"
                                    onClick={() => handleToggleAdmin(usr.id, usr.isAdmin)}
                                    disabled={updateUserAdminMutation.isPending || usr.id === user?.id}
                                    data-testid={`button-toggle-admin-${usr.id}`}
                                  >
                                    <Shield className="w-4 h-4 mr-1" />
                                    {usr.isAdmin === 'true' ? 'Remove Admin' : 'Make Admin'}
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </main>
              </TabsContent>

              {/* Reports Tab */}
              <TabsContent value="reports" className="mt-0">
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                  {/* Key Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">Total Transactions</p>
                            <p className="text-2xl font-bold text-foreground mt-1" data-testid="metric-total-transactions">
                              {statsData?.totalTransactions || 0}
                            </p>
                          </div>
                          <Activity className="w-8 h-8 text-primary opacity-50" />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">Completed</p>
                            <p className="text-2xl font-bold text-green-600 mt-1" data-testid="metric-completed">
                              {statsData?.completedTransactions || 0}
                            </p>
                          </div>
                          <CheckCircle className="w-8 h-8 text-green-600 opacity-50" />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">Pending</p>
                            <p className="text-2xl font-bold text-orange-600 mt-1" data-testid="metric-pending">
                              {statsData?.pendingTransactions || 0}
                            </p>
                          </div>
                          <Clock className="w-8 h-8 text-orange-600 opacity-50" />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">Total Volume</p>
                            <p className="text-2xl font-bold text-foreground mt-1" data-testid="metric-total-volume">
                              ₱{parseFloat(statsData?.totalVolume || '0').toLocaleString()}
                            </p>
                          </div>
                          <DollarSign className="w-8 h-8 text-primary opacity-50" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Transaction Breakdown */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-primary" />
                          Transaction Types
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <ArrowUpCircle className="w-4 h-4 text-green-600" />
                                <span className="text-sm font-medium">Top-ups</span>
                              </div>
                              <span className="text-sm font-semibold" data-testid="count-topups">
                                {transactions.filter((t: Transaction) => t.type === 'topup').length}
                              </span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                              <div 
                                className="bg-green-600 h-2 rounded-full transition-all"
                                style={{ 
                                  width: `${transactions.length > 0 ? (transactions.filter((t: Transaction) => t.type === 'topup').length / transactions.length) * 100 : 0}%` 
                                }}
                              />
                            </div>
                          </div>
                          
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <ArrowDownCircle className="w-4 h-4 text-blue-600" />
                                <span className="text-sm font-medium">Withdrawals</span>
                              </div>
                              <span className="text-sm font-semibold" data-testid="count-withdrawals">
                                {transactions.filter((t: Transaction) => t.type === 'withdrawal').length}
                              </span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full transition-all"
                                style={{ 
                                  width: `${transactions.length > 0 ? (transactions.filter((t: Transaction) => t.type === 'withdrawal').length / transactions.length) * 100 : 0}%` 
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Activity className="w-5 h-5 text-primary" />
                          Status Distribution
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {['completed', 'pending', 'processing', 'failed'].map((status) => {
                            const count = transactions.filter((t: Transaction) => t.status === status).length;
                            const percentage = transactions.length > 0 ? (count / transactions.length) * 100 : 0;
                            const colors = {
                              completed: 'bg-green-600',
                              pending: 'bg-orange-600',
                              processing: 'bg-blue-600',
                              failed: 'bg-red-600',
                            };
                            
                            return (
                              <div key={status}>
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-sm font-medium capitalize">{status}</span>
                                  <span className="text-sm font-semibold" data-testid={`count-status-${status}`}>{count}</span>
                                </div>
                                <div className="w-full bg-muted rounded-full h-2">
                                  <div 
                                    className={`${colors[status as keyof typeof colors]} h-2 rounded-full transition-all`}
                                    style={{ width: `${percentage}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Recent Activity */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-primary" />
                        Recent Transactions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {transactions.slice(0, 5).map((txn: Transaction) => (
                          <div key={txn.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <div className="flex items-center gap-3">
                              {txn.type === 'topup' ? (
                                <ArrowUpCircle className="w-5 h-5 text-green-600" />
                              ) : (
                                <ArrowDownCircle className="w-5 h-5 text-blue-600" />
                              )}
                              <div>
                                <p className="text-sm font-medium">{txn.id}</p>
                                <p className="text-xs text-muted-foreground">
                                  {formatDate(txn.createdAt)}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold">₱{parseFloat(txn.amount).toLocaleString()}</p>
                              {getStatusBadge(txn.status)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </main>
              </TabsContent>

              {/* Automation Tab */}
              <TabsContent value="automation" className="mt-0">
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                  {/* Automation Status */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">Automation Status</p>
                            <p className="text-lg font-bold text-foreground mt-1" data-testid="automation-status">
                              <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                                <Zap className="w-3 h-3 mr-1" />
                                Ready
                              </Badge>
                            </p>
                          </div>
                          <Bot className="w-8 h-8 text-primary opacity-50" />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">Pending in Queue</p>
                            <p className="text-2xl font-bold text-foreground mt-1" data-testid="pending-queue">
                              {transactions.filter((t: Transaction) => t.status === 'pending').length}
                            </p>
                          </div>
                          <Clock className="w-8 h-8 text-orange-600 opacity-50" />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">Processed Today</p>
                            <p className="text-2xl font-bold text-green-600 mt-1" data-testid="processed-today">
                              {transactions.filter((t: Transaction) => t.status === 'completed').length}
                            </p>
                          </div>
                          <Activity className="w-8 h-8 text-green-600 opacity-50" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Automation Controls */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Settings className="w-5 h-5 text-primary" />
                        Automation Controls
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                          <div>
                            <p className="font-medium">747 Casino Integration</p>
                            <p className="text-sm text-muted-foreground">Automate chip loading and unloading</p>
                          </div>
                          <Button variant="outline" data-testid="button-toggle-automation">
                            <Zap className="w-4 h-4 mr-2" />
                            Configure
                          </Button>
                        </div>
                        
                        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                          <div>
                            <p className="font-medium">Auto-Process Transactions</p>
                            <p className="text-sm text-muted-foreground">Automatically process pending transactions</p>
                          </div>
                          <Button variant="outline" disabled data-testid="button-auto-process">
                            Coming Soon
                          </Button>
                        </div>
                        
                        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                          <div>
                            <p className="font-medium">Browser Session</p>
                            <p className="text-sm text-muted-foreground">Headless browser for automation</p>
                          </div>
                          <Button variant="outline" disabled data-testid="button-browser-session">
                            Not Connected
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Automation Queue */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-primary" />
                          Automation Queue
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {transactions.filter((t: Transaction) => t.status === 'pending').slice(0, 5).length > 0 ? (
                            transactions.filter((t: Transaction) => t.status === 'pending').slice(0, 5).map((txn: Transaction, idx: number) => (
                              <div key={txn.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                <div className="flex items-center gap-3">
                                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                                    {idx + 1}
                                  </span>
                                  <div>
                                    <p className="text-sm font-medium">{txn.id}</p>
                                    <p className="text-xs text-muted-foreground capitalize">{txn.type}</p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm font-semibold">₱{parseFloat(txn.amount).toLocaleString()}</p>
                                  <p className="text-xs text-muted-foreground">Queued</p>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-8">
                              <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-2 opacity-50" />
                              <p className="text-sm text-muted-foreground">No pending items in queue</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Activity className="w-5 h-5 text-primary" />
                          Activity Log
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                            <div className="w-2 h-2 rounded-full bg-green-600 mt-2"></div>
                            <div className="flex-1">
                              <p className="text-sm font-medium">System Ready</p>
                              <p className="text-xs text-muted-foreground">Automation engine initialized successfully</p>
                              <p className="text-xs text-muted-foreground mt-1">Just now</p>
                            </div>
                          </div>
                          
                          <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                            <div className="w-2 h-2 rounded-full bg-blue-600 mt-2"></div>
                            <div className="flex-1">
                              <p className="text-sm font-medium">Browser Session</p>
                              <p className="text-xs text-muted-foreground">Waiting for 747 Casino connection</p>
                              <p className="text-xs text-muted-foreground mt-1">2 minutes ago</p>
                            </div>
                          </div>
                          
                          <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                            <div className="w-2 h-2 rounded-full bg-yellow-600 mt-2"></div>
                            <div className="flex-1">
                              <p className="text-sm font-medium">Configuration</p>
                              <p className="text-xs text-muted-foreground">Automation settings loaded</p>
                              <p className="text-xs text-muted-foreground mt-1">5 minutes ago</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Configuration Info */}
                  <Card className="border-dashed">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-blue-500/10">
                          <Settings className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-foreground mb-2">Setup Required</h4>
                          <p className="text-sm text-muted-foreground mb-3">
                            To enable browser automation, you'll need to configure the 747 Casino integration with your agent credentials.
                            This will allow the system to automatically process chip top-ups and withdrawals.
                          </p>
                          <Button variant="outline" disabled>
                            <Settings className="w-4 h-4 mr-2" />
                            Configure Integration
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </main>
              </TabsContent>
            </Tabs>
          </div>
        </div>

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
