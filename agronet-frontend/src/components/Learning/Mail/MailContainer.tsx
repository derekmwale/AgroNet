import React, { useState } from "react";
import MessageList from "./MailList";
import MailChat from "./MailChat";

type Chat = {
  id: number;
  name: string;
  avatar?: string;
  handle?: string;
};

const MailContainer: React.FC = () => {
  const [activeChat, setActiveChat] = useState<Chat | null>(null);

  const handleSelectChat = (msg: any) => {
    // msg object from MailList has id, name, avatar, handle
    setActiveChat({
      id: msg.id,
      name: msg.name,
      avatar: msg.avatar,
      handle: msg.handle,
    });
  };

  return (
    <div className="flex gap-4 h-screen bg-gray-50">
      {/* Left: Message List */}
      <div className="w-1/3 overflow-auto border-r">
        <MessageListWithSelect onSelect={handleSelectChat} />
      </div>

      {/* Right: Chat or Empty State */}
      <div className="w-2/3 overflow-auto">
        {activeChat ? (
          <MailChat activeChat={activeChat} />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Select a conversation to start
          </div>
        )}
      </div>
    </div>
  );
};

// Wrapper around MessageList that adds click handlers
const MessageListWithSelect: React.FC<{ onSelect: (msg: any) => void }> = ({
  onSelect,
}) => {
  const messages = require("../../../Dummy-data/messages").default;

  return (
    <div className="max-w-2xl p-4">
      <h2 className="text-2xl font-bold mb-4">Messages</h2>
      <div className="bg-gray-100 p-2 rounded-lg flex space-x-4 text-gray-500">
        <span className="font-bold text-black">All Messages</span>
        <span>The Newest</span>
        <span>Top Rated</span>
        <span>Forum</span>
      </div>
      <div className="mt-4 space-y-4">
        {messages.map((msg: any) => (
          <div
            key={msg.id}
            onClick={() => onSelect(msg)}
            className="flex items-center bg-gray-200 p-4 rounded-lg cursor-pointer hover:bg-gray-300 transition-colors"
          >
            <img
              src={msg.avatar}
              alt={msg.name}
              className="w-12 h-12 rounded-full mr-4"
            />
            <div className="flex-1">
              <p className="font-bold text-lg">
                {msg.name}
                {msg.handle && <span className="text-gray-500"> {msg.handle}</span>}
              </p>
              <p className="text-gray-700">{msg.message}</p>
            </div>
            <div className="text-gray-500 flex items-center">
              <span className="mr-2">⏰ {msg.time}</span>
              {msg.isBookmarked ? <span>📖</span> : <span>📚</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MailContainer;
