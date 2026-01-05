import { createContext, useEffect } from "react";
import { io } from "socket.io-client";
import Console from "../utils/console";
import { apiBase } from "../utils/api";

export const SocketDataContext = createContext();

const socket = io(apiBase);

function SocketContext({ children }) {
  useEffect(() => {
    socket.on("connect", () => {
      Console.log("Connected to server");
    });

    socket.on("disconnect", () => {
      Console.log("Disconnected from server");
    });
  }, []);

  return (
    <SocketDataContext.Provider value={{ socket }}>
      {children}
    </SocketDataContext.Provider>
  );
}

export default SocketContext;
