import { useState, useEffect } from 'react';
import React from 'react';
import { jwtDecode } from 'jwt-decode';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Login from './Components/Authorization/Login';
import Signup from './Components/Authorization/Signup';
import AGI_Main from './Components/AGI/AGI_Main';
// import { MsalProvider } from "@azure/msal-react";
// import { PublicClientApplication } from "@azure/msal-browser";
// import { msalConfig } from "./Components/Authorization/authConfig";

// const msalInstance = new PublicClientApplication(msalConfig);


const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const storedUsername = localStorage.getItem("username");

    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        const currentTime = Date.now() / 1000; // Convert to seconds

        if (decodedToken.exp < currentTime) {
          // Token expired, log out user
          handleLogout();
        } else {
          setIsAuthenticated(true);
          setUsername(storedUsername || '');
        }
      } catch (error) {
        console.error("Invalid token:", error);
        handleLogout();
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("username");
    setIsAuthenticated(false);
    setUsername('');
  };

 

  return (
   <Router>
      <Routes>
        {/* <Route 
          path="/" 
          element={isAuthenticated ? <Navigate to="/home" /> : <Login setIsAuthenticated={setIsAuthenticated} />} 
        /> */}
        <Route 
          path="/login" 
          element={isAuthenticated ? <Navigate to="/" /> : <Login setIsAuthenticated={setIsAuthenticated} />} 
        />
        {/* <Route
          path="/login"
          element={<Login setIsAuthenticated={setIsAuthenticated} from={location.state?.from || "/home"} />}
        /> */}
        <Route path="/signup" element={<Signup />} />
        <Route 
          path="/" 
          element={
            isAuthenticated ? 
            <AGI_Main username={username} setIsAuthenticated={setIsAuthenticated} handleLogout={handleLogout} /> : 
            <Navigate to="/login" />
          } 
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;
