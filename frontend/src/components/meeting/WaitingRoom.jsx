import GateScreen, { ghostBtn } from "./GateScreen";

// Shown to a guest after they asked to join: nothing is shared with them until
// the host admits them.
export default function WaitingRoom({ code, name, onCancel }) {
  return (
    <GateScreen
      spinner
      tone="info"
      title="Waiting for the host to let you in"
      message={`Hi ${name}, the host has been notified. You'll join room ${code} as soon as they accept.`}>
      <button type="button" onClick={onCancel} className={ghostBtn}>
        Cancel request
      </button>
    </GateScreen>
  );
}
