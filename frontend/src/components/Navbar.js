import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X, Activity } from 'lucide-react';
import { CoinSearch } from '@/components/CoinSearch';
import { cn } from '@/lib/utils';

const links = [
  { to: '/', label: 'Overview' },
  { to: '/markets', label: 'Markets' },
  { to: '/trending', label: 'Trending' },
  { to: '/coins', label: 'Coins' },
];

export const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-md">
      <div className="w-full max-w-[1600px] mx-auto px-4 md:px-8">
        <div className="flex items-center gap-6 h-16">
          <Link to="/" className="flex items-center gap-2 shrink-0" data-testid="logo-link">
            <div className="h-8 w-8 bg-primary rounded-sm flex items-center justify-center">
              <Activity className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <span className="display font-bold text-lg tracking-tight hidden sm:block">
              NextCrypto<span className="text-primary">.ai</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                data-testid={`nav-${l.label.toLowerCase()}`}
                className={cn(
                  'px-3 py-2 text-sm font-medium rounded-sm transition-colors',
                  location.pathname === l.to
                    ? 'text-primary bg-secondary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex-1 hidden md:block max-w-md ml-auto">
            <CoinSearch />
          </div>

          <button
            className="md:hidden ml-auto p-2 text-foreground"
            onClick={() => setMobileOpen((v) => !v)}
            data-testid="mobile-menu-toggle"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-3" data-testid="mobile-menu">
            <CoinSearch variant="full" />
            <nav className="grid grid-cols-2 gap-2">
              {links.map((l) => (
                <button
                  key={l.to}
                  onClick={() => { navigate(l.to); setMobileOpen(false); }}
                  className={cn(
                    'px-3 py-2 text-sm font-medium rounded-sm border border-border/60 text-left',
                    location.pathname === l.to ? 'text-primary bg-secondary' : 'text-muted-foreground'
                  )}
                >
                  {l.label}
                </button>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};
