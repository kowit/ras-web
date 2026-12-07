import { AccountProfile } from "./account-profile";
import { ProfileDetailsForm } from "./profile-details-form";
import { SecurityForm } from "./security-form";

/** The account page's two columns: who is signed in, then the settings forms. */
export function AccountSettings() {
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:items-start md:gap-7">
      <AccountProfile />
      <div className="grid gap-4">
        <ProfileDetailsForm />
        <SecurityForm />
      </div>
    </div>
  );
}
