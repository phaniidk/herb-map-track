import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  Leaf, 
  QrCode, 
  Search, 
  Factory, 
  UserCircle,
  Menu
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from '@/lib/utils';

interface NavigationItem {
  path: string;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const navigationItems: NavigationItem[] = [
  {
    path: '/',
    label: 'Home',
    icon: <Leaf className="h-4 w-4" />,
    description: 'Overview'
  },
  {
    path: '/collector',
    label: 'Collector',
    icon: <UserCircle className="h-4 w-4" />,
    description: 'Herb Collection'
  },
  {
    path: '/processor',
    label: 'Processor',
    icon: <Factory className="h-4 w-4" />,
    description: 'Processing Facility'
  },
  {
    path: '/consumer',
    label: 'Consumer',
    icon: <Search className="h-4 w-4" />,
    description: 'Track Product'
  }
];

export const Navigation: React.FC = () => {
  const location = useLocation();

  const NavigationContent = () => (
    <nav className="flex flex-col space-y-2">
      {navigationItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link key={item.path} to={item.path}>
            <Button
              variant={isActive ? "nature" : "ghost"}
              className={cn(
                "w-full justify-start text-left h-auto p-3",
                isActive && "shadow-nature"
              )}
            >
              <div className="flex items-center space-x-3">
                {item.icon}
                <div>
                  <div className="font-medium">{item.label}</div>
                  <div className="text-xs opacity-80">{item.description}</div>
                </div>
              </div>
            </Button>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Navigation */}
      <div className="hidden md:block w-64 bg-background border-r border-border min-h-screen p-4">
        <div className="mb-8">
          <Link to="/" className="flex items-center space-x-2">
            <div className="p-2 bg-gradient-nature rounded-lg text-white">
              <Leaf className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-foreground">HerbTrace</h1>
              <p className="text-xs text-muted-foreground">Blockchain Traceability</p>
            </div>
          </Link>
        </div>
        <NavigationContent />
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="nature" size="icon">
              <Menu className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <div className="mb-8 mt-4">
              <Link to="/" className="flex items-center space-x-2">
                <div className="p-2 bg-gradient-nature rounded-lg text-white">
                  <Leaf className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="font-bold text-lg text-foreground">HerbTrace</h1>
                  <p className="text-xs text-muted-foreground">Blockchain Traceability</p>
                </div>
              </Link>
            </div>
            <NavigationContent />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
};