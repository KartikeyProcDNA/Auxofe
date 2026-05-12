import React, { useState, useEffect } from "react";
import Plot from "react-plotly.js"
import { ThumbsUp, ThumbsDown, Download, BarChart2, Send } from "lucide-react";
import { BeatLoader } from "react-spinners";
import UserIcon from "./UserIcon";
import { Snackbar, Alert } from "@mui/material"
import fetchChatSummary from "../../utils/api.js"
import { sendFeedback, fetchChatHistory} from "../../utils/api.js";
import ReactMarkdown from "react-markdown";
import remarkGfm from 'remark-gfm';


const ChatWindow = ({ chat, setChats, initialQuestion, initialResponse, setPendingQuestion, chatId , selectedDataType}) => {
  const [showSummary, setShowSummary] = useState(false);
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("info");
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [pendingSummaryMessages, setPendingSummaryMessages] = useState(null);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const components = {
    // Style ordered list items with proper numbering
    ol: ({ node, ...props }) => (
      <ol className="list-decimal my-3 pl-4 space-y-4" {...props} />
    ),
    // Style unordered list items with proper bullets
    ul: ({ node, ...props }) => (
      <ul className="list-disc my-3 pl-4 space-y-2" {...props} />
    ),
    // Style individual list items
    li: ({ node, ordered, ...props }) => {
      // Check if this is a nested list item
      const isNested = node.children.some(child => 
        child.type === 'element' && (child.tagName === 'ul' || child.tagName === 'ol')
      );
      
      // Apply different styles based on nesting
      const className = isNested 
        ? "my-1" 
        : ordered 
          ? "my-2" 
          : "my-1";
          
      return <li className={className} {...props} />;
    },
    // Make strong elements pop with proper styling
    strong: ({ node, ...props }) => (
      <strong className="font-bold text-gray-900" {...props} />
    ),
    // Add support for all heading levels
    h1: ({ node, ...props }) => (
      <h1 className="text-3xl font-bold mt-8 mb-4 text-gray-900" {...props} />
    ),
    h2: ({ node, ...props }) => (
      <h2 className="text-2xl font-bold mt-7 mb-3 text-gray-900" {...props} />
    ),
    h3: ({ node, ...props }) => (
      <h3 className="text-xl font-bold mt-6 mb-3 text-gray-900" {...props} />
    ),
    h4: ({ node, ...props }) => (
      <h4 className="text-lg font-bold mt-5 mb-2 text-gray-900" {...props} />
    ),
    h5: ({ node, ...props }) => (
      <h5 className="text-base font-bold mt-4 mb-2 text-gray-900" {...props} />
    ),
    h6: ({ node, ...props }) => (
      <h6 className="text-sm font-bold mt-3 mb-2 text-gray-900" {...props} />
    ),
    // Style paragraphs
    p: ({ node, ...props }) => (
      <p className="my-2" {...props} />
    )
  };
  const username=localStorage.getItem("username");

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false)
  }

  const handleCloseSummary = () => {
    setShowSummary(false);
    
   
    if (pendingSummaryMessages) {
      setMessages(prev => [...prev, pendingSummaryMessages.userQuery, pendingSummaryMessages.botResponse]);
      setPendingSummaryMessages(null);
    }
  };

  const [clickedFeedback, setClickedFeedback] = useState({});

  useEffect(() => {
    if (initialQuestion && initialResponse && !chatId && messages.length === 0) {
      const userMessage = {
        sender: "user",
        content: initialQuestion,
        timestamp: new Date(),
      };

      const botMessage = {
        sender: "bot",
        content: initialResponse,
        timestamp: new Date(),
      };


      setMessages([userMessage, botMessage]);
      setPendingQuestion(""); 
    }
  }, [initialQuestion, initialResponse,chatId]);

 

  const handleFetchChatSummary = (id) => {
    fetchChatSummary(id, setIsSummaryLoading, setSnackbarMessage, setSnackbarSeverity, setOpenSnackbar, setSummary, setShowSummary,setPendingSummaryMessages);
  };

  const handleSubmitFeedback=(id,feedbackType)=>{
    sendFeedback(id,feedbackType,setClickedFeedback);
  }
 
  
  useEffect(() => {
    if (chatId) {
      fetchChatHistory(chatId,setMessages);
    }
  }, [chatId]);

  
  const handleSubmit = async () => {
    if (inputText.trim() === "") {
      console.log("Input text is empty");

      setSnackbarMessage("Input text cannot be empty");
      setSnackbarSeverity("warning");
      setOpenSnackbar(true);
      return;
    }

    if (loading) return;

    const userMessage = {
      sender: "user",
      content: inputText,
      timestamp: new Date(),
    };
    setInputText("");
    setLoading(true);

    const tempBotMessage = {
      sender: "bot",
      content: <BeatLoader color="#001E96" size={10} />,
      timestamp: new Date(),
      isLoading: true,
    };

    setMessages((prev) => [...prev, userMessage, tempBotMessage]);

    try {
      setLoading(true);
      // Call API to create a new message in the existing chat
      const response = await fetch(`${API_BASE_URL}/chat/continue-chat-custom?chat_id=${chatId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({ prompt: inputText, data_type_id: selectedDataType }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const data = await response.json();
      console.log("New Message Response:", data);

      let parsedChartData = null;
      if (data.isImageAttached && data.image_json) {
        try {
          parsedChartData = JSON.parse(data.image_json); // Parse the image_json field
          console.log("Parsed Chart Data:", parsedChartData);
        } catch (error) {
          console.error("Error parsing image_json:", error);
        }
      }

      const botMessage = {
        sender: "bot",
        content: data.ai_message || "No response available.",
        timestamp: new Date(),
        msg_id: data.message_id,
        isImage: data.isImageAttached ? true : false,
        chartData: parsedChartData, // Include parsed chart data
      };

      // Add bot's response to chat
      setMessages((prev) =>
        prev.map((msg) => (msg.isLoading ? botMessage : msg))
      );

    } catch (error) {
      console.error("Error sending message:", error);

      // Add error message to chat
      const errorMessage = {
        sender: "bot",
        content: "Sorry, something went wrong. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) =>
        prev.map((msg) => (msg.isLoading ? errorMessage : msg))
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-8 p-4">
        {messages.map((message, i) => (
          <div
            key={i}
            className={`flex gap-4 min-w-0 ${
              message.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
           {message.sender === "bot" ? (
              <>
                <div className="bg-[#001E96] text-white rounded-full p-2 w-8 h-8 flex items-center justify-center">
                <img src="./Images/vector-63ca1100.svg" alt="bot" />
                </div>
                <div className="bg-gray-100 p-4 rounded-lg max-w-3xl w-full min-w-0 overflow-hidden">

                  {/* <p className="whitespace-pre-line border border-red">{message.content}</p> */}
                  <div className="max-w-full overflow-x-auto break-words">
                    {typeof message.content === 'string' 
                      ?<ReactMarkdown remarkPlugins={[remarkGfm]} 
                      components={components}>{message.content}</ReactMarkdown> : message.content}
                  </div>
                  {message.chartData && (
                    <div className="max-w-full overflow-x-auto">
                    <Plot
                      data={message.chartData.data}
                      // layout={message.chartData.layout}
                      layout={{
                        ...message.chartData.layout,
                        modebar: {
                          autosize: true,
                          orientation: 'v'
                        }
                        // paper_bgcolor: "transparent",
                        // plot_bgcolor: ""
                      }}
                      config={{
                        displaylogo: false,
                        modeBarButtonsToRemove: ['pan2d','select2d','lasso2d','resetScale2d','zoom2d'] 
                        // modeBarButtonsToAdd: ['zoomIn2d','zoomOut2d','toImage','autoScale2d']
                      }}
                      style={{ width: "100%", height: "auto", marginTop: "0.5rem" }}
                      useResizeHandler={true}
                    />
                    </div>
                  )}
            
                  <div className="mt-2 flex gap-2 text-gray-600">
                    <ThumbsUp
                      className={`h-5 w-5 cursor-pointer ${
                        clickedFeedback[message.msg_id] === "good" ? "text-[#001E96]" : ""
                      }`}
                      onClick={() => handleSubmitFeedback(message.msg_id,"good")}
                    />
                    <ThumbsDown
                      className={`h-5 w-5 cursor-pointer ${
                        clickedFeedback[message.msg_id] === "bad" ? "text-[#001E96]" : ""
                      }`}
                      onClick={() => handleSubmitFeedback(message.msg_id,"bad")}
                    />
                    <Download
                      className="h-5 w-5 cursor-pointer"
                      onClick={() => console.log("Share chat")}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-end gap-2">
                <div className="bg-[#001E96] text-white p-4 rounded-lg max-w-lg">
                  <p>{message.content}</p>
                </div>
                <UserIcon username={username} />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Input Section */}
      <div className="mt-4 flex gap-4 p-4 border-t border-gray-300 items-center">
        {/* Text Input */}
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type something here...."
          className="flex-1 p-3 border bg-white border-gray-300 rounded-md shadow transition-colors duration-200 hover:border-[#001E96] focus:border-[#001E96]"
          onKeyPress={(e) => {
            if (e.key === "Enter") handleSubmit()
          }}
        />
        {/* Send Button */}
        <button
          onClick={handleSubmit}
          disabled={loading ||!inputText.trim()}
          className={`p-3 ${loading || !inputText.trim() ? "opacity-50 cursor-not-allowed" : ""} bg-[#001E96] text-white rounded-md hover:bg-[#005CD9]`}
        >
          <Send className="h-5 w-5" />
        </button>
        {/* Summary Button */}
        <button
          onClick={() => handleFetchChatSummary(chatId)}
          className={`px-4 py-2 border ${isSummaryLoading ? "opacity-50 cursor-not-allowed" : ""} border-[#001E96] text-[#001E96] rounded-md bg-white hover:bg-blue-50`}
          disabled={isSummaryLoading}
        >
          Summary
        </button>
      </div>

      {/* Summary Popup */}
      {showSummary && (
        <div className="fixed inset-0 bg-opacity-10 backdrop-blur-sm flex items-center justify-center z-[1000]">
          <div className="bg-white p-6 flex flex-col shadow-lg rounded-md max-w-2xl w-full max-h-[80vh]">
            <h3 className="text-xl font-semibold mb-4">Chat Summary</h3>
            <div className="flex-grow overflow-y-auto custom-scrollbar">
              <p className="text-gray-700 whitespace-pre-line" dangerouslySetInnerHTML={{ __html: summary || "No summary available." }}></p>
            </div>
            <button
              onClick={handleCloseSummary}
              className="mt-4 px-4 py-2 bg-[#001E96] text-white rounded-md hover:bg-[#005CD9]"
              disabled={isSummaryLoading}
            >
              Close
            </button>
          </div>
        </div>
      )}

        <Snackbar
              open={openSnackbar}
              onClose={handleCloseSnackbar}
              autoHideDuration={26000}
              anchorOrigin={{ vertical: "top", horizontal: "right" }}
              
            >
              <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity} sx={{ width: "100%" }}>
                {snackbarMessage}
              </Alert>
            </Snackbar>

      
    </div>
  );
};

export default ChatWindow;