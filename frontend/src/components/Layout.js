import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export const Layout = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-background">
    <Navbar />
    <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 md:px-8 py-6 md:py-10">{children}</main>
    <Footer />
  </div>
);

export const LastUpdated = ({ timestamp, onRefresh }) => {
  const time = timestamp ? new Date(timestamp).toLocaleTimeString('en-US') : '—';
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground mono" data-testid="last-updated">
      <span className="h-1.5 w-1.5 rounded-full bg-gain animate-pulse" />
      <span>LIVE · Updated {time}</span>
      {onRefresh && (
        <button onClick={onRefresh} className="hover:text-primary underline underline-offset-2" data-testid="refresh-button">
          refresh
        </button>
      )}
    </div>
  );
};
