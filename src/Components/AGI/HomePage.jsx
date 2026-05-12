import React, { useState } from "react";
import HomeScreen from "./HomeScreen";

export default function HomePage({ onQuestionSubmit }) {  // Change prop name
  const [recentChats, setRecentChats] = useState([
    "What are the top specialties that start the most number of patients?",
    "What is the gender split of patients in the market?",
  ]);

  return <HomeScreen recentChats={recentChats} onQuestionSubmit={onQuestionSubmit} />;
}
