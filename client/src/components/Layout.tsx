import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { 
  Menu, 
  X, 
  Zap, 
  LayoutDashboard, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  History, 
  User, 
  Shield, 
  LogOut, 
  Bell 
} from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Zap className="w-6 h-6 text-primary" />
          </div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const navigationItems = [
    { 
      href: "/", 
      label: "Dashboard", 
      icon: LayoutDashboard,
      active: location === "/"
    },
    { 
      href: "/topup", 
      label: "Top Up", 
      icon: ArrowDownCircle,
      active: location === "/topup"
    },
    { 
      href: "/withdraw", 
      label: "Withdraw", 
      icon: ArrowUpCircle,
      active: location === "/withdraw"
    },
    { 
      href: "/history", 
      label: "Transaction History", 
      icon: History,
      active: location === "/history"
    },
    { 
      href: "/profile", 
      label: "Profile & Settings", 
      icon: User,
      active: location === "/profile"
    },
  ];

  // Add admin panel if user is admin
  if (user?.isAdmin === 'true') {
    navigationItems.push({
      href: "/admin",
      label: "Admin Panel",
      icon: Shield,
      active: location === "/admin"
    });
  }

  const NavLink = ({ href, label, icon: Icon, active }: typeof navigationItems[0]) => (
    <Link href={href}>
      <a 
        className={`flex items-center px-4 py-3 rounded-lg font-medium transition ${
          active 
            ? 'bg-primary text-primary-foreground' 
            : 'text-muted-foreground hover:bg-primary hover:text-primary-foreground'
        }`}
        onClick={() => setMobileMenuOpen(false)}
        data-testid={`nav-link-${href.replace('/', '') || 'dashboard'}`}
      >
        <Icon className="w-5 h-5 mr-3" />
        {label}
      </a>
    </Link>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <div className="lg:hidden bg-gradient-to-r from-primary to-destructive text-white p-4 flex items-center justify-between sticky top-0 z-40 shadow-lg">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setMobileMenuOpen(true)}
          className="text-white hover:bg-white/20"
          data-testid="button-mobile-menu"
        >
          <Menu className="w-6 h-6" />
        </Button>
        <h1 className="text-lg font-display font-bold">Team Pachinko</h1>
        <Button
          variant="ghost"
          size="sm"
          className="text-white hover:bg-white/20 relative"
          data-testid="button-notifications"
        >
          <Bell className="w-6 h-6" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full"></span>
        </Button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          data-testid="mobile-menu-overlay"
        >
          <div 
            className="bg-card w-80 h-full p-6" 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile menu header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center mr-3">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-foreground">Team Pachinko</h2>
                  <p className="text-xs text-muted-foreground">Loading Station</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="button-close-mobile-menu"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* User info */}
            <div className="mb-8 p-4 bg-muted rounded-lg">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {user?.firstName?.charAt(0) || user?.email?.charAt(0) || 'U'}
                </div>
                <div className="ml-3 flex-1">
                  <p className="font-semibold text-foreground">{user?.casinoUsername || 'Not set'}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
              </div>
            </div>
            
            {/* Mobile Navigation */}
            <nav className="space-y-2 mb-8">
              {navigationItems.map((item) => (
                <NavLink key={item.href} {...item} />
              ))}
            </nav>
            
            {/* Sign Out */}
            <div className="mt-auto pt-8 border-t border-border">
              <Button
                variant="ghost"
                onClick={() => window.location.href = '/api/logout'}
                className="w-full flex items-center justify-center text-destructive hover:bg-destructive/10"
                data-testid="button-mobile-logout"
              >
                <LogOut className="w-5 h-5 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-72 bg-card border-r border-border h-screen sticky top-0">
          
          {/* Logo/Brand */}
          <div className="p-6 border-b border-border">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center mr-3 shadow-lg">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-foreground">Team Pachinko</h2>
                <p className="text-xs text-muted-foreground">Loading Station</p>
              </div>
            </div>
          </div>
          
          {/* User Info */}
          <div className="p-6 border-b border-border">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-white font-bold text-lg">
                {user?.firstName?.charAt(0) || user?.email?.charAt(0) || 'U'}
              </div>
              <div className="ml-3 flex-1">
                <p className="font-semibold text-foreground" data-testid="sidebar-username">
                  {user?.casinoUsername || 'Not set'}
                </p>
                <p className="text-xs text-muted-foreground" data-testid="sidebar-email">
                  {user?.email}
                </p>
              </div>
            </div>
          </div>
          
          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {navigationItems.map((item) => (
              <NavLink key={item.href} {...item} />
            ))}
          </nav>
          
          {/* Sign Out */}
          <div className="p-4 border-t border-border">
            <Button
              variant="ghost"
              onClick={() => window.location.href = '/api/logout'}
              className="w-full flex items-center justify-center text-destructive hover:bg-destructive/10 font-medium"
              data-testid="button-sidebar-logout"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Sign Out
            </Button>
          </div>
        </aside>
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
