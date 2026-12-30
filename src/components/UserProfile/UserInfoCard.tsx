import { useAuth } from "../../context/AuthContext";
import ProfileFields from "./ProfileFields";

export default function UserInfoCard({ role }: { role: string }) {
  const { user } = useAuth();

  return (
    <ProfileFields
      title="Personal Information"
      fields={{
        "Full Name": user?.name,
        "Email Address": user?.email,
        "Admin ID": user?.id,
        Phone: null,
        Bio: role,
        "Social Links": null,
      }}
    />
  );
}
