export const Footer = () => (
  <footer className="border-t border-border/60 mt-16">
    <div className="w-full max-w-[1600px] mx-auto px-4 md:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">
        <span className="display font-bold text-foreground">NextCrypto<span className="text-primary">.ai</span></span>
        <span className="mono ml-2 text-xs">// Real-time market intelligence</span>
      </p>
      <p className="text-xs text-muted-foreground mono">
        Data by{' '}
        <a href="https://www.coingecko.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
          CoinGecko
        </a>
      </p>
    </div>
  </footer>
);
