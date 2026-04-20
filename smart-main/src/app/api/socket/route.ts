import { ServerResponse } from 'http';
import { NextRequest } from 'next/server';
import { Server } from 'socket.io';
// import { createAdapter } from '@socket.io/postgres-adapter'; // Optional later
// For now, simple in-memory

let ioInstance: Server | null = null;

export async function GET(req: NextRequest, res: ServerResponse) {
  if (ioInstance) return res;

  const { Server: IOServer } = await import('socket.io');
  
  // Get the existing server instance
  // In Next.js App Router, we use a singleton pattern
  ioInstance = new IOServer(res.socket.server! as any, {
    path: '/api/socket',
    addTrailingSlash: false,
    cors: {
      origin: "http://localhost:3000",
      methods: ["GET", "POST"]
    }
  });

  ioInstance.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Simulate periodic events
    const interval = setInterval(() => {
      // Simulate log every 3-10s
      if (Math.random() > 0.3) {
        socket.emit('liveLog', {
          id: `log_${Date.now()}`,
          name: ['Ahmed Ali', 'Fatma Said', 'Unknown'][Math.floor(Math.random()*3)],
          studentId: 'STU1234',
          timestamp: new Date().toISOString(),
          location: 'North Gate',
          status: Math.random() > 0.15 ? 'authorized' : 'denied',
          photoUrl: `https://i.pravatar.cc/60?u=${Math.random()}`
        });
      }

      // Alert every ~30s
      if (Math.random() > 0.85) {
        socket.emit('newAlert', {
          id: `alert_${Date.now()}`,
          title: 'Suspicious activity',
          severity: ['active', 'warning', 'critical'][Math.floor(Math.random()*3)],
          location: 'Library Entrance',
          createdAt: new Date().toISOString()
        });
      }
    }, Math.random() * 7000 + 3000);

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      clearInterval(interval);
    });
  });

  res.socket.server!.once('close', () => {
    ioInstance?.close();
    ioInstance = null;
  });

  // Return 200 to indicate successful upgrade
  res.writeHead(200, {
    'Access-Control-Allow-Origin': 'http://localhost:3000',
    'Access-Control-Allow-Methods': 'GET, POST',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end();
}
