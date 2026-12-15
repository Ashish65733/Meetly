import { useNavigate } from "react-router-dom";
import CreateMeetingCard from "../components/deshboard/CreateMeetingCard.jsx";
import GreetingHeader from "../components/deshboard/GreetingHeader.jsx";
import JoinMeetingCard from "../components/deshboard/JoinMeetingCard.jsx";
import RecentMeetings from "../components/deshboard/RecentMeetings.jsx";
import UpcomingMeetings from "../components/deshboard/UpcomingMeetings.jsx";
import { useAuth } from "../hooks/useAuth";
import { useRecentActivity } from "../hooks/useRecentActivity.js";
import { useUpcoming } from "../hooks/useUpcoming";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const recent = useRecentActivity();
  const upcoming = useUpcoming();

  // The call page records the room in the user's history once the server lets
  // you in (and decides hosted vs joined), so here we only navigate.
  const openRoom = (code) => navigate(`/room/${code}`);

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <GreetingHeader name={user?.name} />

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <JoinMeetingCard onJoin={openRoom} />
        <CreateMeetingCard />
      </section>
      <UpcomingMeetings
        status={upcoming.status}
        items={upcoming.items}
        onRetry={upcoming.retry}
      />
      <RecentMeetings
        status={recent.status}
        items={recent.items}
        error={recent.error}
        onOpen={openRoom}
        onRetry={recent.retry}
      />
    </div>
  );
}
