import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard,
  ChevronDown,
  Home,
  Building2,
  Mail
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PublicNavigation = () => {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const publicNavItems = [
    { name: "Home", href: "/", icon: Home },
    { name: "About", href: "/company/about", icon: Building2 },
    { name: "Get Started", href: "/forensic-app", icon: LayoutDashboard },
    { name: "Contact", href: "/contact", icon: Mail },
  ];

  return (
    <nav className="sticky top-0 z-30 w-full border-b bg-background/95 backdrop-blur-md">
      <div className="w-full px-4 sm:px-6">
        <div className="flex h-14 sm:h-16 items-center justify-between">
          {/* Spacer to avoid collision with fixed sidebar button on mobile */}
          <div className="md:hidden w-10" aria-hidden="true" />

          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img
              src="https://cdn.builder.io/api/v1/image/assets%2Ff76c6c8b714542afbf5bc12dc5d88cb4%2F6e1e4f352eb7470183aed315ed8a7ccb?format=webp&width=800&height=1200"
              alt="SkillGo"
              className="h-8 sm:h-10 object-contain"
            />
          </Link>

          {/* Desktop Navigation Items */}
          <div className="hidden md:flex items-center gap-1 lg:gap-4 mx-4">
            {publicNavItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
                    active
                      ? "bg-logo-blue/10 text-logo-blue font-bold"
                      : "text-foreground/70 hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-sm font-medium">{item.name}</span>
                </Link>
              );
            })}
          </div>

          <div className="flex-1 md:hidden" />

          <div className="flex items-center gap-1.5 sm:gap-3">
            {user ? (
              <Link to="/forensic-app">
                <Button
                  size="sm"
                  className="bg-logo-blue hover:bg-logo-blue/90 text-white text-[12px] sm:text-sm px-3 sm:px-4 flex items-center gap-1.5 sm:gap-2 shadow-sm transition-all font-bold whitespace-nowrap h-9 sm:h-10"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span>Dashboard</span>
                </Button>
              </Link>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="sm"
                    className="bg-logo-blue hover:bg-logo-blue/90 text-white text-[12px] sm:text-sm px-3 sm:px-4 font-bold shadow-sm h-9 sm:h-10 flex items-center gap-1"
                  >
                    <span>Sign In</span>
                    <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-40 py-1">
                  <DropdownMenuItem asChild className="py-1.5 px-2 text-xs sm:text-sm">
                    <Link to="/signin" className="cursor-pointer">
                      Students
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="py-1.5 px-2 text-xs sm:text-sm">
                    <Link to="/become-a-mentor" className="cursor-pointer">
                      Mentors
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default PublicNavigation;
