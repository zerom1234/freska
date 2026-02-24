'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { ThemeToggle } from '@/components/theme-toggle';
import { ShoppingCart, Menu, X } from 'lucide-react';

export function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

  async function handleLogout() {
    await logout();
    setMobileMenuOpen(false);
  }

  return (
    <header className="border-b bg-background sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/logo-freska.png"
              alt="FRESKA Logo"
              width={40}
              height={40}
              className="w-10 h-10"
            />
            <span className="font-bold text-xl text-foreground hidden sm:inline">FRESKA</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-sm hover:text-primary transition">
              Accueil
            </Link>
            <Link href="/products" className="text-sm hover:text-primary transition">
              Produits
            </Link>
            {isAuthenticated && user?.role === 'farmer' && (
              <Link href="/farmer/dashboard" className="text-sm hover:text-primary transition">
                Mon espace fermier
              </Link>
            )}
            {isAuthenticated && user?.role === 'admin' && (
              <Link href="/admin" className="text-sm hover:text-primary transition">
                Administration
              </Link>
            )}
          </nav>

          {/* Right side buttons */}
          <div className="hidden md:flex items-center gap-4">
            <ThemeToggle />
            {isAuthenticated ? (
              <>
                <Link href="/cart">
                  <Button variant="outline" size="sm">
                    <ShoppingCart className="w-4 h-4" />
                  </Button>
                </Link>
                <span className="text-sm text-muted-foreground">
                  {user?.fullName}
                </span>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleLogout}
                >
                  Déconnexion
                </Button>
              </>
            ) : (
              <>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => router.push('/auth/login')}
                >
                  Connexion
                </Button>
                <Button 
                  size="sm"
                  onClick={() => router.push('/auth/register')}
                >
                  Inscription
                </Button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button 
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden pb-4 border-t space-y-2">
            <Link 
              href="/" 
              className="block px-2 py-2 text-sm hover:bg-accent rounded"
              onClick={() => setMobileMenuOpen(false)}
            >
              Accueil
            </Link>
            <Link 
              href="/products" 
              className="block px-2 py-2 text-sm hover:bg-accent rounded"
              onClick={() => setMobileMenuOpen(false)}
            >
              Produits
            </Link>
            {isAuthenticated && user?.role === 'farmer' && (
              <Link 
                href="/farmer/dashboard" 
                className="block px-2 py-2 text-sm hover:bg-accent rounded"
                onClick={() => setMobileMenuOpen(false)}
              >
                Mon espace fermier
              </Link>
            )}
            {isAuthenticated && user?.role === 'admin' && (
              <Link 
                href="/admin" 
                className="block px-2 py-2 text-sm hover:bg-accent rounded"
                onClick={() => setMobileMenuOpen(false)}
              >
                Administration
              </Link>
            )}
            
            <div className="px-2 py-2">
              <ThemeToggle />
            </div>
            
            {isAuthenticated ? (
              <>
                <Link 
                  href="/cart" 
                  className="block px-2 py-2 text-sm hover:bg-accent rounded"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Panier
                </Link>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={handleLogout}
                >
                  Déconnexion
                </Button>
              </>
            ) : (
              <>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => {
                    router.push('/auth/login');
                    setMobileMenuOpen(false);
                  }}
                >
                  Connexion
                </Button>
                <Button 
                  className="w-full"
                  onClick={() => {
                    router.push('/auth/register');
                    setMobileMenuOpen(false);
                  }}
                >
                  Inscription
                </Button>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}