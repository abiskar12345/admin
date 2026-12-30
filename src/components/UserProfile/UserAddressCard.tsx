import ProfileFields from "./ProfileFields";

export default function UserAddressCard() {
  return (
    <ProfileFields
      title="Address"
      fields={{
        Country: null,
        "City/State": null,
        "Postal Code": null,
        "Tax ID": null,
      }}
    />
  );
}
