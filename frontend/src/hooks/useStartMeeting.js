import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { roomService } from "../api/roomService";
import { getErrorMessage } from "../utils/validators";

// "Start a meeting" = ask the server to create it (you become the host), then
// open the room. Meetings can ONLY be created this way, never by typing a code.
// Returns { code } on success or { error, conflict } on failure.
export function useStartMeeting() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const start = useCallback(
    async (code) => {
      setBusy(true);
      setError("");
      try {
        const { data } = await roomService.create(code);
        navigate(`/room/${data.room.code}`);
        return { code: data.room.code };
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        return { error: message, conflict: err?.response?.status === 409 };
      } finally {
        setBusy(false);
      }
    },
    [navigate],
  );

  return { start, busy, error };
}
