import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useChat } from "../../hooks/useChat";
import { useLocalMedia } from "../../hooks/useLocalMedia";
import { useMeetingSession } from "../../hooks/useMeetingSession";
import { usePeerMesh } from "../../hooks/usePeerMesh";
import { useRoomSocket } from "../../hooks/useRoomSocket";
import { useScreenShare } from "../../hooks/useScreenShare";
import ChatPanel from "./ChatPanel";
import ControlBar from "./ControlBar";
import EndMeetingDialog from "./EndMeetingDialog";
import JoinRequests from "./JoinRequests";
import Lobby from "./Lobby";
import VideoTile from "./VideoTile";
import WaitingRoom from "./WaitingRoom";

// ─────────────────────────────────────────────────────────────────────────────
// Everything that exists only WHILE a meeting can be entered. The page
// (VideoMeet) mounts this once the server says the code is joinable, and
// unmounts it when the meeting is over: that single unmount stops the camera,
// closes every peer connection and drops the socket.
//
//   useLocalMedia   my camera + mic                 (hooks/useLocalMedia.js)
//   useRoomSocket   the signaling connection         (hooks/useRoomSocket.js)
//   useMeetingSession  lobby -> waiting -> in-call   (hooks/useMeetingSession.js)
//   usePeerMesh     connections to every other user  (hooks/usePeerMesh.js)
//   useScreenShare  swap camera <-> screen           (hooks/useScreenShare.js)
//   useChat         chat through the server          (hooks/useChat.js)
// ─────────────────────────────────────────────────────────────────────────────
export default function MeetingRoom({ code, info, onOutcome }) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [username, setUsername] = useState(user?.name ?? "");
  const [confirmEnd, setConfirmEnd] = useState(false);

  const media = useLocalMedia();
  const { socket, connect } = useRoomSocket();
  const session = useMeetingSession({ socket, connect, code, onOutcome });
  const { remoteStreams, replaceVideoTrack } = usePeerMesh({
    socket,
    localStream: media.stream,
  });
  const screen = useScreenShare({
    cameraStream: media.stream,
    replaceVideoTrack,
  });
  const chat = useChat({ socket });

  const name = username.trim();

  const leave = () => {
    const wasHost = session.isHost;
    session.leave();
    if (wasHost)
      onOutcome({
        kind: "ended",
        message: "You ended the meeting for everyone.",
      });
    else navigate("/");
  };

  if (session.phase === "waiting") {
    return (
      <WaitingRoom code={code} name={name} onCancel={session.cancelWaiting} />
    );
  }

  if (session.phase !== "in-call") {
    return (
      <Lobby
        code={code}
        username={username}
        onUsernameChange={setUsername}
        nameLocked={isAuthenticated}
        isHost={Boolean(info?.isHost)}
        needsApproval={!isAuthenticated}
        joining={session.phase === "joining"}
        error={session.joinError}
        stream={media.stream}
        ready={media.ready}
        camOn={media.camOn}
        micOn={media.micOn}
        onToggleCamera={media.toggleCamera}
        onToggleMic={media.toggleMic}
        onJoin={() => session.join(name)}
      />
    );
  }

  const remotes = Object.entries(remoteStreams); // [[socketId, stream], ...]
  const labelFor = (id) => {
    const p = session.people[id];
    return p ? `${p.name}${p.isHost ? " · Host" : ""}` : "Participant";
  };

  return (
    <div className="flex h-dvh flex-col gap-3 bg-slate-950 p-3">
      {session.isHost && (
        <JoinRequests
          requests={session.requests}
          notice={session.notice}
          onAdmit={session.admit}
          onDecline={session.decline}
          onDismissNotice={session.dismissNotice}
        />
      )}

      <div className="flex min-h-0 flex-1 flex-col gap-3 sm:flex-row">
        <div className="grid min-h-0 flex-1 auto-rows-fr content-center gap-3 overflow-y-auto [grid-template-columns:repeat(auto-fit,minmax(260px,1fr))]">
          <VideoTile
            stream={screen.previewStream}
            label={
              screen.isSharing
                ? "You (screen)"
                : session.isHost
                  ? "You · Host"
                  : "You"
            }
            muted
            mirrored={!screen.isSharing}
          />
          {remotes.map(([id, stream]) => (
            <VideoTile key={id} stream={stream} label={labelFor(id)} />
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
        leaveLabel={session.isHost ? "End meeting" : "Leave"}
        onLeave={session.isHost ? () => setConfirmEnd(true) : leave}
      />

      {confirmEnd && (
        <EndMeetingDialog
          onCancel={() => setConfirmEnd(false)}
          onConfirm={leave}
        />
      )}
    </div>
  );
}
