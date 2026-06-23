import type { Server } from "socket.io";

let io: Server | undefined;

export function setSocketServer(server: Server) {
  io = server;
}

export function emitToUser(userId: string, event: string, payload: unknown) {
  io?.to(`user:${userId}`).emit(event, payload);
}

export function emitToSeller(sellerId: string, event: string, payload: unknown) {
  io?.to(`seller:${sellerId}`).emit(event, payload);
}

export function emitToAdmins(event: string, payload: unknown) {
  io?.to("role:ADMIN").emit(event, payload);
}
