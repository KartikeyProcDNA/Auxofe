import React, { useState } from "react";
import ChatWindowComponent from "./ChatWindowComponent";

export default function ChatWindow() {
  const [chatHistory, setChatHistory] = useState([]);
  const [initialQuestion, setInitialQuestion] = useState("");
  const [initialResponse, setInitialResponse] = useState("");

  const handleSendMessage = async (message) => {
    if (!message.trim()) return;

    try {
      const response = await fetch("http://127.0.0.1:8000/chat/new_chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({ prompt: message }),
      });

      const data = await response.json();
      console.log("API Response:", data);

      if (data.query && data.final_response) {
        setInitialQuestion(data.query);
        setInitialResponse(data.final_response);

        // Update chat history with question and answer
        setChatHistory((prev) => [
          ...prev,
          { question: data.query, answer: data.final_response },
        ]);
      }
    } catch (error) {
      console.error("Error fetching bot response:", error);
    }
  };

  return (
    <ChatWindowComponent
      chatHistory={chatHistory}
      initialQuestion={initialQuestion}
      initialResponse={initialResponse}
      onSendMessage={handleSendMessage}
    />
  );
}
