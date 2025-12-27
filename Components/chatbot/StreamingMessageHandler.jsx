import React, { useState, useEffect } from "react";

/**
 * Component to handle streaming responses from AI
 * Simulates token-by-token streaming for ultra-fast perceived performance
 */
export default function StreamingMessageHandler({ content, onComplete, speed = 20 }) {
  const [displayedContent, setDisplayedContent] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex < content.length) {
      const timer = setTimeout(() => {
        setDisplayedContent(content.substring(0, currentIndex + 1));
        setCurrentIndex(currentIndex + 1);
      }, speed);

      return () => clearTimeout(timer);
    } else if (currentIndex === content.length && onComplete) {
      onComplete();
    }
  }, [currentIndex, content, speed, onComplete]);

  return (
    <div className="streaming-message">
      {displayedContent}
      {currentIndex < content.length && (
        <span className="inline-block w-1 h-4 bg-blue-600 ml-1 animate-pulse" />
      )}
    </div>
  );
}

/**
 * Hook for managing WebSocket connections for real-time streaming
 */
export function useStreamingChat(conversationId) {
  const [isConnected, setIsConnected] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    // In production, establish WebSocket connection
    // For now, simulate with polling
    
    const simulateConnection = () => {
      setIsConnected(true);
      return () => setIsConnected(false);
    };

    return simulateConnection();
  }, [conversationId]);

  const sendMessage = async (message) => {
    // In production, send via WebSocket for instant delivery
    // For now, use REST API with simulated streaming
    
    try {
      setStreamingMessage("");
      
      // Simulate streaming response
      const response = await fetch(`/api/chat/${conversationId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });

      // In production, read stream
      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        setStreamingMessage(prev => prev + chunk);
      }
    } catch (err) {
      setError(err);
      console.error("Streaming error:", err);
    }
  };

  return {
    isConnected,
    streamingMessage,
    sendMessage,
    error
  };
}

/**
 * Server-Sent Events (SSE) handler for real-time updates
 */
export class SSEManager {
  constructor(url) {
    this.eventSource = null;
    this.url = url;
    this.listeners = {};
  }

  connect() {
    this.eventSource = new EventSource(this.url);
    
    this.eventSource.onopen = () => {
      console.log("SSE connected");
      this.emit('connect');
    };

    this.eventSource.onerror = (error) => {
      console.error("SSE error:", error);
      this.emit('error', error);
    };

    this.eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.emit('message', data);
      } catch (error) {
        console.error("Error parsing SSE message:", error);
      }
    };
  }

  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }

  disconnect() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }
}