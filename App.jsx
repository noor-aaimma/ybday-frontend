// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CreateEventPage from './modules/createEvent/CreateEventPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<CreateEventPage />} />
        {/* Add more routes here if needed */}
      </Routes>
    </Router>
  );
}

export default App;
