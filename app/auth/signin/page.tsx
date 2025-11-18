import { signIn } from "@/auth"

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-black">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white dark:bg-zinc-800 rounded-lg shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
              Generative UI Studio
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400">
              Sign in with Vercel to get started
            </p>
          </div>

          {/* Sign In Button */}
          <form
            action={async () => {
              "use server"
              await signIn("vercel", { redirectTo: "/" })
            }}
          >
            <button
              type="submit"
              className="w-full bg-black hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-black font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-3"
            >
              <svg className="w-5 h-5" viewBox="0 0 76 76" fill="none">
                <path d="M38 0L76 76H0L38 0Z" fill="currentColor"/>
              </svg>
              Sign in with Vercel
            </button>
          </form>

          {/* Info */}
          <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              <strong>Why Vercel?</strong>
              <br />
              Your V0 API key is automatically retrieved when you sign in with your Vercel account.
              No need to manually copy and paste API keys!
            </p>
          </div>

          {/* Features */}
          <div className="mt-6 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              What you'll be able to do:
            </h3>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li className="flex items-start gap-2">
                <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Generate UI components with AI</span>
              </li>
              <li className="flex items-start gap-2">
                <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Fine-tune components with natural language</span>
              </li>
              <li className="flex items-start gap-2">
                <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Save and reuse templates</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Manual Setup Link */}
        <div className="mt-6 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Prefer manual setup?{" "}
            <a
              href="/docs/manual-setup"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Use API key instead
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
