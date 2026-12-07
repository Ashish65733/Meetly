import { useNavigate } from "react-router-dom";
import CreateMeetingCard from "../components/deshboard/CreateMeetingCard.jsx";
import GreetingHeader from "../components/deshboard/GreetingHeader.jsx";
import JoinMeetingCard from "../components/deshboard/JoinMeetingCard.jsx";
import RecentMeetings from "../components/deshboard/RecentMeetings.jsx";
import { useAuth } from "../hooks/useAuth";
import { useRecentMeetings } from "../hooks/useRecentMeetings";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { items, add, remove, clear } = useRecentMeetings(
    user?.username ?? "guest",
  );

  // Remember the room, then open it (the lobby/call page lives at /room/:code).
  const openRoom = (code, role) => {
    add({ code, role });
    navigate(`/room/${code}`);
  };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <GreetingHeader name={user?.name} />

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <JoinMeetingCard onJoin={(code) => openRoom(code, "joined")} />
        <CreateMeetingCard onStart={(code) => openRoom(code, "hosted")} />
      </section>

      <RecentMeetings
        items={items}
        onOpen={(code) =>
          openRoom(code, items.find((i) => i.code === code)?.role ?? "joined")
        }
        onRemove={remove}
        onClear={clear}
      />
    </div>
  );
}
