import { useCallback, useEffect, useRef, useState } from "react";
import { ICE_SERVERS } from "../config/rtc";

// ─────────────────────────────────────────────────────────────────────────────
// STEP 3 (the big one): one RTCPeerConnection per other person = a "mesh".
//
//        A ──── B          Everyone connects directly to everyone.
//         \    /           3 people = 3 connections, 4 people = 6, ...
//          \  /            That is why the server limit is small (~6).
//           C
//
// HOW TWO BROWSERS CONNECT (the "handshake"), using Socket.IO as the mailbox:
//
//   newcomer N                server                 existing user E
//   ─────────                 ──────                 ───────────────
//   join-call ───────────────►
//                             user-joined(N, [E, N]) ─► both get this
//   create connection to E                            create connection to N
//   OFFER  (my media: "I can send/receive this") ────────────────► signal
//                                                     ANSWER ◄───── signal
//   ICE candidates (my possible network addresses) ◄──────────────► signal
//   ... they find a working path, then video flows directly (no server).
//
// Only the NEWCOMER makes offers. That avoids both sides offering at once.
// Every "signal" message is JSON with either { sdp } (offer/answer) or { ice }.
// ─────────────────────────────────────────────────────────────────────────────
export function usePeerMesh({ socket, localStream }) {
  const peersRef = useRef(new Map()); // socketId -> RTCPeerConnection
  const pendingIceRef = useRef(new Map()); // socketId -> candidates that arrived too early
  const outgoingVideoRef = useRef(null); // video track we send (camera, or screen while sharing)
  const localStreamRef = useRef(localStream);
  const [remoteStreams, setRemoteStreams] = useState({}); // socketId -> MediaStream to display

  useEffect(() => {
    localStreamRef.current = localStream;
  }, [localStream]);

  // ── Make one connection to one other person ────────────────────────────────
  const createPeer = useCallback(
    (remoteId) => {
      const pc = new RTCPeerConnection(ICE_SERVERS);

      // The browser discovers possible network addresses ("ICE candidates") and
      // reports them one by one. We forward each one to the other person.
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit("signal", remoteId, JSON.stringify({ ice: event.candidate }));
        }
      };

      // Fires when THEIR audio/video arrives. We store the stream; React then
      // shows it in a <video> (see VideoTile).
      pc.ontrack = (event) => {
        setRemoteStreams((prev) => ({ ...prev, [remoteId]: event.streams[0] }));
      };

      // Attach MY tracks so they can see/hear me.
      const local = localStreamRef.current;
      local.getTracks().forEach((track) => {
        const toSend = track.kind === "video" && outgoingVideoRef.current ? outgoingVideoRef.current : track;
        pc.addTrack(toSend, local);
      });

      peersRef.current.set(remoteId, pc);
      return pc;
    },
    [socket],
  );

  // ── Handshake pieces ───────────────────────────────────────────────────────
  const sendOffer = useCallback(
    async (remoteId, pc) => {
      const offer = await pc.createOffer(); // "here is what I can send/receive"
      await pc.setLocalDescription(offer); // remember it as MY side
      socket.emit("signal", remoteId, JSON.stringify({ sdp: pc.localDescription }));
    },
    [socket],
  );

  const flushPendingIce = useCallback(async (remoteId, pc) => {
    const queued = pendingIceRef.current.get(remoteId) ?? [];
    pendingIceRef.current.delete(remoteId);
    for (const candidate of queued) await pc.addIceCandidate(candidate);
  }, []);

  // ── Listen to the server ───────────────────────────────────────────────────
  useEffect(() => {
    // Someone joined (maybe us). `allIds` = everyone now in the room.
    const onUserJoined = (joinedId, allIds) => {
      // Create a connection for everyone we do not have one with yet.
      // (The lecture re-created ALL of them every time, breaking running calls.)
      allIds.forEach((id) => {
        if (id !== socket.id && !peersRef.current.has(id)) createPeer(id);
      });

      // If WE are the newcomer, start the handshake with everyone else.
      if (joinedId === socket.id) {
        allIds.forEach((id) => {
          if (id !== socket.id) sendOffer(id, peersRef.current.get(id)).catch(console.error);
        });
      }
    };

    // A handshake message from another person.
    const onSignal = async (fromId, raw) => {
      if (fromId === socket.id) return;
      const signal = JSON.parse(raw);
      const pc = peersRef.current.get(fromId) ?? createPeer(fromId);

      try {
        if (signal.sdp) {
          await pc.setRemoteDescription(signal.sdp); // "this is THEIR side"
          await flushPendingIce(fromId, pc);

          if (signal.sdp.type === "offer") {
            const answer = await pc.createAnswer(); // our reply to their offer
            await pc.setLocalDescription(answer);
            socket.emit("signal", fromId, JSON.stringify({ sdp: pc.localDescription }));
          }
        } else if (signal.ice) {
          // A candidate can only be added after the remote description is set.
          // If it arrived early, keep it in a queue until then.
          if (pc.remoteDescription) {
            await pc.addIceCandidate(signal.ice);
          } else {
            const queue = pendingIceRef.current.get(fromId) ?? [];
            pendingIceRef.current.set(fromId, [...queue, signal.ice]);
          }
        }
      } catch (err) {
        console.error("signal error", err);
      }
    };

    // Someone left: close their connection and remove their video.
    const onUserLeft = (id) => {
      peersRef.current.get(id)?.close();
      peersRef.current.delete(id);
      pendingIceRef.current.delete(id);
      setRemoteStreams((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    };

    socket.on("user-joined", onUserJoined);
    socket.on("signal", onSignal);
    socket.on("user-left", onUserLeft);

    const peers = peersRef.current;
    return () => {
      socket.off("user-joined", onUserJoined);
      socket.off("signal", onSignal);
      socket.off("user-left", onUserLeft);
      peers.forEach((pc) => pc.close()); // leaving the page ends every connection
      peers.clear();
    };
  }, [socket, createPeer, sendOffer, flushPendingIce]);

  // ── Used by screen sharing ─────────────────────────────────────────────────
  // Swap the video we SEND (camera <-> screen) on every existing connection,
  // without a new handshake. New joiners get it too via outgoingVideoRef.
  const replaceVideoTrack = useCallback(async (track) => {
    outgoingVideoRef.current = track;
    const swaps = [...peersRef.current.values()].map((pc) => {
      const sender = pc.getSenders().find((s) => s.track?.kind === "video");
      return sender?.replaceTrack(track);
    });
    await Promise.all(swaps);
  }, []);

  return { remoteStreams, replaceVideoTrack };
}