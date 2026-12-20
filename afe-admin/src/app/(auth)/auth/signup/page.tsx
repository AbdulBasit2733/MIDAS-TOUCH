import { redirect } from "next/navigation";
import { SignupForm } from "@/components/features/auth/signup-form";

export default function SignUpPage() {
  if (process.env.ALLOW_ADMIN_REGISTER !== "true") {
    redirect("/auth/signin");
  }
  return <SignupForm />;
}
