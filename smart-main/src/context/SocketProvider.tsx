 "use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';

type SocketContextType = {
  socket: Socket | null;
  isConnected: boolean;
  logs: any[];
  alerts: any[];
  unreadNotifications: number;
};

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    const socketInstance = io('/api/socket'); // Connect to our API route

    socketInstance.on('connect', () => {
      console.log('Socket connected');
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    // Listen for live logs
    socketInstance.on('liveLog', (newLog: any) => {
      setLogs(prev => [newLog, ...prev.slice(0, 49)]); // Keep last 50
    });

    // Listen for new alerts
    socketInstance.on('newAlert', (newAlert: any) => {
      setAlerts(prev => [newAlert, ...prev.slice(0, 49)]);
      if (newAlert.severity !== 'active') {
        setUnreadNotifications(prev => prev + 1);
      }
    });

    // Update unread count
    socketInstance.on('unreadCount', (count: number) => {
      setUnreadNotifications(count);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.close();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, isConnected, logs, alerts, unreadNotifications }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
}

