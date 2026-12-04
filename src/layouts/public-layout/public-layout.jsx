import { Outlet } from 'react-router-dom';
import { useScrollProgress } from '../../hooks/use-scroll-progress';
import Footer from './components/footer';
import Navbar from './components/navbar';
import ScrollProgressBar from './components/scroll-progress-bar';

export function PublicLayout() {
  const { progress, isScrolled } = useScrollProgress(12);

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      <ScrollProgressBar progress={progress} />
      <div className="meshwari-page-wipe" aria-hidden="true" />
      <Navbar isScrolled={isScrolled} />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default PublicLayout;
