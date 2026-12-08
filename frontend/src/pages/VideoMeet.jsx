import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { activityService } from "../api/activityService";
import { useAuth } from "../hooks/useAuth";
import { useChat } from "../hooks/useChat";
import { useLocalMedia } from "../hooks/useLocalMedia";
import { usePeerMesh } from "../hooks/usePeerMesh";
import { useRoomSocket } from "../hooks/useRoomSocket";
import { useScreenShare } from "../hooks/useScreenShare";
import ChatPanel from "../components/meeting/ChatPanel.jsx";
import ControlBar from "../components/meeting/ControlBar.jsx";
import Lobby from "../components/meeting/Lobby.jsx";
import VideoTile from "../components/meeting/VideoTile.jsx";

// ─────────────────────────────────────────────────────────────────────────────
// This page only CONNECTS the pieces. Read it top to bottom = the whole system:
//
//   useLocalMedia   my camera + mic                 (hooks/useLocalMedia.js)
//   useRoomSocket   the signaling connection         (hooks/useRoomSocket.js)
//   usePeerMesh     connections to every other user  (hooks/usePeerMesh.js)
//   useScreenShare  swap camera <-> screen           (hooks/useScreenShare.js)
//   useChat         chat through the server          (hooks/useChat.js)
// ─────────────────────────────────────────────────────────────────────────────
export default function VideoMeet() {
  const { code } = useParams(); // room code from the URL: /room/:code
  const navigate = useNavigate();
  const location = useLocation(); // Dashboard/History pass { role } here
  const { user, isAuthenticated } = useAuth(); // guests are allowed, so user can be null

  const [joined, setJoined] = useState(false);
  const [username, setUsername] = useState(user?.name ?? "");

  // 1. open my camera/mic right away (the lobby shows the preview)
  const media = useLocalMedia();
  // 2. prepare the socket (not connected until I press Join)
  const { socket, join, leave } = useRoomSocket(code);
  // 3. everything WebRTC: connect to the others, receive their video
  const { remoteStreams, replaceVideoTrack } = usePeerMesh({
    socket,
    localStream: media.stream,
  });
  // 4. optional extras
  const screen = useScreenShare({
    cameraStream: media.stream,
    replaceVideoTrack,
  });
  const chat = useChat({ socket, username: username.trim() });

  const handleJoin = () => {
    setJoined(true);
    // Signed-in users get this room added to their history (best effort: a
    // failure here must never block the call).
    if (isAuthenticated) {
      activityService
        .add({
          meetingCode: code.toLowerCase(),
          role: location.state?.role ?? "joined",
        })
        .catch(() => {});
    }
    join(); // connect -> useRoomSocket sends "join-call" -> server tells everyone -> handshakes start
  };

  const handleLeave = () => {
    leave();
    navigate("/"); // leaving the page also stops camera + closes connections (hook cleanups)
  };

  if (!joined) {
    return (
      <Lobby
        code={code}
        username={username}
        onUsernameChange={setUsername}
        stream={media.stream}
        ready={media.ready}
        camOn={media.camOn}
        micOn={media.micOn}
        onToggleCamera={media.toggleCamera}
        onToggleMic={media.toggleMic}
        onJoin={handleJoin}
      />
    );
  }

  const remotes = Object.entries(remoteStreams); // [[socketId, stream], ...]

  return (
    <div className="flex h-dvh flex-col gap-3 bg-slate-950 p-3">
      <div className="flex min-h-0 flex-1 flex-col gap-3 sm:flex-row">
        <div className="grid min-h-0 flex-1 auto-rows-fr content-center gap-3 overflow-y-auto [grid-template-columns:repeat(auto-fit,minmax(260px,1fr))]">
          <VideoTile
            stream={screen.previewStream}
            label={screen.isSharing ? "You (screen)" : "You"}
            muted
            mirrored={!screen.isSharing}
          />
          {remotes.map(([id, stream]) => (
            // We only know the other person's socket id (not their name yet).
            <VideoTile
              key={id}
              stream={stream}
              label={`Guest ${id.slice(0, 4)}`}
            />
          ))}
        </div>

        {chat.isOpen && (
          <ChatPanel
            messages={chat.messages}
            onSend={chat.sendMessage}
            onClose={chat.toggleChat}
          />
        )}
      </div>

      <ControlBar
        media={media}
        screen={screen}
        chat={chat}
        onLeave={handleLeave}
      />
    </div>
  );
}
