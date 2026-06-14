// Lightweight WebSocket chat service for frontend-backend messaging
// Usage:
//  import chatService from '../../services/chatService';
//  chatService.connect(roomId);
//  const unsubscribe = chatService.subscribe(msg => ...);
//  chatService.sendMessage(payload);
//  chatService.close();

type MessageCallback = (data: any) => void;

class ChatService {
  private socket: WebSocket | null = null;
  private callbacks: MessageCallback[] = [];
  private roomId: string | null = null;

  private getWebSocketUrl(roomId: string) {
    const wsProtocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    // Try to get from Vite env, window, or fallback to current host
    const override = (import.meta.env.VITE_WS_URL as string) || (window as any).ENV_WS_URL;
    const host = override ? override : `${wsProtocol}://${window.location.host}`;
    // Typical Django Channels path: /ws/chat/<room>/
    return `${host.replace(/\/$/, '')}/ws/chat/${roomId}/`;
  }

  connect(roomId: string) {
    if (this.socket && this.roomId === roomId) return; // already connected
    this.close();
    this.roomId = roomId;
    const url = this.getWebSocketUrl(roomId);
    this.socket = new WebSocket(url);

    this.socket.onopen = () => {
      console.info('[ChatService] connected to', url);
    };

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.callbacks.forEach((cb) => cb(data));
      } catch (err) {
        console.warn('[ChatService] failed to parse message', event.data);
      }
    };

    this.socket.onclose = () => {
      console.info('[ChatService] socket closed');
      this.socket = null;
      this.roomId = null;
    };

    this.socket.onerror = (err) => {
      console.error('[ChatService] socket error', err);
    };
  }

  subscribe(cb: MessageCallback) {
    this.callbacks.push(cb);
    // return unsubscribe
    return () => {
      this.callbacks = this.callbacks.filter((c) => c !== cb);
    };
  }

  sendMessage(payload: any) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      console.warn('[ChatService] socket not open. Message not sent', payload);
      return;
    }
    try {
      this.socket.send(JSON.stringify(payload));
    } catch (err) {
      console.error('[ChatService] failed to send', err);
    }
  }

  close() {
    if (this.socket) {
      try {
        this.socket.close();
      } catch (e) {
        // ignore
      }
    }
    this.socket = null;
    this.roomId = null;
    this.callbacks = [];
  }
}

const chatService = new ChatService();
export default chatService;
