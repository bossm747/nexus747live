import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { 
  Wallet, 
  PlusCircle, 
  MinusCircle, 
  BarChart3, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  ArrowRight,
  Activity,
  ArrowUpCircle,
  ArrowDownCircle
} from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  
  const { data: transactionsData } = useQuery<{ transactions: any[]; total: number }>({
    queryKey: ['/api/transactions'],
    enabled: !!user,
  });

  const { data: statsData } = useQuery<{ totalTransactions: number; completedTransactions: number; pendingTransactions: number; totalVolume: string }>({
    queryKey: ['/api/admin/stats'],
    enabled: !!user?.isAdmin,
  });

  const recentTransactions = transactionsData?.transactions?.slice(0, 5) || [];
  const totalTransactions = transactionsData?.total || 0;
  
  // Calculate stats from transactions
  const completedCount = recentTransactions.filter((t: any) => t.status === 'completed').length;
  const pendingCount = recentTransactions.filter((t: any) => t.status === 'pending' || t.status === 'processing').length;
  const monthlyVolume = recentTransactions
    .filter((t: any) => t.status === 'completed')
    .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0);

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { className: "status-pending", icon: <Clock className="w-3.5 h-3.5" />, text: "Pending" },
      processing: { className: "status-processing", icon: <Clock className="w-3.5 h-3.5 animate-pulse" />, text: "Processing" },
      completed: { className: "status-completed", icon: <CheckCircle className="w-3.5 h-3.5" />, text: "Completed" },
      failed: { className: "status-failed", icon: <CheckCircle className="w-3.5 h-3.5" />, text: "Failed" },
      cancelled: { className: "status-cancelled", icon: <CheckCircle className="w-3.5 h-3.5" />, text: "Cancelled" },
      refunded: { className: "status-refunded", icon: <CheckCircle className="w-3.5 h-3.5" />, text: "Refunded" },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return (
      <Badge className={`status-badge ${config.className}`}>
        {config.icon}
        {config.text}
      </Badge>
    );
  };

  return (
    <Layout>
      <div className="p-4 lg:p-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's your account overview.</p>
        </div>

        {/* Balance Card */}
        <div className="bg-gradient-to-br from-primary via-primary to-secondary rounded-2xl p-8 mb-8 shadow-2xl text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/20 rounded-full -translate-y-32 translate-x-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary/30 rounded-full translate-y-24 -translate-x-24"></div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-white/80 text-sm mb-2">Available Balance</p>
                <h2 className="text-5xl font-display font-bold" data-testid="text-balance">
                  ₱ {user?.balance ? parseFloat(user.balance).toLocaleString() : '0.00'}
                </h2>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <Wallet className="w-8 h-8" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-8">
              <Link href="/topup">
                <Button 
                  className="bg-secondary text-white hover:bg-secondary/90 font-semibold py-4 rounded-xl transition-all transform hover:scale-105 shadow-lg w-full"
                  data-testid="button-topup"
                >
                  <PlusCircle className="w-5 h-5 mr-2" />
                  Top Up
                </Button>
              </Link>
              <Link href="/withdraw">
                <Button 
                  className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white font-semibold py-4 rounded-xl transition-all transform hover:scale-105 w-full"
                  data-testid="button-withdraw"
                >
                  <MinusCircle className="w-5 h-5 mr-2" />
                  Withdraw
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mb-8">
          <h3 className="text-xl font-display font-bold text-foreground mb-4 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2 text-primary" />
            Quick Stats
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5 border border-secondary/20 hover:shadow-lg transition">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-secondary" />
                  </div>
                  <span className="text-xs font-semibold text-secondary bg-secondary/10 px-3 py-1 rounded-full">This Month</span>
                </div>
                <h4 className="text-3xl font-display font-bold text-foreground mb-1" data-testid="text-completed-count">
                  {completedCount}
                </h4>
                <p className="text-sm text-muted-foreground">Completed Transactions</p>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-yellow-50 to-amber-50 border border-yellow-100 hover:shadow-lg transition">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-warning/10 rounded-xl flex items-center justify-center">
                    <Clock className="w-6 h-6 text-warning" />
                  </div>
                  <span className="text-xs font-semibold text-warning bg-warning/10 px-3 py-1 rounded-full">Active</span>
                </div>
                <h4 className="text-3xl font-display font-bold text-foreground mb-1" data-testid="text-pending-count">
                  {pendingCount}
                </h4>
                <p className="text-sm text-muted-foreground">Pending Transactions</p>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 hover:shadow-lg transition">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-primary" />
                  </div>
                  <span className="text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">This Month</span>
                </div>
                <h4 className="text-3xl font-display font-bold text-foreground mb-1" data-testid="text-monthly-volume">
                  ₱ {monthlyVolume.toLocaleString()}
                </h4>
                <p className="text-sm text-muted-foreground">Total Transaction Volume</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Transactions */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-display font-bold text-foreground flex items-center">
              <Activity className="w-5 h-5 mr-2 text-primary" />
              Recent Transactions
            </h3>
            <Link href="/history">
              <Button variant="ghost" className="text-sm text-primary hover:underline font-medium">
                View All
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
          
          {recentTransactions.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No transactions found</p>
                <p className="text-sm text-muted-foreground mt-2">Start by making your first transaction</p>
              </CardContent>
            </Card>
          ) : (
            <Card className="divide-y divide-border">
              {recentTransactions.map((transaction: any) => (
                <div 
                  key={transaction.id} 
                  className="p-4 hover:bg-muted/50 transition cursor-pointer"
                  data-testid={`transaction-${transaction.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center flex-1">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 ${
                        transaction.type === 'topup' ? 'bg-secondary/10' : 'bg-destructive/10'
                      }`}>
                        {transaction.type === 'topup' ? (
                          <ArrowDownCircle className="w-6 h-6 text-secondary" />
                        ) : (
                          <ArrowUpCircle className="w-6 h-6 text-destructive" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center mb-1">
                          <h4 className="font-semibold text-foreground mr-2">
                            {transaction.type === 'topup' ? 'Top Up' : 'Withdrawal'}
                          </h4>
                          {getStatusBadge(transaction.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          <span className="font-mono">{transaction.id}</span> • 
                          <span className="ml-1">
                            {new Date(transaction.createdAt).toLocaleDateString()}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className={`text-lg font-bold ${
                        transaction.type === 'topup' ? 'text-secondary' : 'text-destructive'
                      }`}>
                        {transaction.type === 'topup' ? '+' : '-'}₱ {parseFloat(transaction.amount).toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {transaction.paymentMethod?.replace('_', ' ')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
}
