import { useState, useRef, useEffect } from "react";
import { sendChatMessage } from "../api";
import ChatWorkoutCard from "./ChatWorkoutCard";

function LoadingDots() {
  return (
    <span style={{ display: "inline-flex", gap: 3 }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "#9ca3af",
            animation: `chatDot 1.2s ${i * 0.2}s infinite ease-in-out`,
          }}
        />
      ))}
      <style>{`@keyframes chatDot { 0%,80%,100% { opacity: 0.3; } 40% { opacity: 1; } }`}</style>
    </span>
  );
}

export default function ChatPanel({ userId, weekKey, onUseWorkout, onClose }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hey! I'm your AI coach. Ask me about machines, stretches, or say something like \"create a 30-min cardio plan\" and I'll build it for you.",
      action: null,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async () => {
    const msg = input.trim();
    if (!msg || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: msg, action: null }]);
    setLoading(true);

    try {
      const response = await sendChatMessage(userId, msg, { weekKey });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: response.message,
          action: response.type === "create_workout" ? { type: "create_workout", workout: response.workout } : null,
        },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: `Something went wrong: ${e.message}`, action: null },
      ]);
    }

    setLoading(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        zIndex: 100,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#f3f4f6",
          borderRadius: "20px 20px 0 0",
          width: "100%",
          maxWidth: 480,
          height: "75vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxSizing: "border-box",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
            padding: "14px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
          }}
        >
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#fff" }}>AI Coach</div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>Ask anything about your workouts</div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "none",
              color: "#fff",
              width: 32,
              height: 32,
              borderRadius: 8,
              fontSize: 18,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ×
          </button>
        </div>

        {/* Messages */}
        <div
          ref={scrollRef}
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "12px 14px",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              }}
            >
              <div style={{ maxWidth: "82%", minWidth: 0 }}>
                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: msg.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                    background: msg.role === "user" ? "#2563eb" : "#fff",
                    color: msg.role === "user" ? "#fff" : "#1a1a2e",
                    fontSize: 13,
                    lineHeight: 1.5,
                    border: msg.role === "user" ? "none" : "1px solid #e5e7eb",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    overflowWrap: "break-word",
                  }}
                >
                  {msg.text}
                </div>
                {msg.action?.type === "create_workout" && msg.action.workout && (
                  <ChatWorkoutCard
                    workout={msg.action.workout}
                    onAddToDay={() => onUseWorkout(msg.action.workout)}
                    onSaveForLater={() => {
                      setMessages((prev) => [
                        ...prev,
                        { role: "assistant", text: "Saved! You'll find it in your workout picker next time.", action: null },
                      ]);
                    }}
                  />
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: "flex", justifyContent: "flex-start" }}>
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: "14px 14px 14px 4px",
                  background: "#fff",
                  border: "1px solid #e5e7eb",
                }}
              >
                <LoadingDots />
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div
          style={{
            padding: "10px 14px 14px",
            paddingBottom: "max(14px, env(safe-area-inset-bottom))",
            background: "#fff",
            borderTop: "1px solid #e5e7eb",
            display: "flex",
            gap: 8,
            flexShrink: 0,
            boxSizing: "border-box",
          }}
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about workouts, machines, stretches..."
            style={{
              flex: 1,
              minWidth: 0,
              padding: "10px 14px",
              borderRadius: 12,
              border: "1.5px solid #e5e7eb",
              fontSize: 14,
              outline: "none",
              fontFamily: "inherit",
              boxSizing: "border-box",
            }}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            style={{
              padding: "10px 16px",
              borderRadius: 12,
              border: "none",
              background: loading || !input.trim() ? "#d1d5db" : "#2563eb",
              color: "#fff",
              fontSize: 13,
              fontWeight: 700,
              cursor: loading || !input.trim() ? "default" : "pointer",
              flexShrink: 0,
            }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
