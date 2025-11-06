import { SignInForm } from "@/components/sign-in-form"

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/10 px-4">
      <div className="w-full max-w-md">
        <SignInForm />
      </div>
    </main>
  )
}
