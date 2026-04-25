import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import AiExplainer from './pages/AiExplainer';
import Timeline from './pages/Timeline';
import Quiz from './pages/Quiz';

function App() {
  return (
    <Router>
      <div className="flex h-screen w-full bg-mesh animate-grid-scroll overflow-hidden text-textMain font-sans relative">
        {/* Sci-Fi Overlays */}
        <div className="scanlines"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background pointer-events-none z-0"></div>
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 z-10 relative scrollbar-none">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/explainer" element={<AiExplainer />} />
            <Route path="/timeline" element={<Timeline />} />
            <Route path="/quiz" element={<Quiz />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
