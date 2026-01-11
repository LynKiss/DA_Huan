import React, { useState, useRef, useEffect } from "react";
import "./Chat.scss";

const Chat = () => {
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      sender: "bot", 
      text: "Xin chào! Tôi có thể giúp gì cho bạn?",
      suggestedQuestions: [
        "Giá tay cầm PS5 bao nhiêu?",
        "Danh sách sản phẩm",
        "Chế độ bảo hành"
      ]
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Format price with commas
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN').format(price);
  };

  // Handle suggested question click
  const handleSuggestedQuestion = (question) => {
    setInput(question);
    sendMessage(question);
  };

  // Send message function
  const sendMessage = async (suggestedQuestion = null) => {
    const messageToSend = suggestedQuestion || input;
    if (!messageToSend.trim()) return;

    // Add user message
    setMessages(prev => [...prev, { sender: "user", text: messageToSend }]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch("http://localhost:3001/question", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: messageToSend }),
      });
      
      const data = await response.json();
      let botResponse = {
        sender: "bot",
        text: data.message,
        suggestedQuestions: []
      };

      // Handle different intents
      switch (data.intent) {
        case "ask_price":
          if (data.related_products) {
            botResponse.text += "\n\nSản phẩm liên quan:";
            data.related_products.forEach(product => {
              botResponse.text += `\n- <a href="/product/${product.id}" class="product-link">${product.name}</a> (${formatPrice(product.price)}đ)`;
            });
          }
          botResponse.suggestedQuestions = [
            "Thông tin chi tiết sản phẩm",
            "Chế độ bảo hành",
            "Cách mua hàng"
          ];
          break;

        case "ask_product":
          if (data.products) {
            botResponse.text += "\n\nDanh sách sản phẩm:";
            data.products.forEach(product => {
              botResponse.text += `\n- <a href="/product/${product.id}" class="product-link">${product.name}</a> (${formatPrice(product.price)}đ)`;
            });
          }
          break;

        case "ask_warranty":
          botResponse.suggestedQuestions = [
            "Chính sách đổi trả",
            "Cách mua hàng"
          ];
          break;

        case "return_policy":
          botResponse.suggestedQuestions = [
            "Chế độ bảo hành",
            "Cách mua hàng"
          ];
          break;

        case "how_to_buy":
          botResponse.suggestedQuestions = [
            "Chế độ bảo hành",
            "Chính sách đổi trả"
          ];
          break;
      }

      setMessages(prev => [...prev, botResponse]);
    } catch (error) {
      console.error("Error:", error);
      setMessages(prev => [...prev, { 
        sender: "bot", 
        text: "Xin lỗi, có lỗi xảy ra khi xử lý yêu cầu của bạn." 
      }]);
    }

    setIsTyping(false);
  };

  return (
    <div className="chat-container">
      {/* Chat Button */}
      <div className="chat-button" onClick={() => setChatOpen(!chatOpen)}>
        <i className="fa-brands fa-facebook-messenger"></i>
      </div>

      {/* Chat Box */}
      {chatOpen && (
        <div className="chat-box">
          <div className="chat-header">
            <button className="close-btn" onClick={() => setChatOpen(false)}>×</button>
            <h4>Chat Bot</h4>
          </div>
          
          <div className="chat-body">
            {messages.map((msg, index) => (
              <div key={index} className={`chat-message ${msg.sender}`}>
                <div className="message-content" dangerouslySetInnerHTML={{ __html: msg.text }} />
                
                {/* Suggested Questions */}
                {msg.suggestedQuestions && msg.suggestedQuestions.length > 0 && (
                  <div className="suggested-questions">
                    {msg.suggestedQuestions.map((question, qIndex) => (
                      <div 
                        key={qIndex} 
                        className="suggested-question"
                        onClick={() => handleSuggestedQuestion(question)}
                      >
                        {question}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="chat-message bot typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-footer">
            <input
              type="text"
              placeholder="Nhập tin nhắn..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button onClick={() => sendMessage()}>
              <i className="fa-solid fa-paper-plane"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;
