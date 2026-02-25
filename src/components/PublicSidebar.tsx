import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Briefcase,
  BookOpen,
  Building2,
  Mail,
  Menu,
  X,
  LayoutDashboard,
} from "lucide-react";
import { useState } from "react";

const PublicSidebar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  const handleNavClick = () => {
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const publicNavItems = [
    { name: "Home", href: "/", icon: Home },
    { name: "About", href: "/company/about", icon: Building2 },
    { name: "Get Started", href: "/forensic-app", icon: LayoutDashboard },
    { name: "Contact", href: "/contact", icon: Mail },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 md:hidden p-2 rounded-lg bg-logo-blue text-white shadow-lg hover:bg-logo-blue/90"
        aria-label="Toggle sidebar"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-background border-r border-border transition-transform duration-300 z-40 md:hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } flex flex-col overflow-y-auto`}
      >
        {/* Navigation Items with Logo Above */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {/* Logo Section */}
          <Link
            to="/"
            className="flex items-center justify-start hover:opacity-80 transition-opacity py-3 mb-4"
            onClick={handleNavClick}
          >
            <img
              src="https://cdn.builder.io/api/v1/image/assets%2Ff76c6c8b714542afbf5bc12dc5d88cb4%2F6e1e4f352eb7470183aed315ed8a7ccb?format=webp&width=800&height=1200"
              alt="SkillGo"
              className="h-10 object-contain"
            />
          </Link>
          {publicNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={handleNavClick}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  active
                    ? "bg-logo-blue/10 text-logo-blue border-l-4 border-logo-blue"
                    : "text-foreground/70 hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span className="font-medium text-sm">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom spacer - no auth elements for public pages */}
        <div className="border-t border-border p-4" />
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default PublicSidebar;
