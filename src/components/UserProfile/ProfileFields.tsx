interface ProfileFieldsProps {
  title: string;
  fields: Record<string, string | number | null | undefined>;
}

export default function ProfileFields({ title, fields }: ProfileFieldsProps) {
  return (
    <section className="rounded-2xl border border-gray-200 p-4 dark:border-gray-800 lg:p-5">
      <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
        {title}
      </h4>
      <dl className="grid grid-cols-1 gap-x-7 gap-y-4 sm:grid-cols-2 lg:gap-y-5">
        {Object.entries(fields).map(([label, value]) => (
          <div key={label}>
            <dt className="mb-1 text-xs text-gray-500 dark:text-gray-400">{label}</dt>
            <dd className="break-words text-sm font-medium text-gray-800 dark:text-white/90">
              {value?.toString().trim() || "N/A"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
