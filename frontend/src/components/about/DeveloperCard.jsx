import { useState } from "react";
import { AUTHOR } from "../../config/author";
import Icon from "../common/Icon";

const linkBtn =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-outline-variant px-4 text-label-lg text-on-surface transition-colors hover:bg-surface-container";

// A round picture with a soft ring (the same shape for the photo and the initial fallback).
const avatar =
  "h-28 w-28 shrink-0 rounded-full shadow-md ring-4 ring-surface-container-low sm:h-32 sm:w-32";

export default function DeveloperCard() {
  const [photoFailed, setPhotoFailed] = useState(false);
  const showPhoto = AUTHOR.photo && !photoFailed;

  return (
    <section
      aria-labelledby="dev-title"
      className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
      <h2 id="dev-title" className="text-label-sm uppercase text-primary">
        The developer
      </h2>

      <div className="mt-5 flex flex-col items-center gap-6 text-center sm:flex-row sm:items-start sm:text-left">
        {showPhoto ? (
          <img
            src={AUTHOR.photo}
            alt={`Photo of ${AUTHOR.name}`}
            width={128}
            height={128}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setPhotoFailed(true)}
            className={`${avatar} bg-surface-container object-cover`}
          />
        ) : (
          <span
            aria-hidden="true"
            className={`${avatar} flex items-center justify-center bg-primary-container text-display-mobile text-on-primary`}>
            {AUTHOR.name.charAt(0).toUpperCase()}
          </span>
        )}

        <div className="min-w-0 space-y-3">
          <div>
            <h3 className="text-headline-md text-on-surface">{AUTHOR.name}</h3>
            <p className="text-body-lg text-on-surface-variant">
              {AUTHOR.role}
            </p>
          </div>

          <p className="flex items-start justify-center gap-2 text-body-md text-on-surface-variant sm:justify-start">
            <Icon
              name="school"
              size={18}
              className="mt-0.5 shrink-0 text-secondary"
            />
            <span>
              {AUTHOR.college}
              <span className="block text-body-sm">{AUTHOR.degree}</span>
            </span>
          </p>

          <p className="max-w-xl text-body-md text-on-surface">{AUTHOR.bio}</p>

          <div className="flex flex-wrap justify-center gap-2 pt-1 sm:justify-start">
            {AUTHOR.github && (
              <a
                href={AUTHOR.github}
                target="_blank"
                rel="noreferrer"
                className={linkBtn}>
                <Icon name="code" size={18} />
                GitHub
              </a>
            )}
            {AUTHOR.linkedin && (
              <a
                href={AUTHOR.linkedin}
                target="_blank"
                rel="noreferrer"
                className={linkBtn}>
                <Icon name="work" size={18} />
                LinkedIn
              </a>
            )}
            {AUTHOR.repo && (
              <a
                href={AUTHOR.repo}
                target="_blank"
                rel="noreferrer"
                className={linkBtn}>
                <Icon name="folder_open" size={18} />
                Project repo
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
