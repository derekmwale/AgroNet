import React, { useEffect, useState, useRef } from "react";
import { Send } from "@mui/icons-material";
import chatService from "../../../services/chatService";

const MailChat = ({ activeChat }: { activeChat: any }) => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activeChat || !activeChat.id) return;
    // Connect to room
    chatService.connect(String(activeChat.id));

    // Subscribe to incoming messages
    const unsubscribe = chatService.subscribe((data) => {
      // Expecting backend to send JSON messages with at least {type, message, sender, timestamp}
      setMessages((prev) => [...prev, data]);
    });

    // Optionally: fetch initial messages via REST here if backend exposes it

    return () => {
      unsubscribe();
      chatService.close();
      setMessages([]);
    };
  }, [activeChat]);

  useEffect(() => {
    // scroll to bottom on new message
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const payload = {
      type: "chat_message", // Django Channels consumer can use this to route
      message: input.trim(),
      // include any extra metadata expected by your backend
      sender: "frontend-user",
      timestamp: new Date().toISOString(),
    };
    chatService.sendMessage(payload);
    // optimistic add
    setMessages((prev) => [...prev, { ...payload, optimistic: true }]);
    setInput("");
  };

  return (
    <div className="w-full max-w-2xl mx-auto border rounded-lg shadow-lg overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-white flex items-center border-b">
        <img
          src="/images/man-derek.png"
          alt="Profile"
          className="rounded-full w-10 h-10 mr-3"
        />
        <div>
          <p className="font-bold">{activeChat?.name ?? "Chat"}</p>
          {activeChat?.name && (
            <p className="text-sm text-gray-500">@{activeChat.name.toLowerCase().replace(/\s+/g, "")}</p>
          )}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="p-4 bg-gray-100 h-96 overflow-y-auto">
        {messages.length === 0 && (
          <div className="text-gray-500">No messages yet. Start the conversation.</div>
        )}
        {messages.map((m, idx) => (
          <div key={idx} className={`flex mb-4 ${m.sender === "frontend-user" || m.optimistic ? "justify-end" : "justify-start"}`}>
            {m.sender !== "frontend-user" && (
              <div className="flex items-center">
                <span className="bg-purple-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold mr-2">OP</span>
                <div className="bg-white p-3 rounded-lg shadow-md max-w-xs break-words">{m.message}</div>
              </div>
            )}
            {(m.sender === "frontend-user" || m.optimistic) && (
              <>
                <div className="bg-teal-600 text-white p-3 rounded-lg shadow-md max-w-xs break-words">{m.message}</div>
                <img
                  src="/images/man-derek.png"
                  alt="User Profile"
                  className="rounded-full w-8 h-8 ml-2"
                />
              </>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t bg-white flex items-center">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
          type="text"
          placeholder="Write your message"
          className="flex-1 p-2 border rounded-lg outline-none"
        />
        <button onClick={handleSend} className="ml-2 bg-black text-white p-2 rounded-lg flex items-center cursor-pointer">
          <Send />
        </button>
      </div>
    </div>
  );
};

export default MailChat;
