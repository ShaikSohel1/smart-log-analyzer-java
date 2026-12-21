import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../landing/Navbar';
import { Footer } from '../landing/Footer';
import { PageTransition } from './PageTransition';
import { ReverseWaterfallTransition } from './ReverseWaterfallTransition';
import { useAnalyzer } from '../../context/AnalyzerContext';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function Layout() {
  const { theme, setTheme } = useAnalyzer();
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  return (
    <div className="min-h-screen bg-white text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
      <ScrollToTop />
      <Navbar theme={theme} onThemeChange={setTheme} />
      <ReverseWaterfallTransition />
      <main className="min-h-[calc(100vh-4rem)]">
        <PageTransition key={pathname}>
          <Outlet />
        </PageTransition>
      </main>
      <Footer showCta={isHome} />
    </div>
  );
}
