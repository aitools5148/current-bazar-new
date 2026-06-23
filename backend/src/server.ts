import { createServer } from "http";
import { Server } from "socket.io";
import { app } from "./app";
import { env } from "./config/env";
import { prisma } from "./lib/prisma";
import { setSocketServer } from "./lib/socket";

const httpServer = createServer(app);

export const io = new Server(httpServer, {
  cors: {
    origin: env.CLIENT_URL,
    credentials: true,
  },
});

setSocketServer(io);

io.on("connection", async (socket) => {
  const userId = String(socket.handshake.auth?.userId || socket.handshake.query?.userId || "");

  if (userId) {
    socket.join(`user:${userId}`);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, sellerProfile: { select: { id: true } } },
    });

    if (user?.role) {
      socket.join(`role:${user.role}`);
    }

    if (user?.sellerProfile?.id) {
      socket.join(`seller:${user.sellerProfile.id}`);
    }
  }

  socket.emit("connected", { message: "Connected to Current Bazar notifications" });
});

httpServer.listen(env.PORT, () => {
  console.log(`Current Bazar API running on http://localhost:${env.PORT}`);
});
