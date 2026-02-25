import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { Toaster } from "@/components/ui/toaster";
import { apiFetch } from "@/lib/api";
import UserReflectionHubConnector from '@/components/UserReflectionHubConnector';
import FollowUpHubConnector from '@/components/FollowUpHubConnector';
import { LogOut, UserCircle, FolderKanban, Menu, X } from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: "Home", path: "/forensic-app" },
    { name: "Add Education+Experience", path: "/forensic-app/resume" },
  ];

  return (
    <div className="min-h-screen bg-white font-poppins text-slate-900 overflow-x-hidden">
      <FollowUpHubConnector />
      <UserReflectionHubConnector />

      {/* Minimal Header */}
      <header className="border-b-2 border-slate-100 sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-logo-gold/20 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 h-16 sm:h-24 flex items-center justify-between relative">
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img
              src="https://cdn.builder.io/api/v1/image/assets%2Ff76c6c8b714542afbf5bc12dc5d88cb4%2F6e1e4f352eb7470183aed315ed8a7ccb?format=webp&width=800&height=1200"
              alt="SkillGo"
              className="h-8 sm:h-10 object-contain"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-12 lg:gap-20">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-base font-semibold transition-colors ${
                  location.pathname === link.path
                    ? "text-logo-gold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4 sm:gap-12">
            <div className="hidden sm:block">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="w-10 h-10 rounded-full bg-logo-gold flex items-center justify-center font-bold text-sm text-white hover:bg-logo-gold/90 transition-colors shadow-sm ring-2 ring-white">
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-32 mt-2">
                  <DropdownMenuItem
                    onClick={() => { logout(); navigate("/"); }}
                    className="text-red-600 cursor-pointer py-2"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-b-2 border-slate-100 animate-in slide-in-from-top duration-200">
            <nav className="flex flex-col p-4 space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`text-base font-semibold transition-colors ${
                    location.pathname === link.path
                      ? "text-logo-gold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-logo-gold flex items-center justify-center font-bold text-xs text-white">
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <span className="text-sm font-medium text-slate-700">{user?.name}</span>
                </div>
                <button
                  onClick={() => { logout(); navigate("/"); }}
                  className="text-sm font-semibold text-red-600 hover:text-red-700"
                >
                  Sign out
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        {children}
      </main>

      <Toaster />
    </div>
  );
};

export default DashboardLayout;
