import PageBreadcrumb from "../components/common/PageBreadCrumb";
import UserMetaCard from "../components/UserProfile/UserMetaCard";
import UserInfoCard from "../components/UserProfile/UserInfoCard";
import UserAddressCard from "../components/UserProfile/UserAddressCard";
import PageMeta from "../components/common/PageMeta";
import { useAuth } from "../context/AuthContext";

const roles = { admin: "Admin", super_admin: "Super Admin" };

export default function UserProfiles() {
  const { user } = useAuth();
  const role = user ? roles[user.role] : "N/A";

  return (
    <>
      <PageMeta
        title="User Profile | Admin"
        description="View your admin account and contact information."
      />
      <PageBreadcrumb pageTitle="Profile" />
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
        <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-5">
          Profile
        </h3>
        <div className="space-y-5">
          <UserMetaCard role={role} />
          <UserInfoCard role={role} />
          <UserAddressCard />
        </div>
      </div>
    </>
  );
}
