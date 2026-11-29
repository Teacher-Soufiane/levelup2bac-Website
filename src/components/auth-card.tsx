import Image from "next/image";

export function AuthCard({ title, lead, children }: { title: string; lead?: string; children: React.ReactNode }) {
  return (
    <div className="paper-grain flex min-h-[calc(100vh-8rem)] items-start justify-center px-4 py-10 sm:items-center sm:py-16">
      <div className="w-full max-w-md rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-card sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <Image src="/brand/logo.png" alt="" width={56} height={56} className="h-14 w-14" />
          <div>
            <h1 className="font-display text-2xl font-semibold text-navy-900">{title}</h1>
            {lead && <p className="text-sm text-muted">{lead}</p>}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
