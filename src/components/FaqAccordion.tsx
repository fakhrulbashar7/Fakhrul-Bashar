import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '../shared/studioTypes';

export function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  if (faqs.length === 0) {
    return null;
  }

  return (
    <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
      {faqs.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="py-1">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="w-full py-5 flex items-center justify-between gap-6 text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] rounded-md"
            >
              <span className="font-display text-base sm:text-lg font-semibold text-[#111827] group-hover:text-[#2563EB] transition-colors">
                {item.question}
              </span>
              <ChevronDown
                className={`w-5 h-5 text-[#64748B] shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-[#2563EB]' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="pb-5 pr-8 text-sm sm:text-base text-[#64748B] leading-relaxed">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
