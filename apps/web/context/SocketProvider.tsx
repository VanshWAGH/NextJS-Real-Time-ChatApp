'use client'
import React, { useEffect, useCallback, createContext, useContext, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface ISocketContext {
  sendMessage: (msg: string) => void;
  messages: string[];
}

interface SocketProviderProps {
  children?: React.ReactNode;
}

const SocketContext = createContext<ISocketContext | null>(null);

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<string[]>([]);

  const sendMessage = useCallback((msg: string) => {
    if (socket && msg.trim()) {
      socket.emit('event:message', { message: msg });
      console.log("Send Message:", msg);
    }
  }, [socket]);

  useEffect(() => {
    const _socket: Socket = io("http://localhost:8000");

    _socket.on("connect", () => {
      console.log("Connected to socket server:", _socket.id);
      setSocket(_socket);
    });

    _socket.on('event:message', ({ message }: { message: string }) => {
      console.log("Message received:", message);
      setMessages((prev) => [...prev, message]);
    });

    _socket.on("disconnect", () => {
      console.log("Socket disconnected");
      setSocket(null);
    });

    _socket.on("connect_error", (error) => {
      console.error("Connection error:", error);
    });

    // Set socket immediately so it can be used even before connection
    setSocket(_socket);

    return () => {
      _socket.disconnect();
      setSocket(null);
    };
  }, []);

  return (
    <SocketContext.Provider value={{ sendMessage, messages }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
};
