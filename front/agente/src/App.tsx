import { useState, useEffect, useRef } from "react";
import "./App.css";

const API_URL = "http://localhost:3001";

interface ChatMessage {
  role: "user" | "agent";
  text: string;
}

function App() {

  const [message, setMessage] = useState<string>("");
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // ======================================
  // APRESENTAÇÃO AUTOMÁTICA
  // ======================================
  useEffect(() => {
    const apresentar = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_URL}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: "Olá! Pode se apresentar?" })
        });
        const data = await res.json();
        setChat([{ role: "agent", text: data.reply || "Olá! Sou a HardBot 🤖" }]);
        if (data.sessionId) setSessionId(data.sessionId);
      } catch {
        setChat([{ role: "agent", text: "Olá! Sou a HardBot 🤖, sua assistente de hardware!" }]);
      } finally {
        setLoading(false);
      }
    };
    apresentar();
  }, []);

  // ======================================
  // SCROLL AUTOMÁTICO
  // ======================================
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  // ======================================
  // ENVIAR MENSAGEM
  // ======================================
  const sendMessage = async () => {
    if (!message.trim()) return;
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, sessionId })
      });
      if (!res.ok) throw new Error("Erro ao comunicar com servidor");
      const data = await res.json();
      setChat((prev) => [
        ...prev,
        { role: "user", text: message },
        { role: "agent", text: data.reply || "Sem resposta" }
      ]);
      if (data.sessionId) setSessionId(data.sessionId);
      setMessage("");
    } catch (error) {
      console.error(error);
      setChat((prev) => [
        ...prev,
        { role: "agent", text: "❌ Erro ao conectar com o servidor" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") sendMessage();
  };

  // ======================================
  // RENDER
  // ======================================
  return (
    <div className="container">

      <h1>⬡ HardBot — Assistente de Hardware</h1>

      <div className="chat-box">
        {chat.map((msg, index) => (
          <div key={index} className={`msg ${msg.role}`}>
            {msg.text}
          </div>
        ))}
        {loading && <div className="loading">⏳ HardBot está pensando...</div>}
        <div ref={chatEndRef} />
      </div>

      <div className="input-area">
        <input
          type="text"
          value={message}
          placeholder="Pergunte sobre hardware..."
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
        />
        <button onClick={sendMessage} disabled={loading}>
          {loading ? "..." : "Enviar"}
        </button>
      </div>

    </div>
  );
}

export default App;