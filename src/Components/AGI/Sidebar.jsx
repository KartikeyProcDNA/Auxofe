import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, ChevronDown, Trash2, Share2, MoreHorizontal } from "lucide-react";
import { Snackbar, Alert } from "@mui/material";

const Sidebar = ({ chats, setChats, activeChat, setActiveChat, setShowHome, userToken, setChatId, setSelectedDataType }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(true);
  const [showOptions, setShowOptions] = useState(null); // Track which chat's options menu is open
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("info");
  const sidebarRef = useRef(null);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/chat/get-user-chats`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${userToken}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) throw new Error("Failed to fetch chats");

        const data = await response.json();
        console.log("Fetched chats:", data);

        setChats(data);
      } catch (error) {
        console.error("Error fetching chats:", error);
      }
    };

    fetchChats();
  }, [userToken, setChats]);

  const handleChatClick = (chat) => {
    if (chat.data_type_id === '902f6f6d-dc7c-4933-9e5d-f168ac5ac8fd') {
      setSnackbarMessage("Database for this chat does not exist");
      setSnackbarSeverity("error");
      setOpenSnackbar(true);
      return; // Exit the function without updating state or switching to active chat
    }
  
    setActiveChat(chat);
    setChatId(chat.conversation_id);
    setShowHome(false);
    setSelectedDataType(chat.data_type_id);
  };

  const handleOutsideClick = (e) => {
    if (sidebarRef.current && !sidebarRef.current.contains(e.target)) {
      setShowOptions(null); // Close options menu
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleOutsideClick);

    // Cleanup event listener on component unmount
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const handleDeleteChat = async (conversation_id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/chat/delete?chat_id=${conversation_id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${userToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("Failed to delete chat");

      // Remove the deleted chat from the local state
      setChats((prevChats) => prevChats.filter((chat) => chat.conversation_id !== conversation_id));

      // If the deleted chat is the active one, reset activeChat and showHome
      if (activeChat?.conversation_id === conversation_id) {
        setActiveChat(null); // Clear the active chat
        setShowHome(true); // Redirect to homepage
      }
     
      setSnackbarMessage("Chat deleted successfully");
      setSnackbarSeverity("success");
      setOpenSnackbar(true);
      console.log(`Chat with ID ${conversation_id} deleted successfully.`);
    } catch (error) {
      console.error("Error deleting chat:", error);
      setSnackbarMessage("Failed to delete chat. Please try again.");
      setSnackbarSeverity("error");
      setOpenSnackbar(true);
    }
  };

  const handleShareChat = async (conversation_id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/chat/share-chat?chat_id=${conversation_id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${userToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("Failed to share chat");

      const data = await response.json();
      console.log("Chat Shared Successfully:", data);
      setSnackbarMessage("Chat has been successfully shared!");
      setSnackbarSeverity("success");
      setOpenSnackbar(true);
    } catch (error) {
      setSnackbarMessage("Failed to share chat. Please try again.");
      setSnackbarSeverity("error");
      setOpenSnackbar(true);
    }
  };

  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpenSnackbar(false);
  };

  return (
    <aside
      ref={sidebarRef}
      className="w-64 bg-white h-30/31 shadow-r-2xl shadow-t-2xl border-gray-200 flex flex-col"
    >
      <div className="p-4">
        <h2
          className="text-2xl font-semibold p-4 border-b text-[#001E96] flex justify-between items-center cursor-pointer"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        >
          Recent
          <ChevronDown
            className={`h-5 w-5 transition-transform ${
              isDropdownOpen ? "rotate-180" : ""
            }`}
          />
        </h2>

        {isDropdownOpen && (
          <div className="mt-4 pb-20 scroll max-h-[60vh] overflow-y-auto custom-scrollbar">
            {chats.length > 0 ? (
              chats.map((chat) => (
                <div
                  key={chat.conversation_id}
                  className={`flex justify-between items-center p-2 cursor-pointer rounded ${
                    activeChat?.conversation_id === chat.conversation_id
                      ? "bg-blue-50"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <div
                    className="flex items-center gap-2 flex-grow min-w-0"
                    onClick={() => handleChatClick(chat)}
                  >
                    <MessageSquare className="h-4 w-4 text-[#001E96]" />
                    <span className="text-sm truncate">
                      {chat.conversation_name || "Untitled Chat"}
                    </span>
                  </div>
                  {/* Options Menu */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowOptions(
                          showOptions === chat.conversation_id
                            ? null
                            : chat.conversation_id
                        );
                      }}
                      className="text-gray-500 hover:text-[#001E96]"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                    {showOptions === chat.conversation_id && (
                      <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 shadow-lg rounded-md z-10">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteChat(chat.conversation_id);
                            setShowOptions(null); // Close the menu
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-[#001E96]"
                        >
                          <Trash2 className="inline-block h-4 w-4 mr-2" />
                          Delete
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShareChat(chat.conversation_id);
                            setShowOptions(null); // Close the menu
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-[#001E96]"
                        >
                          <Share2 className="inline-block h-4 w-4 mr-2" />
                          Share
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm mt-2">No chats available</p>
            )}
          </div>
        )}
      </div>

      <div className="mt-auto px-4 py-2">
        <button
          onClick={() => {
            setShowHome(true);
            setActiveChat(null); // Set activeChat to null
          }}
          className="w-full bg-[#001E96] text-white rounded-md py-2 px-4 flex items-center justify-center gap-2 hover:cursor-pointer"
        >
          <span>New Chat</span>
          <span className="text-xl">+</span>
        </button>
      </div>

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        open={openSnackbar}
        autoHideDuration={1600}
        onClose={handleCloseSnackbar}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbarSeverity}
          sx={{ width: "100%" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </aside>
  );
};

export default Sidebar;
