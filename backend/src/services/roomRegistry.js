// In-memory state of meetings that are live RIGHT NOW (who is inside, who is
// waiting, chat history). The database only stores the lifecycle status;
// this registry is the source of truth for "is the host actually here".
//
// Both the socket layer and the REST controller read from it, so it lives in
// its own module.

const rooms = new Map(); // code -> LiveRoom

export const MAX_PARTICIPANTS = 6; // the UI promises "up to 6 people"
export const MAX_WAITING = 20; // cap on simultaneous join requests
export const MAX_CHAT_HISTORY = 200;

export function createLiveRoom({ code, hostSocketId, hostUserId, hostName }) {
  const room = {
    code,
    hostSocketId,
    hostUserId: String(hostUserId),
    participants: new Map(), // socketId -> { id, name, userId, isHost }
    waiting: new Map(), // socketId -> { id, name, requestedAt }
    messages: [], // { data, sender, senderId }
  };
  room.participants.set(hostSocketId, {
    id: hostSocketId,
    name: hostName,
    userId: String(hostUserId),
    isHost: true,
  });
  rooms.set(code, room);
  return room;
}

export const getLiveRoom = (code) => rooms.get(code);
export const hasLiveRoom = (code) => rooms.has(code);
export const deleteLiveRoom = (code) => rooms.delete(code);
export const liveRoomCodes = () => [...rooms.keys()];

// What clients are allowed to know about a participant.
export const publicParticipant = (p) => ({
  id: p.id,
  name: p.name,
  isHost: p.isHost,
});
