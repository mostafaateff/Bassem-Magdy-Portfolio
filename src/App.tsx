import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { startSmoothScroll } from './lib/motion';
import { Curtain } from './lib/transition';
import { BoothsPage } from './pages/BoothsPage';
import { EventsPage } from './pages/EventsPage';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { ProjectPage } from './pages/ProjectPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { Footer } from './sections/Footer';

export function App() {
  const { pathname } = useLocation();
  useEffect(startSmoothScroll, []);
  return (
    <Curtain>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/booths" element={<BoothsPage />} />
        <Route path="/work/:slug" element={<ProjectPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer key={pathname} />
    </Curtain>
  );
}
