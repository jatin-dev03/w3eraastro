import { useState } from 'react';

interface NavLinkItem {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}

interface MobileNavProps {
  items: NavLinkItem[];
}

export default function MobileNav({ items }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-[#100E2E] hover:bg-slate-50"
      >
        {open ? (
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-0 top-[72px] bottom-0 z-50 overflow-y-auto bg-white border-t border-slate-200 p-5 shadow-xl">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {items.map((item) => {
              const hasChildren = Boolean(item.children?.length);
              const isExpanded = expanded === item.label;
              return (
                <div key={item.label} className="border-b border-slate-100 pb-2">
                  <div className="flex items-center justify-between">
                    <a
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="py-2 text-base font-semibold text-[#100E2E] hover:text-[#1090D0]"
                    >
                      {item.label}
                    </a>
                    {hasChildren && (
                      <button
                        type="button"
                        aria-label={`Toggle ${item.label} submenu`}
                        onClick={() => setExpanded(isExpanded ? null : item.label)}
                        className="p-2 text-slate-500"
                      >
                        <svg
                          className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </button>
                    )}
                  </div>
                  {hasChildren && isExpanded && (
                    <div className="mt-1 ml-3 flex flex-col gap-1.5 border-l-2 border-[#1090D0]/25 pl-3">
                      {item.children!.map((sub) => (
                        <a
                          key={sub.href}
                          href={sub.href}
                          onClick={() => setOpen(false)}
                          className="py-1 text-sm text-[#535353] hover:text-[#1090D0]"
                        >
                          {sub.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <a
              href="/get-a-free-quote/"
              onClick={() => setOpen(false)}
              className="mt-4 inline-flex items-center justify-center rounded-lg bg-[#EF1649] px-5 py-3 text-sm font-semibold text-white"
            >
              Get a Free Quote
            </a>
          </nav>
        </div>
      )}
    </div>
  );
}
