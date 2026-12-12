import { useCallback, useEffect, useRef, useState } from "react";
import { activityService } from "../api/activityService";
import { useAuth } from "./useAuth";

// ─────────────────────────────────────────────────────────────────────────────
// The MEETING LIFECYCLE from the user's point of view (a small state machine):
//
//   lobby ──join()──► joining ──► in-call            (host, or logged-in user)
//                         └─────► waiting ──► in-call (guest, host admits)
//                                    └──────► declined / ended
//   in-call ──► ended (host left) / disconnected (connection lost)
//
// Terminal results are handed to `onOutcome({kind, message})`; the page then
// replaces the whole meeting screen, which also releases the camera, closes
// every peer connection and drops the socket.
//
// The SERVER decides everything (is the meeting live? are you the host? do you
// have to wait?). This hook only reacts to what the server says.
// ─────────────────────────────────────────────────────────────────────────────
export function useMeetingSession({ socket, connect, code, onOutcome }) {
  const { isAuthenticated } = useAuth();

  const [phase, setPhase] = useState("lobby");
  const [role, setRole] = useState(null); // "host" | "participant"
  const [joinError, setJoinError] = useState("");
  const [requests, setRequests] = useState([]); // host only: guests waiting
  const [notice, setNotice] = useState("");
  const [people, setPeople] = useState({}); // socketId -> { id, name, isHost }

  // Refs: socket callbacks must always see the latest values.
  const phaseRef = useRef("lobby");
  const leavingRef = useRef(false); // true while WE are closing the connection
  const outcomeRef = useRef(onOutcome);
  const authRef = useRef(isAuthenticated);
  useEffect(() => {
    outcomeRef.current = onOutcome;
    authRef.current = isAuthenticated;
  });

  const go = useCallback((next) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  // History is only written once you are REALLY in (never for blocked or declined tries).
  const record = useCallback(
    (asRole) => {
      if (!authRef.current) return;
      activityService
        .add({
          meetingCode: code.toLowerCase(),
          role: asRole === "host" ? "hosted" : "joined",
        })
        .catch(() => {}); // best effort: must never break the call
    },
    [code],
  );

  // ── Server -> me ───────────────────────────────────────────────────────────
  useEffect(() => {
    const finish = (outcome) => {
      leavingRef.current = true;
      socket.disconnect();
      outcomeRef.current(outcome);
    };

    // The host let me in.
    const onAdmitted = ({ role: r }) => {
      setRole(r);
      go("in-call");
      record(r);
    };
    const onDeclined = ({ message }) => finish({ kind: "declined", message });
    const onEnded = ({ message }) => {
      if (!leavingRef.current) finish({ kind: "ended", message });
    };
    const onDisconnect = () => {
      const p = phaseRef.current;
      if (!leavingRef.current && (p === "in-call" || p === "waiting")) {
        finish({
          kind: "disconnected",
          message: "You lost your connection to the meeting.",
        });
      }
    };

    // Host only.
    const onRequest = (req) =>
      setRequests((prev) => [...prev.filter((r) => r.id !== req.id), req]);
    const onCancelled = (id) =>
      setRequests((prev) => prev.filter((r) => r.id !== id));

    // Who is in the call (names for the video tiles).
    const onUserJoined = (_joinedId, _ids, list) => {
      if (Array.isArray(list))
        setPeople(Object.fromEntries(list.map((p) => [p.id, p])));
    };
    const onUserLeft = (id) =>
      setPeople((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });

    socket.on("waiting:admitted", onAdmitted);
    socket.on("join-declined", onDeclined);
    socket.on("meeting-ended", onEnded);
    socket.on("disconnect", onDisconnect);
    socket.on("join-request", onRequest);
    socket.on("request-cancelled", onCancelled);
    socket.on("user-joined", onUserJoined);
    socket.on("user-left", onUserLeft);
    return () => {
      socket.off("waiting:admitted", onAdmitted);
      socket.off("join-declined", onDeclined);
      socket.off("meeting-ended", onEnded);
      socket.off("disconnect", onDisconnect);
      socket.off("join-request", onRequest);
      socket.off("request-cancelled", onCancelled);
      socket.off("user-joined", onUserJoined);
      socket.off("user-left", onUserLeft);
    };
  }, [socket, go, record]);

  // ── Me -> server ───────────────────────────────────────────────────────────
  const join = useCallback(
    (name) => {
      leavingRef.current = false;
      setJoinError("");
      go("joining");

      const fail = (message) => {
        socket.disconnect();
        setJoinError(message);
        go("lobby");
      };

      const onConnected = () => {
        socket.off("connect_error", onConnectError);
        socket.emit("join-call", { code, name }, (res) => {
          if (!res?.ok) {
            // The meeting can't be entered at all -> full-page message.
            if (res?.reason === "not_found" || res?.reason === "ended") {
              leavingRef.current = true;
              socket.disconnect();
              return outcomeRef.current({
                kind: "unavailable",
                message: res.message,
              });
            }
            return fail(res?.message || "Couldn't join this meeting.");
          }
          if (res.status === "waiting") return go("waiting");
          setRole(res.role);
          go("in-call");
          record(res.role);
        });
      };
      const onConnectError = () => {
        socket.off("connect", onConnected);
        fail("Can't reach the server. Check your connection and try again.");
      };

      socket.once("connect", onConnected);
      socket.once("connect_error", onConnectError);
      connect();
    },
    [socket, connect, code, go, record],
  );

  // Leave on purpose. Host leaving closes the meeting for everyone (server rule).
  const leave = useCallback(() => {
    leavingRef.current = true;
    socket.emit("leave-call");
    socket.disconnect();
    return role;
  }, [socket, role]);

  // A waiting guest changes their mind.
  const cancelWaiting = useCallback(() => {
    leavingRef.current = true;
    socket.emit("leave-call");
    socket.disconnect();
    go("lobby");
  }, [socket, go]);

  const answerRequest = useCallback(
    (event, id) => {
      const req = requests.find((r) => r.id === id);
      setRequests((prev) => prev.filter((r) => r.id !== id));
      socket.emit(event, id, (res) => {
        if (res?.ok) return;
        if (res?.reason === "gone")
          setNotice(`${req?.name ?? "A guest"} already left the waiting room.`);
        else if (res?.reason === "room_full")
          setNotice("The meeting is full, so nobody else can join right now.");
      });
    },
    [socket, requests],
  );

  return {
    phase,
    role,
    isHost: role === "host",
    joinError,
    people,
    requests,
    notice,
    dismissNotice: () => setNotice(""),
    join,
    leave,
    cancelWaiting,
    admit: (id) => answerRequest("admit-guest", id),
    decline: (id) => answerRequest("decline-guest", id),
  };
}
