import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useLocationData } from "@/hooks/useLocationTracking";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { apiRequest } from "@/lib/queryClient";
import { 
  ArrowLeft,
  AlertTriangle,
  User,
  Wallet,
  Coins,
  CreditCard,
  Clock,
  Send
} from "lucide-react";

export default function Withdraw() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [amount, setAmount] = useState("");
  const [withdrawMethod, setWithdrawMethod] = useState("gcash");
  const [recipientAccount, setRecipientAccount] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [password, setPassword] = useState("");
  const { getLocationAndDevice } = useLocationData();

  const createTransactionMutation = useMutation({
    mutationFn: async (transactionData: any) => {
      return await apiRequest("POST", "/api/transactions", transactionData);
    },
    onSuccess: () => {
      toast({
        title: "Withdrawal Request Submitted",
        description: "Your withdrawal request is being processed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      navigate("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create withdrawal request",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const withdrawAmount = parseFloat(amount);
    const userBalance = parseFloat(user?.balance || '0');
    
    if (!amount || withdrawAmount < 500) {
      toast({
        title: "Invalid Amount",
        description: "Minimum withdrawal amount is ₱500",
        variant: "destructive",
      });
      return;
    }

    if (withdrawAmount > userBalance) {
      toast({
        title: "Insufficient Balance",
        description: "Withdrawal amount exceeds available balance",
        variant: "destructive",
      });
      return;
    }

    if (!recipientAccount) {
      toast({
        title: "Account Required",
        description: "Please provide recipient account details",
        variant: "destructive",
      });
      return;
    }

    if (!password) {
      toast({
        title: "Password Required",
        description: "Please enter your password for security verification",
        variant: "destructive",
      });
      return;
    }

    const locationData = await getLocationAndDevice();

    createTransactionMutation.mutate({
      type: "withdrawal",
      amount: withdrawAmount.toString(),
      paymentMethod: withdrawMethod,
      recipientAccount,
      recipientName,
      status: "pending",
      ...locationData,
    });
  };

  const userBalance = parseFloat(user?.balance || '0');
  const withdrawAmount = amount ? parseFloat(amount) : 0;
  const processingFee = 0; // No fees for most methods
  const netAmount = withdrawAmount - processingFee;

  return (
    <Layout>
      <div className="p-4 lg:p-8">
        {/* Page Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-4 text-muted-foreground hover:text-foreground"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Dashboard
          </Button>
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">Withdraw Chips</h1>
          <p className="text-muted-foreground">Transfer funds from your 747 Casino account</p>
        </div>

        {/* Warning Alert */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 flex items-start">
          <AlertTriangle className="w-5 h-5 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-yellow-900 mb-1">Processing Time</p>
            <p className="text-sm text-yellow-800">Withdrawals are processed within 15-30 minutes during business hours (8 AM - 10 PM PHT). Please ensure your casino balance is sufficient.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Withdrawal Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Casino Username */}
                  <div>
                    <Label className="text-sm font-semibold text-foreground mb-2 flex items-center">
                      <User className="w-4 h-4 mr-1" />
                      747 Casino Username
                    </Label>
                    <Input 
                      type="text" 
                      value={user?.casinoUsername || "Not set"}
                      disabled
                      className="font-mono"
                      data-testid="input-username"
                    />
                  </div>

                  {/* Available Balance */}
                  <div>
                    <Label className="text-sm font-semibold text-foreground mb-2 flex items-center">
                      <Wallet className="w-4 h-4 mr-1" />
                      Available Balance
                    </Label>
                    <div className="bg-gradient-to-r from-success/10 to-success/5 border border-success/20 rounded-lg p-4">
                      <p className="text-3xl font-display font-bold text-success" data-testid="text-available-balance">
                        ₱ {userBalance.toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Last updated: Just now
                      </p>
                    </div>
                  </div>

                  {/* Withdrawal Amount */}
                  <div>
                    <Label className="text-sm font-semibold text-foreground mb-2 flex items-center">
                      <Coins className="w-4 h-4 mr-1" />
                      Withdrawal Amount (₱)
                    </Label>
                    <Input 
                      type="number" 
                      placeholder="Enter amount"
                      min="500"
                      max="100000"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="text-lg font-bold"
                      data-testid="input-amount"
                      required
                    />
                    <p className="text-xs text-muted-foreground mt-2">Min: ₱500 • Max: ₱100,000 per transaction • Daily limit: ₱300,000</p>
                  </div>

                  {/* Withdrawal Method */}
                  <div>
                    <Label className="text-sm font-semibold text-foreground mb-3 flex items-center">
                      <CreditCard className="w-4 h-4 mr-1" />
                      Withdrawal Method
                    </Label>
                    <RadioGroup value={withdrawMethod} onValueChange={setWithdrawMethod}>
                      <div className="space-y-3">
                        {/* GCash */}
                        <div className="flex items-center p-4 border-2 border-input rounded-lg hover:border-primary">
                          <RadioGroupItem value="gcash" id="gcash-withdraw" className="mr-4" />
                          <Label htmlFor="gcash-withdraw" className="flex-1 cursor-pointer">
                            <div className="flex items-center">
                              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold mr-3">G</div>
                              <div>
                                <p className="font-semibold text-foreground">GCash</p>
                                <p className="text-xs text-muted-foreground">Instant transfer to your GCash wallet</p>
                              </div>
                            </div>
                            {withdrawMethod === "gcash" && (
                              <Input 
                                type="tel" 
                                placeholder="Enter GCash number (09XX XXX XXXX)"
                                value={recipientAccount}
                                onChange={(e) => setRecipientAccount(e.target.value)}
                                className="mt-2"
                                data-testid="input-gcash-number"
                              />
                            )}
                          </Label>
                        </div>

                        {/* Maya */}
                        <div className="flex items-center p-4 border-2 border-input rounded-lg hover:border-primary">
                          <RadioGroupItem value="maya" id="maya-withdraw" className="mr-4" />
                          <Label htmlFor="maya-withdraw" className="flex-1 cursor-pointer">
                            <div className="flex items-center">
                              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center text-white font-bold mr-3">M</div>
                              <div>
                                <p className="font-semibold text-foreground">Maya</p>
                                <p className="text-xs text-muted-foreground">Direct to Maya wallet</p>
                              </div>
                            </div>
                            {withdrawMethod === "maya" && (
                              <Input 
                                type="tel" 
                                placeholder="Enter Maya number (09XX XXX XXXX)"
                                value={recipientAccount}
                                onChange={(e) => setRecipientAccount(e.target.value)}
                                className="mt-2"
                                data-testid="input-maya-number"
                              />
                            )}
                          </Label>
                        </div>

                        {/* Bank Transfer */}
                        <div className="flex items-center p-4 border-2 border-input rounded-lg hover:border-primary">
                          <RadioGroupItem value="bank_transfer" id="bank-withdraw" className="mr-4" />
                          <Label htmlFor="bank-withdraw" className="flex-1 cursor-pointer">
                            <div className="flex items-center">
                              <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center text-white">
                                <CreditCard className="w-5 h-5" />
                              </div>
                              <div className="ml-3">
                                <p className="font-semibold text-foreground">Bank Transfer</p>
                                <p className="text-xs text-muted-foreground">Direct bank deposit (1-2 business days)</p>
                              </div>
                            </div>
                            {withdrawMethod === "bank_transfer" && (
                              <div className="space-y-2 mt-2">
                                <Input 
                                  type="text" 
                                  placeholder="Account Number"
                                  value={recipientAccount}
                                  onChange={(e) => setRecipientAccount(e.target.value)}
                                  data-testid="input-account-number"
                                />
                              </div>
                            )}
                          </Label>
                        </div>
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Recipient Name */}
                  <div>
                    <Label className="text-sm font-semibold text-foreground mb-2">
                      Account Name *
                    </Label>
                    <Input 
                      type="text" 
                      placeholder="Juan Dela Cruz"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      data-testid="input-recipient-name"
                      required
                    />
                    <p className="text-xs text-muted-foreground mt-1">Must match your registered name</p>
                  </div>

                  {/* Security Verification */}
                  <div className="bg-muted rounded-lg p-4">
                    <p className="text-sm font-semibold text-foreground mb-3 flex items-center">
                      <CreditCard className="w-4 h-4 mr-1 text-primary" />
                      Security Verification
                    </p>
                    <Input 
                      type="password" 
                      placeholder="Re-enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-background"
                      data-testid="input-password"
                      required
                    />
                    <p className="text-xs text-muted-foreground mt-2">For your security, please confirm your password to proceed</p>
                  </div>

                  {/* Submit Button */}
                  <Button 
                    type="submit"
                    disabled={createTransactionMutation.isPending}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                    data-testid="button-submit"
                  >
                    {createTransactionMutation.isPending ? (
                      "Processing..."
                    ) : (
                      <>
                        <Send className="w-5 h-5 mr-2" />
                        Request Withdrawal
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4 mb-6">
              <CardHeader>
                <CardTitle className="font-display">Withdrawal Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Withdrawal Amount</span>
                    <span className="font-semibold text-foreground" data-testid="text-withdrawal-amount">
                      ₱ {withdrawAmount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Processing Fee</span>
                    <span className="font-semibold text-foreground" data-testid="text-processing-fee">
                      ₱ {processingFee.toFixed(2)}
                    </span>
                  </div>
                  <div className="border-t border-border pt-3">
                    <div className="flex justify-between">
                      <span className="font-semibold text-foreground">You'll Receive</span>
                      <span className="font-bold text-xl text-success" data-testid="text-net-amount">
                        ₱ {netAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Processing Time */}
                <div className="bg-muted rounded-lg p-4">
                  <h4 className="font-semibold text-sm text-foreground mb-3 flex items-center">
                    <Clock className="w-4 h-4 mr-2 text-primary" />
                    Processing Time
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start">
                      <div className="w-3 h-3 bg-blue-500 rounded-full mr-2 mt-1 flex-shrink-0"></div>
                      GCash/Maya: 15-30 minutes
                    </li>
                    <li className="flex items-start">
                      <div className="w-3 h-3 bg-purple-500 rounded-full mr-2 mt-1 flex-shrink-0"></div>
                      Bank: 1-2 business days
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Recent Withdrawals */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-foreground">Recent Withdrawals</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="font-mono text-xs text-muted-foreground">3 days ago</p>
                    <p className="font-semibold text-foreground">₱ 8,000.00</p>
                  </div>
                  <div>
                    <p className="font-mono text-xs text-muted-foreground">1 week ago</p>
                    <p className="font-semibold text-foreground">₱ 5,500.00</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
