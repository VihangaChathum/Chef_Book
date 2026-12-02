import type { Metadata } from "next";
import { ProfileWorkspace } from "@/components/profile/ProfileWorkspace";

export const metadata: Metadata = {
  title: "Your Profile",
};

export default function ProfilePage() {
  return <ProfileWorkspace />;
}
