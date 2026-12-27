interface AssetStatsCardsProps {
  totalCount: number;
  verifiedCount: number;
  availableCount: number;
  outOfStockCount: number;
}

export default function AssetStatsCards({
  totalCount,
  verifiedCount,
  availableCount,
  outOfStockCount,
}: AssetStatsCardsProps) {
  const stats = [
    {
      label: "Total Products",
      value: totalCount,
      bgColor: "bg-brand-50 dark:bg-brand-500/10",
      textColor: "text-brand-500 dark:text-brand-400",
      icon: (
        <svg className="h-6 w-6 stroke-current" viewBox="0 0 24 24" fill="none">
          <path d="M20 7H4M20 7V17C20 18.1046 19.1046 19 18 19H6C4.89543 19 4 18.1046 4 17V7M20 7C20 5.89543 19.1046 5 18 5H6C4.89543 5 4 5.89543 4 7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
    },
    {
      label: "Verified",
      value: verifiedCount,
      bgColor: "bg-success-50 dark:bg-success-500/10",
      textColor: "text-success-600 dark:text-success-400",
      icon: (
        <svg className="h-6 w-6 stroke-current" viewBox="0 0 24 24" fill="none">
          <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
    },
    {
      label: "Available Stock",
      value: availableCount,
      bgColor: "bg-blue-light-50 dark:bg-blue-light-500/10",
      textColor: "text-blue-light-500 dark:text-blue-light-400",
      icon: (
        <svg className="h-6 w-6 stroke-current" viewBox="0 0 24 24" fill="none">
          <path d="M5 13L9 17L19 7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
    },
    {
      label: "Out of Stock",
      value: outOfStockCount,
      bgColor: "bg-error-50 dark:bg-error-500/10",
      textColor: "text-error-600 dark:text-error-400",
      icon: (
        <svg className="h-6 w-6 stroke-current" viewBox="0 0 24 24" fill="none">
          <path d="M12 9V11M12 15H12.01M5.07183 19H18.9282C20.4678 19 21.4301 17.3333 20.6603 16L13.7321 4C12.9623 2.66667 11.0378 2.66667 10.268 4L3.33978 16C2.56998 17.3333 3.53223 19 5.07183 19Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-white/[0.05] dark:bg-white/[0.03]"
        >
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bgColor} ${stat.textColor}`}
          >
            {stat.icon}
          </span>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <span className="text-theme-xs font-medium text-gray-500 dark:text-gray-400">
                {stat.label}
              </span>
              <h4 className="mt-1 text-2xl font-bold text-gray-800 dark:text-white/90">
                {stat.value}
              </h4>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
