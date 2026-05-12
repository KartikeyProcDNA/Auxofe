
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
export default async function fetchChatSummary(
  id,
  setIsSummaryLoading,
  setSnackbarMessage,
  setSnackbarSeverity,
  setOpenSnackbar,
  setSummary,
  setShowSummary,
  setPendingSummaryMessages
  ) {
  setIsSummaryLoading(true);
  console.log("Fetching chat summary for chat ID:", id);
  setSnackbarMessage("Loading chat summary");
  setSnackbarSeverity("info");
  setOpenSnackbar(true);

  
  try {
  const response = await fetch(`${API_BASE_URL}/chatsummary?chat_id=${id}`, {
  method: "POST",
  headers: {
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("authToken")}`,
  },
  });
  
  if (!response.ok) throw new Error("Failed to fetch chat summary");
  
  const data = await response.json();
  console.log("Fetched Chat Summary:", data);

  const formattedSummary = data.final_response.replace(/\*\*(.*?)\*\*|`(.*?)`/g, "<strong>$1$2</strong>");

  setPendingSummaryMessages({
    userQuery: {
      sender: "user",
      content: data.query,
      timestamp: new Date(),
    },
    botResponse: {
      sender: "bot",
      content: data.final_response,
      timestamp: new Date(),
      msg_id: data.message_id
    }
  });


  
  
  
  setSummary(formattedSummary);
  setShowSummary(true);
  } catch (error) {
  console.error("Error fetching chat summary:", error);
  setSnackbarMessage("Error fetching chat summary");
  setSnackbarSeverity("error");
  setOpenSnackbar(true);
  }
  finally {
  setIsSummaryLoading(false);
  setOpenSnackbar(false)
  }
  }
  


  export const sendFeedback = async (msgId, feedbackType, setClickedFeedback) => {
    try {
        const response = await fetch(
            `${API_BASE_URL}/chat/feedback?msg_id=${msgId}&feedback=${feedbackType}`, 
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("authToken")}`,
                },
            }
        );

        if (!response.ok) throw new Error("Failed to send feedback");
        console.log(`Feedback sent successfully: ${feedbackType}`);

        setClickedFeedback((prev) => ({
            ...prev,
            [msgId]: feedbackType,
        }));
    } catch (error) {
        console.error("Error sending feedback:", error);
    }
};

export const fetchChatHistory = async (id, setMessages) => {
  try {
    const response = await fetch(`${API_BASE_URL}/chat/fetch-chat?chat_id=${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
    });

    if (!response.ok) throw new Error("Failed to fetch chat history");

    const data = await response.json();
    console.log("Fetched Chat History:", data);

    // Create a Map to track unique messages by msg_id
    const messageMap = new Map();

    if (Array.isArray(data)) {
      data.forEach((entry) => {
        // Add user message
        if (entry.human_message) {
          messageMap.set(`user_${entry.msg_id}`, {
            sender: "user",
            content: entry.human_message,
            timestamp: new Date(entry.timestamp_query),
          });
        }

        // Add bot message
        if (entry.ai_message || entry.messageFromAI || entry.isImageAttached) {
          let parsedChartData = null;

          if (entry.isImageAttached && entry.image_json) {
            try {
              parsedChartData = JSON.parse(entry.image_json); // Parse the image_json field
              console.log("Parsed Chart Data:", parsedChartData);
            } catch (error) {
              console.error("Error parsing image_json:", error);
            }
          }

          messageMap.set(entry.msg_id, {
            sender: "bot",
            content: entry.ai_message || entry.messageFromAI || "",
            timestamp: new Date(entry.timestamp_response),
            msg_id: entry.msg_id,
            chartData: parsedChartData, // Include parsed chart data
            isImage: entry.isImageAttached ? true : false,
          });
        }
      });
    }

    // Convert Map values to array
    const fetchedMessages = Array.from(messageMap.values());
    console.log("Processed Messages:", fetchedMessages);

    setMessages(fetchedMessages);
  } catch (error) {
    console.error("Error fetching chat history:", error);
  }
};




  export const createChart = async (
    msgId,
    setMessages,
    setModalChartData,
    setModalChartType,
    setShowChartModal,
    setSnackbarMessage,
    setSnackbarSeverity,
    setOpenSnackbar
  ) => {
    console.log("Creating chart for message ID:", msgId);
  setSnackbarMessage("Loading chart");
  setSnackbarSeverity("info");
  setOpenSnackbar(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/chat/create-chart?message_id=${msgId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }
      );
  
      if (!response.ok) throw new Error("Failed to create chart");
      
      const data = await response.json();
  
      const cleanJsonString = data.json_string.replace(/\n/g, "").replace(/`(.*?)`/g, "<strong>$1</strong>").trim();
      const parsedData = JSON.parse(cleanJsonString);
      const messageFromAI= data.message
      console.log(messageFromAI);
      
      setMessages((prevMessages) =>
        prevMessages.map((msg) =>
          msg.msg_id === msgId && msg.sender === "bot"
            ? { ...msg, chartData: parsedData, chartType: data.chart_type, ai_message:messageFromAI }
            : msg
        )
      );
  
    
      setModalChartData(parsedData);
      setModalChartType(data.chart_type);
      setShowChartModal(true);
    } catch (error) {
      console.error("Error creating chart:", error);
      setSnackbarMessage("No suitable chart can be made for the query");
      setSnackbarSeverity("error");
      setOpenSnackbar(true);
    }
  };
  

  