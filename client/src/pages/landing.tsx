import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertCircle, Zap, LogIn, UserPlus, ArrowLeft, Shield } from "lucide-react";

export default function Landing() {
  const [screen, setScreen] = useState<'login' | 'register'>('login');

  const LoginScreen = () => (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <div className="w-full max-w-md">
        <Card className="overflow-hidden border-border shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-primary to-destructive p-8 text-center">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full mx-auto mb-4 flex items-center justify-center">
              <Zap className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-display font-bold text-white mb-2">Team Pachinko</h1>
            <p className="text-white/90 text-sm">Loading Station</p>
          </CardHeader>
          
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-display font-bold text-foreground mb-2">Welcome Back</h2>
              <p className="text-muted-foreground">Sign in to manage your transactions</p>
            </div>
            
            <form className="space-y-5">
              <div>
                <Label className="text-sm font-semibold text-foreground mb-2 flex items-center">
                  <LogIn className="w-4 h-4 mr-1" />
                  Casino Username
                </Label>
                <Input 
                  type="text" 
                  placeholder="Enter your 747 username"
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-ring"
                />
              </div>
              
              <div>
                <Label className="text-sm font-semibold text-foreground mb-2 flex items-center">
                  <Shield className="w-4 h-4 mr-1" />
                  Password
                </Label>
                <Input 
                  type="password" 
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-ring"
                />
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <Checkbox id="remember" />
                  <Label htmlFor="remember" className="text-foreground">Remember me</Label>
                </div>
                <a href="#" className="text-primary hover:underline font-medium">Forgot Password?</a>
              </div>
              
              <Button 
                type="button"
                onClick={() => window.location.href = '/api/login'}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3.5 rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                data-testid="button-signin"
              >
                <LogIn className="w-5 h-5 mr-2" />
                Sign In
              </Button>
            </form>
            
            <div className="mt-8 pt-6 border-t border-border text-center">
              <p className="text-sm text-muted-foreground mb-2">New to Team Pachinko?</p>
              <Button 
                variant="ghost"
                onClick={() => setScreen('register')}
                className="text-primary font-semibold hover:underline"
                data-testid="button-register"
              >
                Register Now
                <UserPlus className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </CardContent>
        </Card>
        
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground flex items-center justify-center">
            <Shield className="w-3.5 h-3.5 mr-1.5 text-success" />
            Secured with 256-bit encryption
          </p>
        </div>
      </div>
    </div>
  );

  const RegisterScreen = () => (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-accent/5 via-background to-primary/5">
      <div className="w-full max-w-md">
        <Card className="overflow-hidden border-border shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-accent to-primary p-6 text-center relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setScreen('login')}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl font-display font-bold text-white">Create Account</h1>
            <p className="text-white/90 text-sm mt-1">Join Team Pachinko today</p>
          </CardHeader>
          
          <CardContent className="p-8">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-start">
              <AlertCircle className="w-5 h-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-blue-900">Only existing 747 Casino players can register. Your account will be verified against our database.</p>
            </div>
            
            <form className="space-y-4">
              <div>
                <Label className="text-sm font-semibold text-foreground mb-2">
                  747 Casino Username *
                </Label>
                <Input 
                  type="text" 
                  placeholder="Your existing 747 username"
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background"
                  data-testid="input-casino-username"
                  required
                />
                <p className="text-xs text-muted-foreground mt-1.5">This will be verified with 747 Casino database</p>
              </div>
              
              <div>
                <Label className="text-sm font-semibold text-foreground mb-2">
                  Email Address *
                </Label>
                <Input 
                  type="email" 
                  placeholder="your.email@example.com"
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background"
                  data-testid="input-email"
                  required
                />
              </div>
              
              <div>
                <Label className="text-sm font-semibold text-foreground mb-2">
                  Mobile Number *
                </Label>
                <Input 
                  type="tel" 
                  placeholder="+63 XXX XXX XXXX"
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background"
                  data-testid="input-mobile"
                  required
                />
              </div>
              
              <div>
                <Label className="text-sm font-semibold text-foreground mb-2">
                  Password *
                </Label>
                <Input 
                  type="password" 
                  placeholder="Create a strong password"
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background"
                  data-testid="input-password"
                  required
                />
                <p className="text-xs text-muted-foreground mt-1.5">Min. 8 characters, include uppercase, lowercase & number</p>
              </div>
              
              <div>
                <Label className="text-sm font-semibold text-foreground mb-2">
                  Confirm Password *
                </Label>
                <Input 
                  type="password" 
                  placeholder="Re-enter your password"
                  className="w-full px-4 py-3 border border-input rounded-lg bg-background"
                  data-testid="input-confirm-password"
                  required
                />
              </div>
              
              <div className="flex items-start pt-2">
                <Checkbox className="mt-0.5 mr-3" required />
                <Label className="text-sm text-foreground">
                  I agree to the <a href="#" className="text-primary hover:underline font-medium">Terms of Service</a> and <a href="#" className="text-primary hover:underline font-medium">Privacy Policy</a>
                </Label>
              </div>
              
              <Button 
                type="button"
                onClick={() => window.location.href = '/api/login'}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3.5 rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                data-testid="button-create-account"
              >
                <UserPlus className="w-5 h-5 mr-2" />
                Create Account
              </Button>
            </form>
            
            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Already have an account? 
                <Button
                  variant="ghost"
                  onClick={() => setScreen('login')}
                  className="text-primary font-semibold hover:underline ml-1 p-0 h-auto"
                >
                  Sign In
                </Button>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return screen === 'login' ? <LoginScreen /> : <RegisterScreen />;
}
