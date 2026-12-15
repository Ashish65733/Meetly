import { useState } from "react";
import { roomService } from "../api/roomService";
import AuthAlert from "../components/auth/AuthAlert";
import ScheduleForm from "../components/schedule/ScheduleForm";
import UpcomingList from "../components/schedule/UpcomingList";
import { useUpcoming } from "../hooks/useUpcoming";

export default function Schedule() {
  const upcoming = useUpcoming();
  const [formKey, setFormKey] = useState(0); // bumping it gives a fresh, empty form
  const [justAdded, setJustAdded] = useState(false);

  const schedule = async ({ title, scheduledFor }) => {
    const { data } = await roomService.schedule({
      title,
      scheduledFor: scheduledFor.toISOString(),
    });
    upcoming.upsert(data.room);
    setJustAdded(true);
    setFormKey((k) => k + 1);
  };

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header>
        <h1 className="text-headline-md text-on-surface">Schedule</h1>
        <p className="text-body-md text-on-surface-variant">
          Plan a meeting ahead and share the link. Guests can join once you
          start it.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <section className="space-y-4 rounded-2xl bg-surface-container-lowest p-5 shadow-sm sm:p-6 lg:col-span-2">
          <h2 className="text-title-md text-on-surface">New meeting</h2>
          <ScheduleForm
            key={formKey}
            submitLabel="Schedule meeting"
            busyLabel="Scheduling…"
            onSubmit={schedule}
          />
          <AuthAlert type="success">
            {justAdded ? "Meeting scheduled. It's in your list." : ""}
          </AuthAlert>
        </section>

        <section className="space-y-3 lg:col-span-3">
          <h2 className="text-title-md text-on-surface">Upcoming</h2>
          <UpcomingList
            status={upcoming.status}
            items={upcoming.items}
            error={upcoming.error}
            onRetry={upcoming.retry}
            onCancelled={upcoming.remove}
            onUpdated={upcoming.upsert}
          />
        </section>
      </div>
    </div>
  );
}
