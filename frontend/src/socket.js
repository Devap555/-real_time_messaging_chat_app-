import { io } from 'socket.io-client';

const SOCKET_ENDPOINT = import.meta.env.VITE_API_BASE ? new URL(import.meta.env.VITE_API_BASE).origin : 'http://localhost:5000';

const socket = io(SOCKET_ENDPOINT, {
  autoConnect: false, // Prevent auto-connection; connect manually when needed
});

export default socket;
