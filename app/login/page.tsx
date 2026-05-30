import Link from "next/link";
import { CheckCircle, AlertCircle } from 'lucide-react';

/**
 * Login Page - Redesigned to exactly match the minimalist InsideBox layout.
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const error = params.error;
  const registered = params.registered;

  return (
    <main className="bg-[#f8fafc] text-slate-900 min-h-screen flex items-center justify-center p-6 relative">
      
      {/* Top Left Logo */}
      <div className="absolute top-8 left-8 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-500/20">
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                  <polyline points="2 17 12 22 22 17" />
                  <polyline points="2 12 12 17 22 12" />
              </svg>
          </div>
          <span className="text-xl font-black tracking-tight text-slate-900">VoluNet</span>
      </div>

      {/* Main Login Card */}
      <div className="w-full max-w-[480px] bg-white p-10 rounded-[1.5rem] border border-slate-100 shadow-sm shadow-slate-100/40">
          
          <div className="mb-8">
              <p className="text-slate-400 text-sm font-medium mb-1.5">Please enter your details</p>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Welcome back</h1>
          </div>

          {/* Success message after registration */}
          {registered && (
              <div className="mb-6 bg-emerald-50 border border-emerald-100 text-emerald-800 p-4 rounded-xl text-xs font-bold flex items-center gap-3 animate-fade-in-up">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                  Account created successfully! Please sign in.
              </div>
          )}
          
          {/* Error message for wrong credentials */}
          {error && (
              <div className="mb-6 bg-rose-50 border border-rose-100 text-rose-800 p-4 rounded-xl text-xs font-bold flex items-center gap-3 animate-fade-in-up">
                  <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
                  Invalid email or password.
              </div>
          )}
 
          {/* Form */}
          <form action="/api/login" method="POST" className="space-y-5">
              <div>
                  <input 
                      type="email" 
                      name="email" 
                      required 
                      className="w-full px-4 py-3.5 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-slate-900 font-medium placeholder-slate-400 transition-all text-sm" 
                      placeholder="Email address"
                  />
              </div>

              <div>
                  <input 
                      type="password" 
                      name="password" 
                      required 
                      className="w-full px-4 py-3.5 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-slate-900 font-medium placeholder-slate-400 transition-all text-sm" 
                      placeholder="Password"
                  />
              </div>

              <div className="flex justify-between items-center text-xs pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none font-medium text-slate-600">
                      <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                      <span>Remember for 30 days</span>
                  </label>
                  <Link href="#" className="font-semibold text-blue-600 hover:underline">Forgot password</Link>
              </div>

              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-lg font-bold text-sm transition-colors cursor-pointer select-none">
                  Sign in
              </button>
          </form>


          <p className="mt-8 text-center text-slate-500 text-xs font-medium">
              Don't have an account? 
              <Link href="/register" className="font-bold text-blue-600 hover:underline ml-1">
                  Sign up
              </Link>
          </p>
      </div>
    </main>
  );
}
