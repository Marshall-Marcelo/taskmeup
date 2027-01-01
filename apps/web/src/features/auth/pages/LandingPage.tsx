import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  Check,
  CheckCheck,
  FolderOpen,
  ListChecks,
  MessagesSquare,
  Users,
} from 'lucide-react';
import { useState } from 'react';

import { buttonVariants } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/useAuth';

const features = [
  {
    icon: Users,
    title: 'Shared workspaces',
    description:
      'Invite teammates, manage roles, and post notices everyone can find.',
  },
  {
    icon: ListChecks,
    title: 'Task tracking',
    description:
      'Set priorities and due dates, assign teammates, and track work through review.',
  },
  {
    icon: MessagesSquare,
    title: 'Real-time messaging',
    description:
      'Chat one-on-one or with the whole group and get notified when work is assigned.',
  },
];

const sampleTasks = [
  {
    name: 'Write the launch brief',
    owner: 'AM',
    color: 'bg-orange-100 text-orange-900',
  },
  {
    name: 'Review the designs',
    owner: 'JL',
    color: 'bg-indigo-100 text-indigo-900',
  },
  {
    name: 'Test the signup flow',
    owner: 'SK',
    color: 'bg-teal-100 text-teal-900',
  },
  {
    name: 'Publish the website',
    owner: 'AM',
    color: 'bg-orange-100 text-orange-900',
  },
];

function ProjectPreview() {
  const [completed, setCompleted] = useState([true, true, false, false]);
  const count = completed.filter(Boolean).length;

  return (
    <section
      aria-label="Interactive sample project"
      className="relative grid place-items-center rounded-[2rem] bg-indigo-50 bg-[radial-gradient(#cdd2fa_1px,transparent_1px)] bg-size-[18px_18px] px-5 py-10 sm:p-14"
    >
      <div className="w-full max-w-sm rounded-2xl bg-card p-5 text-card-foreground shadow-[0_18px_50px_-18px_#44369350] ring-1 ring-indigo-950/5 sm:-rotate-2 sm:p-7">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
            <FolderOpen aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Sample project</p>
            <h2 className="text-xl font-bold tracking-tight">Website launch</h2>
          </div>
        </div>
        <div aria-live="polite" className="mt-6 flex items-center gap-3">
          <div className="h-2 grow overflow-hidden rounded-full bg-indigo-50">
            <div
              className="h-full rounded-full bg-primary motion-safe:transition-all"
              style={{ width: `${(count / sampleTasks.length) * 100}%` }}
            />
          </div>
          <span className="text-xs font-semibold tabular-nums">
            {count} of {sampleTasks.length} done
          </span>
        </div>
        <ul className="mt-3 divide-y">
          {sampleTasks.map(({ name, owner, color }, index) => (
            <li key={name}>
              <label className="flex cursor-pointer items-center gap-3 py-3 text-sm font-medium">
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={completed[index]}
                  onChange={() =>
                    setCompleted((previous) =>
                      previous.map((done, i) => (i === index ? !done : done)),
                    )
                  }
                />
                <span className="grid size-5 shrink-0 place-items-center rounded-full border border-slate-300 peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2">
                  {completed[index] && (
                    <Check
                      aria-hidden="true"
                      className="size-3.5 text-white"
                      strokeWidth={3}
                    />
                  )}
                </span>
                <span className="peer-checked:text-slate-500 peer-checked:line-through">
                  {name}
                </span>
                <span
                  className={`ml-auto grid size-7 shrink-0 place-items-center rounded-full text-[11px] font-bold ${color}`}
                >
                  {owner}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 65 62"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        className="absolute top-2 right-2 size-11 text-primary sm:top-4 sm:right-5 sm:size-16"
      >
        <path d="M9 31 14 6M24 37 48 14M34 51 59 46" />
      </svg>
    </section>
  );
}

const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-10">
      <header className="flex items-center justify-between py-6 sm:py-8">
        <div className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
          <span className="rounded-xl bg-primary p-1.5 text-primary-foreground">
            <CheckCheck aria-hidden="true" strokeWidth={2.5} />
          </span>
          TaskMeUp
        </div>
        {!isAuthenticated && (
          <Link
            to="/login"
            className={buttonVariants({
              variant: 'outline',
              className: 'px-6',
            })}
          >
            Log in
          </Link>
        )}
      </header>
      <main>
        <div className="grid items-center gap-12 py-10 sm:py-16 lg:grid-cols-2 lg:py-20">
          <div>
            <h1 className="text-[clamp(2.75rem,6vw,4.75rem)] leading-[1.03] font-extrabold tracking-[-0.055em]">
              Team projects,
              <br />
              <span className="text-primary">under control.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-slate-600">
              See who’s doing what, when it’s due, and what’s changed. TaskMeUp
              keeps tasks, team chats, and updates in one workspace.
            </p>
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className={buttonVariants({
                size: 'lg',
                className: 'mt-8 h-12 gap-3 px-6 text-base font-semibold',
              })}
            >
              {isAuthenticated ? 'Open dashboard' : 'Create an account'}
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <ProjectPreview />
        </div>
        <section
          aria-label="Features"
          className="grid gap-8 border-t py-10 sm:grid-cols-3 sm:gap-10 sm:py-14"
        >
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title}>
              <Icon className="mb-4 size-6 text-primary" aria-hidden="true" />
              <h2 className="text-lg font-bold tracking-tight">{title}</h2>
              <p className="mt-2 leading-relaxed text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
};

export default LandingPage;
