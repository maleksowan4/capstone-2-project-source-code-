import Link from "next/link";
import { Repeat } from 'lucide-react';

/**
 * Register Page - Redesigned to exactly match the minimalist InsideBox layout.
 */
export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const role = typeof params.role === 'string' ? params.role : 'volunteer';
  const displayRole = role.charAt(0).toUpperCase() + role.slice(1);
  const otherRole = role === 'volunteer' ? 'organization' : 'volunteer';
  const otherDisplayRole = otherRole.charAt(0).toUpperCase() + otherRole.slice(1);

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

      {/* Main Register Card */}
      <div className="w-full max-w-[480px] bg-white p-10 rounded-[1.5rem] border border-slate-100 shadow-sm shadow-slate-100/40">
          
          <div className="mb-8 relative">
              <div className="flex justify-between items-start mb-2">
                  <p className="text-slate-400 text-sm font-medium">Please enter your details</p>
                  <span className="text-[10px] font-black text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      {displayRole}
                  </span>
              </div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Create account</h1>
          </div>
 
          {/* Form */}
          <form action="/api/register" method="POST" className="space-y-5">
              <input type="hidden" name="role" value={role} />

              <div>
                  <input 
                      type="text" 
                      name="name" 
                      required 
                      className="w-full px-4 py-3.5 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-slate-900 font-medium placeholder-slate-400 transition-all text-sm" 
                      placeholder="Full name"
                  />
              </div>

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

              <div className="flex items-center text-xs pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none font-medium text-slate-600">
                      <input type="checkbox" required className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                      <span>I agree to the Terms & Conditions</span>
                  </label>
              </div>

              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-lg font-bold text-sm transition-colors cursor-pointer select-none">
                  Sign up
              </button>
          </form>


          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-slate-500 text-xs font-medium">
                  Already have an account? 
                  <Link href="/login" className="font-bold text-blue-600 hover:underline ml-1">
                      Sign in
                  </Link>
              </p>
              
              <Link href={`/register?role=${otherRole}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg select-none cursor-pointer">
                  <Repeat className="w-3.5 h-3.5" /> Switch to {otherDisplayRole}
              </Link>
          </div>
      </div>
    </main>
  );
}
