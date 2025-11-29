import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { PatientLogin } from './project/src/components/PatientLogin';
import { PatientDashboard } from './project/src/components/patientdashborad';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Patient Routes */}
          <Route path="/patient" element={<PatientLogin />} />
          <Route path="/patient/dashboard" element={<PatientDashboardWrapper />} />
          <Route path="/patient/login" element={<PatientLogin />} />
          
          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/patient" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

// Wrapper component to handle patient ID from URL parameters
const PatientDashboardWrapper: React.FC = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const patientId = urlParams.get('patientId');
  
  if (!patientId) {
    return <Navigate to="/patient/login" replace />;
  }
  
  return <PatientDashboard patientId={patientId} />;
};

export default App;