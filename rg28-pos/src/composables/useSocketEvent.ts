import { onMounted, onUnmounted } from "vue";
import { getSocket } from "@/socket";

export function useSocketEvent(
  eventName: string,
  callback: (data: any) => void,
) {
  let socket: any = null;

  onMounted(() => {
    socket = getSocket();
    console.log(
      `[useSocketEvent] Setting up listener for "${eventName}"`,
      socket,
    );

    if (socket) {
      // Add a catch-all listener for debugging
      const debugListener = (data: any) => {
        console.log(`[useSocketEvent] Event "${eventName}" received:`, data);
      };

      if (socket.connected) {
        console.log(
          `[useSocketEvent] Socket already connected, registering listener for "${eventName}"`,
        );
        socket.onAny((event: string, ...args: any[]) => {
          console.log(`[Socket.IO] Received event: "${event}"`, args);
        });
        socket.on(eventName, (data: any) => {
          debugListener(data);
          callback(data);
        });
      } else {
        console.log(
          `[useSocketEvent] Socket not connected, waiting for connection to register "${eventName}"`,
        );
        socket.once("connect", () => {
          console.log(
            `[useSocketEvent] Socket connected, now registering listener for "${eventName}"`,
          );
          socket.onAny((event: string, ...args: any[]) => {
            console.log(`[Socket.IO] Received event: "${event}"`, args);
          });
          socket.on(eventName, (data: any) => {
            debugListener(data);
            callback(data);
          });
        });
      }
    } else {
      console.error(
        `[useSocketEvent] Socket is null, cannot register listener for "${eventName}"`,
      );
    }
  });

  onUnmounted(() => {
    if (socket) {
      socket.off(eventName, callback);
    }
  });
}

export function emitSocketEvent(eventName: string, data: any) {
  const socket = getSocket();

  if (socket) {
    if (socket.connected) {
      socket.emit(eventName, data);
    } else {
      socket.once("connect", () => {
        socket.emit(eventName, data);
      });
    }
  }
}
