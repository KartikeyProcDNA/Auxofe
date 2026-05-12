import React, { useEffect } from "react"
import { useState } from "react"
import { Snackbar, Alert } from "@mui/material"
import UserIcon from "./UserIcon"
import Login from "../Authorization/Login"

const HomeScreen = ({ username, onQuestionSubmit, selectedDataType, setShowHome, suggestedQuestions }) => {
  const [inputText, setInputText] = useState("")
  const [loading, setLoading] = useState(false)
  const [openSnackbar, setOpenSnackbar] = useState(false)
  const [snackbarMessage, setSnackbarMessage] = useState("")
  const [snackbarSeverity, setSnackbarSeverity] = useState("info")
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  
  const handleCloseSnackbar = () => {
    setOpenSnackbar(false)
  }

  const handleSubmit = async (text) => {
    if (!text.trim()) return

    setLoading(true)
    setSnackbarMessage("Initializing a conversation...")
    setSnackbarSeverity("info")
    setOpenSnackbar(true)
    console.log("Selected Data Type ID:", selectedDataType);
    
    try {
      const authToken = localStorage.getItem("authToken")
      if (!authToken) {
        console.error("No access token found! User might not be logged in.")
        return
      }

      const response = await fetch(`${API_BASE_URL}/chat/new-chat-custom`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ prompt: text , data_type_id: selectedDataType}),
      });

      if (!response.ok) throw new Error("Failed to create new chat")

      const data = await response.json()

      // Pass a callback to close the Snackbar after routing
      onQuestionSubmit(text, data, handleCloseSnackbar)
      setInputText("")
    } catch (error) {
      console.error("Error creating new chat:", error)
      setSnackbarMessage("Error creating new chat")
      setSnackbarSeverity("error")

      // Keep the error message visible for 2 seconds before closing
      setTimeout(() => {
        setOpenSnackbar(false)
      }, 2000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-full flex flex-col items-center justify-center overflow-auto">
      <div className=" flex flex-col items-center justify-center w-full max-w-3xl px-4 mt-[-60px]">
        <h1 className="items-left text-7xl font-semibold bg-clip-text text-transparent bg-[linear-gradient(to_bottom_right,#001E96,#005CD9,#008CE3)] pb-4 mb-2">
          Hello {username}
        </h1>
        <p className="items-left text-2xl text-gray-600 mb-6">How can I help you today!</p>

        <div className="w-full max-w-3xl flex items-center space-x-2 mb-6 bg-white">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type something here...."
            className={`px-4 py-2 ${loading ? "cursor-not-allowed" : "cursor-pointer"} flex-1 p-3 border border-gray-300 rounded-md shadow transition-colors duration-200 hover:border-[#001E96] focus:border-[#001E96]`}
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                handleSubmit(inputText)
              }
            }}
            disabled={loading}
          />
          <button
            onClick={() => handleSubmit(inputText)}
            className={`px-4 py-2 ${loading ? "cursor-not-allowed" : "cursor-pointer"} bg-[#001E96] text-white rounded-md hover:bg-[#005CD9] shadow`}
            disabled={loading}
          >
            ➤
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl overflow-hidden">
          {suggestedQuestions && suggestedQuestions.length > 0 ? (
            suggestedQuestions.map((question, i) => (
              <div
                key={i}
                className="p-4 bg-gray-100 rounded-md shadow hover:shadow-md cursor-pointer text-center"
                onClick={() => setInputText(question)}
              >
                <p className="text-sm">{question}</p>
              </div>
            ))
          ) : (
            <div className="col-span-4 text-center text-gray-500">
              <p>No suggested questions available</p>
            </div>
          )}
        </div>
      </div>

      <Snackbar
        open={openSnackbar}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        color="blue"
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity} sx={{ width: "100%" }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </div>
  )
}

export default HomeScreen