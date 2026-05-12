import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import HomeScreen from './HomeScreen';
import ChatWindow from './ChatWindowComponent';
import Login from '../Authorization/Login';

const AGI_Main = ({setIsAuthenticated }) => {
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [showHome, setShowHome] = useState(true);
  const [pendingQuestion, setPendingQuestion] = useState('');
  const [initialResponse, setInitialResponse] = useState(null);
  const [chatId, setChatId] = useState(null); // Add state for initial response
  const [selectedDataType, setSelectedDataType] = useState('');
  const [suggestedQuestions, setSuggestedQuestions] = useState([]);
  const isChatActive = !showHome;
  const [username, setUsername] = useState(localStorage.getItem("username") || "");
  
  const handleQuestionSubmit = (question, apiResponse) => {
    if (!apiResponse || !apiResponse.human_message || !apiResponse.ai_message) {
      console.error("API response is missing required fields.");
      return;
    }
    setPendingQuestion(apiResponse.human_message); // Use query from response
    setInitialResponse(apiResponse.ai_message);
    setChatId(apiResponse.chat_id) // Use final_response from response
    console.log("new question is", apiResponse.human_message)
    console.log("answer from model is", apiResponse.ai_message)
    setShowHome(false);

    const newChat = {
      conversation_id: apiResponse.chat_id,
      conversation_name: apiResponse.human_message || "Untitled Chat",
      data_type_id: selectedDataType,
    };
    setChats((prevChats) => [newChat, ...prevChats]);
    setActiveChat(newChat)
    setShowHome(false);
  };
  
  useEffect(() => {
    const handleStorageChange = () => {
      setUsername(localStorage.getItem("username") || "");
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return (
    <div className="flex flex-col h-screen" >
      <Navbar 
        username={username} 
        setIsAuthenticated={setIsAuthenticated} 
        setSelectedDataType={setSelectedDataType}
        selectedDataType={selectedDataType}
        isChatActive={isChatActive}
        setSuggestedQuestions={setSuggestedQuestions}
      />

      <div className="flex flex-1 overflow-hidden min-w-0">
        <Sidebar
          chats={chats}
          setChats={setChats}
          activeChat={activeChat}
          setActiveChat={setActiveChat}
          setShowHome={setShowHome}
          setChatId={setChatId}
          userToken={localStorage.getItem("authToken")}
          setSelectedDataType={setSelectedDataType}
        />
        <main className="flex-1 min-w-0 p-6 overflow-hidden items-center bg-gray-50" style={{backgroundImage: `url('https://s3-alpha-sig.figma.com/img/1065/5a55/ec79232904a9e80359c3adde980f24fb?Expires=1740960000&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=NubG0Duoa1XaW2NDTb8CseRYfaYkcwrM2LkD4FbG3GjL-senFhtpGRjOD4APVhcoEdBmSbKOJU28qq08fYpU-m29ZpwOqoBAdHzgO9EosjPQ673g2oIKSr8eqINdsXof2CN6S~SSjmOYh19nXfDFXnZ32AxRsdXjr6GQmWRcQustXeP6Bo4YyB3Ku9Dcv0HRK-jWRAF5Hp-cji1HSANCW1L28gE96U4CRYLu7umpNd9ozGQG0-SE54DxxXXolHVQ0CqKYWprVx-jLxldUpjvfFvHS-DCQkYcVCmkr3JUXgSNB7jGN4zJWao0RcPMdKS~wSSt9W0cXvwkXBM-WbIq8w__')`}}>
          {showHome ? (
            <HomeScreen 
              username={username} 
              onQuestionSubmit={handleQuestionSubmit} 
              selectedDataType={selectedDataType}
              setShowHome={setShowHome}
              suggestedQuestions={suggestedQuestions}
            />
          ) : (
            <ChatWindow
              chat={activeChat}
              setChats={setChats}
              initialQuestion={pendingQuestion}
              initialResponse={initialResponse} // Pass initial response to ChatWindow
              setPendingQuestion={setPendingQuestion}
              setChatId={setChatId}
              chatId={chatId}
              selectedDataType={selectedDataType}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default AGI_Main;