import React, { useState, useEffect } from 'react';
import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import UserIcon from './UserIcon';
import { Snackbar, Alert } from "@mui/material"
import { useMsal } from "@azure/msal-react";

const Navbar = ({ username, setIsAuthenticated, selectedDataType, setSelectedDataType, isChatActive, setSuggestedQuestions }) => {
  const navigate = useNavigate();
  const [dataTypes, setDataTypes] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState('');
  const { instance } = useMsal();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchDataTypes = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/chat/get-data-types`);
        if (!response.ok) throw new Error('Failed to fetch data types');

        const data = await response.json();
        // Filter out the specific data type
        const filteredDataTypes = data.filter(type => type.id !== '902f6f6d-dc7c-4933-9e5d-f168ac5ac8fd').reverse();
        setDataTypes(filteredDataTypes);
        console.log("Data in Navbar", data);
        
        if (filteredDataTypes.length > 0 && !selectedDataType) {
          const firstDataType = filteredDataTypes[0];
          setSelectedTopic(firstDataType.id);
          setSelectedDataType(firstDataType.id);
          // Set the suggested questions for the first data type
          setSuggestedQuestions(firstDataType.suggested_questions || []);
        }
      } catch (error) {
        console.error('Error fetching data types:', error);
      }
    };
    
    fetchDataTypes();
    setSelectedTopic(selectedDataType)
    console.log("Updated selectedDataType in Navbar:", selectedDataType);
  }, [selectedDataType]); 

  const handleTopicChange = (event) => {
    const selectedId = event.target.value;
    setSelectedTopic(selectedId);
    setSelectedDataType(selectedId); // Update state in parent component
    
    // Find the selected data type and update suggested questions
    const selectedDataTypeObj = dataTypes.find(type => type.id === selectedId);
    if (selectedDataTypeObj && selectedDataTypeObj.suggested_questions) {
      setSuggestedQuestions(selectedDataTypeObj.suggested_questions);
    }
    
    console.log("Selected Data Type ID:", selectedId);
  };

  const handleLogout = async () => {
    try {
      // Retrieve the userType from local storage
      const userType = localStorage.getItem("userType");
  
      if (userType === "Custom") {
        // Custom logout logic
        localStorage.removeItem("authToken");
        setIsAuthenticated(false);
        navigate("/login");
        console.log("Logged out as a custom user");
      } else {
        // Microsoft logout logic
        localStorage.removeItem("authToken");
        setIsAuthenticated(false);
        navigate("/login");
        console.log("Logging out using Microsoft...");
        await instance.logoutRedirect({
          //postLogoutRedirectUri: "/", // Uncomment if needed for redirection after logout
          mainWindowRedirectUri: "/", // Redirect for main window
        });
  
        console.log("Microsoft logout completed");
      }
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  return (
    <nav className="w-full pr-4 pl-4 bg-white border-b border-gray-200 flex justify-between items-center flex-wrap gap-2 min-w-0">
      <div className="h-full flex items-center">
        <img src="/Images/ProcDNA-Logo.png" alt="ProcDNA" className="h-20 p-4 bg-white" />
        <div className="h-10 w-0.75 bg-[#005CD9] mx-2"></div>
        <span className="ml-2 text-2xl font-bold text-[#005CD9] hover:cursor-pointer" onClick={()=>{navigate("/home")}}>AGI</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center">
          <span className="text-[#001E96] font-semibold text-xl">Topic:</span>
          <select
            value={selectedDataType}
            onChange={handleTopicChange}
            disabled={isChatActive} 
            title={isChatActive ? "Cannot switch database during a conversation" : ""}
            className={`ml-2 rounded px-2 py-1 border ${isChatActive ? 'border-gray-300 cursor-not-allowed' : 'border-gray-300 focus:ring-[#001E96] text-[#001E96]'}`}
          >
            {dataTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.title}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-4">
          <UserIcon username={username} />
          <LogOut className="h-5 w-5 text-[#001E96] cursor-pointer hover:text-gray-700" onClick={handleLogout} />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;