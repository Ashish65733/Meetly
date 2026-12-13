import { useState } from "react";
import DeleteAccountDialog from "../components/profile/DeleteAccountDialog";
import PasswordForm from "../components/profile/PasswordForm";
import ProfileForm from "../components/profile/ProfileForm";

function Card({ title, text, children, danger = false }) {
  return (
    <section
      className={`rounded-2xl bg-surface-container-lowest p-5 shadow-sm sm:p-6 ${danger ? "ring-1 ring-error/30" : ""}`}>
      <h2
        className={`text-title-md ${danger ? "text-error" : "text-on-surface"}`}>
        {title}
      </h2>
      {text && (
        <p className="mt-1 text-body-md text-on-surface-variant">{text}</p>
      )}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default function Profile() {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <header>
        <h1 className="text-headline-md text-on-surface">Profile</h1>
        <p className="text-body-md text-on-surface-variant">
          Manage how you appear to others and keep your account secure.
        </p>
      </header>

      <Card title="Your details">
        <ProfileForm />
      </Card>

      <Card
        title="Password"
        text="Use at least 6 characters. You'll stay signed in on this device.">
        <PasswordForm />
      </Card>

      <Card
        danger
        title="Delete account"
        text="Removes your account and meeting history for good.">
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="h-10 rounded-lg border border-error/40 px-5 text-label-lg text-error transition-colors hover:bg-error-container/40">
          Delete my account
        </button>
      </Card>

      {confirmDelete && (
        <DeleteAccountDialog onCancel={() => setConfirmDelete(false)} />
      )}
    </div>
  );
}
