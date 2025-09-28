// WebSocket Service for React Native real-time updates
import * as SecureStore from "expo-secure-store";

class WebSocketService {
  constructor() {
    this.websocket = null;
    this.listeners = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
    this.isConnecting = false;
    this.lastHeartbeat = null;
    this.heartbeatInterval = null;
    this.connectionLostTimestamp = null;
  }

  async connect() {
    if (this.websocket?.readyState === WebSocket.OPEN || this.isConnecting) {
      return;
    }

    this.isConnecting = true;

    try {
      const baseUrl = await SecureStore.getItemAsync("app.baseUrl");
      if (!baseUrl) {
        throw new Error("Server URL not configured");
      }

      // Convert HTTP/HTTPS URL to WebSocket URL
      const wsUrl =
        baseUrl.replace(/^https?:\/\//, (match) =>
          match === "https://" ? "wss://" : "ws://"
        ) + "/ws/frontend";

      this.websocket = new WebSocket(wsUrl);

      this.websocket.onopen = () => {
        this.reconnectAttempts = 0;
        this.reconnectDelay = 1000;
        this.isConnecting = false;
        this.lastHeartbeat = Date.now();
        this.connectionLostTimestamp = null;
        this.startHeartbeatMonitoring();
        this.notifyListeners("connected", { status: "connected" });
      };

      this.websocket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          // Update heartbeat on any message
          this.lastHeartbeat = Date.now();

          if (message.type && message.data !== undefined) {
            this.notifyListeners(message.type, message.data);
          }
        } catch (error) {
          console.error("Failed to parse WebSocket message:", error);
        }
      };

      this.websocket.onerror = (error) => {
        console.error("WebSocket connection error:", error);
        this.isConnecting = false;
      };

      this.websocket.onclose = (event) => {
        this.websocket = null;
        this.isConnecting = false;
        this.stopHeartbeatMonitoring();

        if (!this.connectionLostTimestamp) {
          this.connectionLostTimestamp = Date.now();
        }

        if (event.code !== 1000) {
          // Not a normal closure
          this.handleConnectionError();
        }
      };
    } catch (error) {
      console.error("Failed to create WebSocket connection:", error);
      this.isConnecting = false;
      this.handleConnectionError();
    }
  }

  handleConnectionError() {
    if (this.websocket) {
      this.websocket.close();
      this.websocket = null;
    }

    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;

      setTimeout(() => {
        this.connect();
      }, this.reconnectDelay);

      // Exponential backoff
      this.reconnectDelay = Math.min(this.reconnectDelay * 2, 30000);
    } else {
      console.error("Max reconnection attempts reached for WebSocket");
      this.notifyListeners("connection_failed", {
        message: "Failed to establish WebSocket connection",
      });
    }
  }

  disconnect() {
    if (this.websocket) {
      this.websocket.close(1000, "Manual disconnect");
      this.websocket = null;
    }
    this.stopHeartbeatMonitoring();
    this.listeners.clear();
    this.isConnecting = false;
  }

  startHeartbeatMonitoring() {
    this.stopHeartbeatMonitoring();

    this.heartbeatInterval = setInterval(() => {
      const now = Date.now();
      const timeSinceLastHeartbeat = now - (this.lastHeartbeat || now);

      // If no heartbeat for 45 seconds, consider connection stale
      if (timeSinceLastHeartbeat > 45000) {
        console.warn(
          "WebSocket heartbeat timeout detected, triggering reconnection"
        );
        this.handleConnectionError();
      }
    }, 15000); // Check every 15 seconds
  }

  stopHeartbeatMonitoring() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  getConnectionHealth() {
    const isConnected = this.isConnected();
    const timeSinceLastHeartbeat = this.lastHeartbeat
      ? Date.now() - this.lastHeartbeat
      : null;

    return {
      isConnected,
      lastHeartbeat: this.lastHeartbeat,
      timeSinceLastHeartbeat,
      connectionLostTimestamp: this.connectionLostTimestamp,
      isStale: timeSinceLastHeartbeat ? timeSinceLastHeartbeat > 30000 : false,
    };
  }

  addEventListener(eventType, callback) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType).add(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(eventType);
      if (callbacks) {
        callbacks.delete(callback);
        if (callbacks.size === 0) {
          this.listeners.delete(eventType);
        }
      }
    };
  }

  notifyListeners(eventType, data) {
    const callbacks = this.listeners.get(eventType);
    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          // Add timestamp to ensure unique data objects for React state updates
          const enhancedData = {
            ...data,
            timestamp: data.timestamp || Date.now(),
            _wsEventId: `${eventType}_${Date.now()}_${Math.random()}`,
          };
          callback(enhancedData);
        } catch (error) {
          console.error("Error in WebSocket callback:", error);
        }
      });
    }
  }

  isConnected() {
    return this.websocket?.readyState === WebSocket.OPEN;
  }
}

// Create singleton instance
const websocketService = new WebSocketService();

export default websocketService;
