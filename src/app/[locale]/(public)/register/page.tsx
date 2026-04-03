import { SignUp } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { getLocale } from "next-intl/server";
import { redirect } from "next/navigation";

export default async function RegisterPage() {
  const { userId } = await auth();
  if (userId) {
    const locale = await getLocale();
    redirect(`/${locale}/dev`);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-background">
      <SignUp />
    </main>
  );
}
