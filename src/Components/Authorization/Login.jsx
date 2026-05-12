import { useState } from "react";
import React from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import PropTypes from "prop-types";
import { Snackbar, Alert } from "@mui/material";
import { useMsal } from "@azure/msal-react";
import { loginRequest } from "./authConfig";
import { callMsGraph } from "./graph";


const Login = ({ setIsAuthenticated , from = "/home"}) => {
  const [useremail, setUseremail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success"); 
  const [accessToken, setAccessToken] = useState("");
  const { instance } = useMsal();
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!useremail || !password) {
      setSnackbarMessage("Please enter both email and password");
      setSnackbarSeverity("error");
      setOpenSnackbar(true);
      return;
    }

    setLoading(true);
    setSnackbarMessage("Logging in...");
    setSnackbarSeverity("info");
    setOpenSnackbar(true);

    try {
      const formData = new FormData();
      formData.append("useremail", useremail);
      formData.append("password", password);

      const response = await axios.post(`${API_BASE_URL}/auth/login`, formData, {
        headers: {
          Accept: "application/json",
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.status === 200 && response.data.access_token) {
        localStorage.setItem("authToken", response.data.access_token);
        localStorage.setItem("useremail", response.data.useremail);
        localStorage.setItem("username", response.data.username);
        localStorage.setItem("userType", response.data.user_type);
        setIsAuthenticated(true);
        setSnackbarMessage("Login successful!");
        setSnackbarSeverity("success");
        setIsAuthenticated(() => {
          navigate("/home");
          return true;
        });
      
      } else {
        setSnackbarMessage(response.data.message || "Invalid credentials");
        setSnackbarSeverity("error");
      }
    } catch (error) {
      setSnackbarMessage(error.response?.data?.detail || "Login failed. Try again.");
      setSnackbarSeverity("error");
    } finally {
      setLoading(false);
    }
  };

  const handleMicrosoftLogin = async () => {
    try {
      const response = await instance.loginPopup(loginRequest);
      if (response.accessToken) {
        setAccessToken(response.accessToken);
        console.log("Microsoft Access Token:", response.accessToken);
  
        // Make a POST request to the introspect API
        const introspectResponse = await fetch(`${API_BASE_URL}/auth/introspect?entra_id_token=${response.accessToken}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          // body: JSON.stringify({entra_id_token: response.accessToken }),
        });
  
        if (!introspectResponse.ok) {
          throw new Error("Failed to fetch introspection data");
        }
  
        const introspectData = await introspectResponse.json();
        console.log("Introspect API Response:", introspectData);
  
        // Set the new access token and username in local storage
        localStorage.setItem("authToken", introspectData.access_token);
        localStorage.setItem("username", introspectData.username);
        localStorage.setItem("userType", introspectData.user_type);
  
        // Handle successful login
        localStorage.setItem("msalAccount", JSON.stringify(response.account));
        setIsAuthenticated(true);
        navigate("/home");
      }
    } catch (error) {
      console.error("Error during Microsoft login:", error);
      setSnackbarMessage("Microsoft login failed. Please try again.");
      setSnackbarSeverity("error");
      setOpenSnackbar(true);
    }
  };
  
  
  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };

  return (
    <div className="bg-[linear-gradient(to_right,#001E96,#005CD9,#008CE3)] flex flex-col items-center justify-center min-h-screen">
      {/* Snackbar component */}
      <Snackbar
        open={openSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}  
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity} sx={{ width: "100%" }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
  
      <h1 className="font-segoe text-6xl font-semibold text-white mb-2">Auxo Generative Insights</h1>
      <h1 className="font-segoe text-2xl italic text-white mb-10">Make Business Intelligence truly accessible for everyone</h1>

      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-600 text-sm font-medium mb-1">Email</label>
            <input
              type="text"
              className="w-full p-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#001E96] focus:border-transparent"
              placeholder="Enter your email address"
              value={useremail}
              onChange={(e) => setUseremail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-gray-600 text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              className="w-full p-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#001E96] focus:border-transparent"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className={`w-full bg-[#001E96] text-white py-3 rounded-lg shadow-md transition duration-300 ${
              loading ? "opacity-50 cursor-not-allowed" : "hover:bg-[#005CD9]"
            }`}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
          
        </form>
        {/* <p className="text-sm text-gray-500 text-center mt-4">
          Need an account? <a href="/signup" className="text-[#001E96] font-medium hover:underline">Sign up</a>
        </p> */}
      </div>
    </div>
  );
};

Login.propTypes = {
  setIsAuthenticated: PropTypes.func.isRequired,
};

export default Login;
