import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import axios from "axios";
import Sidebar from "./Sidebar";

const API = "https://YOUR_RAILWAY_URL";

var socket = io(API, {
  transports: ["websocket"],
  reconnectionAttempts: 5,
});

function ChatRoom() {
  var user = JSON.parse(localStorage.getItem("user"));
  var [room, setRoom] = useState("general");
  var [message, setMessage] = useState("");
  var [messages, setMessages] = useState([]);
  var [typingText, setTypingText] = useState("");
  var [onlineCount, setOnlineCount] = useState(0);
  var messagesEndRef = useRef(null);
  var typingTimeout = useRef(null);

  useEffect(function () {
    socket.emit("user_online", user.id);

    socket.on("receive_message", function (data) {
      setMessages(function (prev) {
        return prev.concat(data);
      });
    });

    socket.on("online_users", function (users) {
      setOnlineCount(users.length);
    });

    socket.on("typing", function (data) {
      setTypingText(data.senderName + " is typing...");
    });

    socket.on("stop_typing", function () {
      setTypingText("");
    });

    return function () {
      socket.off("receive_message");
      socket.off("online_users");
      socket.off("typing");
      socket.off("stop_typing");
    };
  }, []); // eslint-disable-line

  useEffect(
    function () {
      socket.emit("join_room", room);
      setMessages([]);

      axios
        .get(API + "/api/auth/messages/" + room)
        .then(function (res) {
          setMessages(res.data);
        })
        .catch(function (err) {
          console.log(err);
        });
    },
    [room]
  ); // eslint-disable-line

  useEffect(
    function () {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
      }
    },
    [messages]
  );

  function sendMessage() {
    if (!message.trim()) return;

    socket.emit("send_message", {
      senderId: user.id,
      senderName: user.name,
      room: room,
      message: message.trim(),
    });

    socket.emit("stop_typing", { room: room });
    setMessage("");
  }

  function handleTyping(e) {
    setMessage(e.target.value);
    socket.emit("typing", { room: room, senderName: user.name });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(function () {
      socket.emit("stop_typing", { room: room });
    }, 2000);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  function logout() {
    localStorage.clear();
    window.location.href = "/login";
  }

  function formatTime(dateStr) {
    return new Date(dateStr).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div style={styles.wrapper}>
      <Sidebar
        currentRoom={room}
        setRoom={setRoom}
        user={user}
        logout={logout}
      />

      <div style={styles.chatArea}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h3 style={styles.roomName}>#{room}</h3>
            <p style={styles.onlineText}>🟢 {onlineCount} online</p>
          </div>
        </div>

        {/* Messages */}
        <div style={styles.messagesBox}>
          {messages.length === 0 && (
            <div style={styles.emptyState}>
              <p style={{ fontSize: "48px" }}>👋</p>
              <p style={{ fontSize: "18px", fontWeight: "600", color: "#444" }}>
                Welcome to #{room}!
              </p>
              <p style={{ fontSize: "14px", color: "#999" }}>
                Be the first to say hello.
              </p>
            </div>
          )}

          {messages.map(function (msg, index) {
            var isMe = msg.senderId === user.id;
            return (
              <div
                key={index}
                style={{
                  display: "flex",
                  justifyContent: isMe ? "flex-end" : "flex-start",
                  alignItems: "flex-end",
                  gap: "8px",
                  marginBottom: "12px",
                }}
              >
                {!isMe && (
                  <div style={styles.avatarSmall}>
                    {msg.senderName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div style={{ maxWidth: "65%" }}>
                  {!isMe && (
                    <p style={styles.senderName}>{msg.senderName}</p>
                  )}
                  <div
                    style={{
                      padding: "10px 14px",
                      borderRadius: isMe
                        ? "18px 18px 4px 18px"
                        : "18px 18px 18px 4px",
                      background: isMe ? "#dcf8c6" : "#fff",
                      boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
                    }}
                  >
                    <p style={styles.msgText}>{msg.message}</p>
                    <p style={styles.msgTime}>{formatTime(msg.createdAt)}</p>
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Typing Indicator */}
        {typingText !== "" && (
          <div style={styles.typingIndicator}>••• {typingText}</div>
        )}

        {/* Input Area */}
        <div style={styles.inputArea}>
          <input
            style={styles.inputBox}
            type="text"
            value={message}
            onChange={handleTyping}
            onKeyDown={handleKeyDown}
            placeholder={"Message #" + room + "..."}
          />
          <button
            style={{
              width: "46px",
              height: "46px",
              borderRadius: "50%",
              border: "none",
              background: message.trim() ? "#075e54" : "#ccc",
              color: "#fff",
              fontSize: "18px",
              cursor: message.trim() ? "pointer" : "default",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
            onClick={sendMessage}
            disabled={!message.trim()}
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    display: "flex",
    height: "100vh",
    fontFamily: "'Segoe UI', sans-serif",
    overflow: "hidden",
  },
  chatArea: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    background: "#e5ddd5",
  },
  header: {
    background: "#075e54",
    color: "#fff",
    padding: "14px 20px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
  },
  roomName: { margin: 0, fontSize: "16px" },
  onlineText: { margin: 0, fontSize: "12px", opacity: 0.8 },
  messagesBox: {
    flex: 1,
    overflowY: "auto",
    padding: "20px 16px",
  },
  emptyState: {
    textAlign: "center",
    marginTop: "80px",
  },
  avatarSmall: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    background: "#128c7e",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    fontSize: "14px",
    flexShrink: 0,
  },
  senderName: {
    fontSize: "12px",
    color: "#075e54",
    fontWeight: "700",
    margin: "0 0 3px 4px",
  },
  msgText: {
    margin: 0,
    fontSize: "14px",
    lineHeight: "1.5",
    wordBreak: "break-word",
  },
  msgTime: {
    margin: "4px 0 0",
    fontSize: "10px",
    color: "#999",
    textAlign: "right",
  },
  typingIndicator: {
    padding: "6px 20px",
    fontSize: "12px",
    color: "#555",
    fontStyle: "italic",
  },
  inputArea: {
    display: "flex",
    padding: "12px 16px",
    background: "#f0f2f5",
    gap: "10px",
    alignItems: "center",
  },
  inputBox: {
    flex: 1,
    padding: "12px 18px",
    borderRadius: "24px",
    border: "none",
    outline: "none",
    fontSize: "14px",
    background: "#fff",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  },
};

export default ChatRoom;
