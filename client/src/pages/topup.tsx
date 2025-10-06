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
import { Checkbox } from "@/components/ui/checkbox";
import { apiRequest } from "@/lib/queryClient";
import { 
  ArrowLeft, 
  Info,
  User,
  Coins,
  CreditCard,
  Sparkles,
  Check,
  ArrowRight
} from "lucide-react";

export default function TopUp() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("gcash");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const { getLocationAndDevice } = useLocationData();

  const createTransactionMutation = useMutation({
    mutationFn: async (transactionData: any) => {
      return await apiRequest("POST", "/api/transactions", transactionData);
    },
    onSuccess: () => {
      toast({
        title: "Transaction Created",
        description: "Your top-up request has been submitted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      navigate("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create transaction",
        variant: "destructive",
      });
    },
  });

  const quickAmounts = [500, 1000, 2000, 5000];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) < 100) {
      toast({
        title: "Invalid Amount",
        description: "Minimum top-up amount is ₱100",
        variant: "destructive",
      });
      return;
    }

    if (!termsAccepted) {
      toast({
        title: "Terms Required",
        description: "Please accept the terms and conditions to continue",
        variant: "destructive",
      });
      return;
    }

    const locationData = await getLocationAndDevice();

    createTransactionMutation.mutate({
      type: "topup",
      amount: parseFloat(amount).toString(),
      paymentMethod,
      status: "pending",
      ...locationData,
    });
  };

  const totalAmount = amount ? parseFloat(amount) : 0;
  const processingFee = 0; // No fees for most methods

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
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">Top Up Chips</h1>
          <p className="text-muted-foreground">Add funds to your 747 Casino account</p>
        </div>

        {/* Info Alert */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-start">
          <Info className="w-5 h-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-blue-900 mb-1">Quick Processing</p>
            <p className="text-sm text-blue-800">Funds will be credited to your 747 Casino account within 2-5 minutes after payment confirmation.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Top-up Form */}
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

                  {/* Amount Input */}
                  <div>
                    <Label className="text-sm font-semibold text-foreground mb-2 flex items-center">
                      <Coins className="w-4 h-4 mr-1" />
                      Amount (₱)
                    </Label>
                    <Input 
                      type="number" 
                      placeholder="Enter amount"
                      min="100"
                      max="50000"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="text-lg font-bold"
                      data-testid="input-amount"
                      required
                    />
                    <p className="text-xs text-muted-foreground mt-2">Min: ₱100 • Max: ₱50,000 per transaction • Daily limit: ₱200,000</p>
                  </div>

                  {/* Quick Amount Buttons */}
                  <div>
                    <p className="text-sm font-semibold text-foreground mb-3">Quick Select</p>
                    <div className="grid grid-cols-4 gap-3">
                      {quickAmounts.map((quickAmount) => (
                        <Button 
                          key={quickAmount}
                          type="button"
                          variant="outline"
                          onClick={() => setAmount(quickAmount.toString())}
                          className="font-semibold"
                          data-testid={`button-quick-${quickAmount}`}
                        >
                          ₱{quickAmount}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div>
                    <Label className="text-sm font-semibold text-foreground mb-3 flex items-center">
                      <CreditCard className="w-4 h-4 mr-1" />
                      Payment Method
                    </Label>
                    <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                      <div className="space-y-3">
                        {/* GCash */}
                        <div className="flex items-center p-4 border-2 border-input rounded-lg hover:border-primary">
                          <RadioGroupItem value="gcash" id="gcash" className="mr-4" />
                          <Label htmlFor="gcash" className="flex-1 cursor-pointer">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold mr-3">G</div>
                                <div>
                                  <p className="font-semibold text-foreground">GCash</p>
                                  <p className="text-xs text-muted-foreground">Instant transfer</p>
                                </div>
                              </div>
                              <span className="text-xs font-semibold text-success bg-success/10 px-2 py-1 rounded">No Fee</span>
                            </div>
                          </Label>
                        </div>

                        {/* Maya */}
                        <div className="flex items-center p-4 border-2 border-input rounded-lg hover:border-primary">
                          <RadioGroupItem value="maya" id="maya" className="mr-4" />
                          <Label htmlFor="maya" className="flex-1 cursor-pointer">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center text-white font-bold mr-3">M</div>
                                <div>
                                  <p className="font-semibold text-foreground">Maya</p>
                                  <p className="text-xs text-muted-foreground">Instant transfer</p>
                                </div>
                              </div>
                              <span className="text-xs font-semibold text-success bg-success/10 px-2 py-1 rounded">No Fee</span>
                            </div>
                          </Label>
                        </div>

                        {/* Bank Transfer */}
                        <div className="flex items-center p-4 border-2 border-input rounded-lg hover:border-primary">
                          <RadioGroupItem value="bank_transfer" id="bank_transfer" className="mr-4" />
                          <Label htmlFor="bank_transfer" className="flex-1 cursor-pointer">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center text-white">
                                  <CreditCard className="w-5 h-5" />
                                </div>
                                <div className="ml-3">
                                  <p className="font-semibold text-foreground">Bank Transfer</p>
                                  <p className="text-xs text-muted-foreground">5-10 minutes</p>
                                </div>
                              </div>
                              <span className="text-xs text-muted-foreground">₱15 fee</span>
                            </div>
                          </Label>
                        </div>

                        {/* NexusPay */}
                        <div className="flex items-center p-4 border-2 border-input rounded-lg hover:border-primary">
                          <RadioGroupItem value="nexuspay" id="nexuspay" className="mr-4" />
                          <Label htmlFor="nexuspay" className="flex-1 cursor-pointer">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center text-white">
                                  <CreditCard className="w-5 h-5" />
                                </div>
                                <div className="ml-3">
                                  <p className="font-semibold text-foreground">NexusPay Wallet</p>
                                  <p className="text-xs text-muted-foreground">Fastest option</p>
                                </div>
                              </div>
                              <span className="text-xs font-semibold text-success bg-success/10 px-2 py-1 rounded">No Fee</span>
                            </div>
                          </Label>
                        </div>
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Terms Checkbox */}
                  <div className="flex items-start">
                    <Checkbox 
                      id="terms"
                      checked={termsAccepted}
                      onCheckedChange={(checked) => setTermsAccepted(checked as boolean)}
                      className="mt-0.5 mr-3"
                    />
                    <Label htmlFor="terms" className="text-sm text-foreground">
                      I agree to the <a href="#" className="text-primary hover:underline font-medium">Terms and Conditions</a> and understand that all transactions are final.
                    </Label>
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
                        <ArrowRight className="w-5 h-5 mr-2" />
                        Proceed to Payment
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="font-display">Transaction Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Top-up Amount</span>
                    <span className="font-semibold text-foreground" data-testid="text-summary-amount">
                      ₱ {totalAmount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Processing Fee</span>
                    <span className="font-semibold text-success" data-testid="text-processing-fee">
                      ₱ {processingFee.toFixed(2)}
                    </span>
                  </div>
                  <div className="border-t border-border pt-3">
                    <div className="flex justify-between">
                      <span className="font-semibold text-foreground">Total</span>
                      <span className="font-bold text-xl text-primary" data-testid="text-total-amount">
                        ₱ {(totalAmount + processingFee).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Benefits */}
                <div className="bg-muted rounded-lg p-4">
                  <h4 className="font-semibold text-sm text-foreground mb-3 flex items-center">
                    <Sparkles className="w-4 h-4 mr-2 text-accent" />
                    Benefits
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {[
                      "Instant crediting (2-5 min)",
                      "Secure payment gateway",
                      "24/7 automated processing",
                      "Email & SMS confirmation"
                    ].map((benefit, index) => (
                      <li key={index} className="flex items-start">
                        <Check className="w-4 h-4 text-success mr-2 mt-0.5 flex-shrink-0" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
