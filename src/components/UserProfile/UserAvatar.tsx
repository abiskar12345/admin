import { useAuth } from "../../context/AuthContext";

export default function UserAvatar({ className }: { className: string }) {
  const { user } = useAuth();
  const names = user?.name.trim().split(/\s+/) ?? [];
  const initials = names.length > 1
    ? names[0][0] + names[names.length - 1][0]
    : names[0]?.[0];

  return (
    <span
      aria-hidden="true"
      className={`${className} inline-flex shrink-0 items-center justify-center rounded-full bg-brand-50 font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300`}
    >
      {initials?.toUpperCase() || "N/A"}
    </span>
  );
}
