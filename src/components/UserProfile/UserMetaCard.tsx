import { useAuth } from "../../context/AuthContext";
import UserAvatar from "./UserAvatar";

export default function UserMetaCard({ role }: { role: string }) {
  const { user } = useAuth();

  return (
    <section className="flex flex-col items-center gap-4 rounded-2xl border border-gray-200 p-4 text-center dark:border-gray-800 sm:flex-row sm:text-left lg:p-5">
      <UserAvatar className="size-16 text-xl" />
      <div className="min-w-0">
        <h4 className="break-words text-lg font-semibold text-gray-800 dark:text-white/90">
          {user?.name.trim() || "N/A"}
        </h4>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {role}
        </p>
      </div>
    </section>
  );
}
