import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext'; 
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Pricing from './pages/Pricing';
import Layout from './components/Layout';

import DescriptionGenerator from './pages/Tools/DescriptionGenerator';
import CaptionGenerator from './pages/Tools/CaptionGenerator';
import SEOGenerator from './pages/Tools/SEOGenerator';
import AdCopyGenerator from './pages/Tools/AdCopyGenerator';
import AIChatbot from './pages/Tools/AIChatbot';
import VoiceAssistant from './pages/Tools/VoiceAssistant';
import VisionDashboard from './vison/VisionDashboard';

function App() {
  return (

    
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <div className="flex">
            <Sidebar />
            <div className="flex-1 p-6">
              <Routes>
                <Route element={<Layout />}/>

                <Route path="/" element={<Dashboard />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/history" element={<History />} />
                <Route path="/pricing" element={<Pricing />} />

                <Route path="/tools/description" element={<DescriptionGenerator />} />
                <Route path="/tools/caption" element={<CaptionGenerator />} />
                <Route path="/tools/seo" element={<SEOGenerator />} />
                <Route path="/tools/adcopy" element={<AdCopyGenerator />} />
                <Route path="/tools/chat" element={<AIChatbot />} />
                <Route path="/tools/voice" element={<VoiceAssistant />} />
                <Route path="/tools/vision" element={<VisionDashboard />} />
              </Routes>
            </div>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;