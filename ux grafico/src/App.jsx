import { useState } from 'react';
import Sidebar from './components/layout/Sidebar';
import Dashboard from './components/dashboard/Dashboard';
import Settings from './components/dashboard/Settings';
import Chats from './components/dashboard/Chats';
import AIConfig from './components/dashboard/AIConfig';

function App() {
  const [currentView, setCurrentView] = useState('Dashboard');

  return (
    <div className="flex h-screen w-full bg-background text-text-primary overflow-hidden relative">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px]" />
      </div>

      {/* Main Layout */}
      <div className="relative z-10 flex w-full h-full">
        <Sidebar activePage={currentView} onNavigate={setCurrentView} />

        <main className="flex-1 h-full min-w-0 flex flex-col relative overflow-hidden">
          {currentView === 'Dashboard' && <Dashboard />}
          {currentView === 'Conectar' && <Settings />}
          {currentView === 'Chats' && <Chats />}
          {currentView === 'IA Config' && <AIConfig />}
          {currentView === 'Analytics' && (
            <div className="flex items-center justify-center h-full text-text-secondary">
              Analytics Module Coming Soon
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
