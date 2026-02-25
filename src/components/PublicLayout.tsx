import PublicSidebar from "./PublicSidebar";
import PublicNavigation from "./PublicNavigation";
import { ReactNode } from "react";

interface PublicLayoutProps {
  children: ReactNode;
}

const PublicLayout = ({ children }: PublicLayoutProps) => {
  return (
    <div className="flex min-h-screen bg-background w-full overflow-x-hidden">
      <PublicSidebar />
      <div className="flex-1 flex flex-col min-w-0 w-full">
        <PublicNavigation />
        <main className="flex-1 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};

export default PublicLayout;
