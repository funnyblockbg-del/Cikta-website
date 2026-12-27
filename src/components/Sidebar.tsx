import { sections } from '@/data/ciktaDoc';
import { Search, X } from 'lucide-react';

type Props = {
  query: string;
  onQueryChange: (q: string) => void;
  activeSection: string;
  onNavigate: (id: string) => void;
};

export default function Sidebar({
  query,
  onQueryChange,
  activeSection,
  onNavigate,
}: Props) {
  const q = query.trim().toLowerCase();
  const filtered = q
    ? sections.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.num === q ||
          JSON.stringify(s.blocks).toLowerCase().includes(q)
      )
    : sections;

  return (
    <div className="w-[11rem] shrink-0 pt-8">
      <div className="wiki-serif mb-1 border-b border-[#a2a9b1] pb-0.5 text-[0.75rem] font-normal text-[#54595d]">
        Contents
      </div>
      <div className="relative mb-4">
        <Search
          className="pointer-events-none absolute left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[#72777d]"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search"
          className="w-full border border-[#a2a9b1] bg-white py-1 pl-6 pr-6 text-[0.75rem] text-[#202122] placeholder-[#72777d] outline-none focus:border-[#3366cc]"
        />
        {query && (
          <button
            onClick={() => onQueryChange('')}
            className="absolute right-1 top-1/2 -translate-y-1/2 text-[#72777d]"
            aria-label="Clear search"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>
      <ul className="space-y-0 text-[0.8125rem]">
        {filtered.map((s) => (
          <li key={s.id} className="border-l-4 border-transparent py-0.5 pl-2">
            <a
              href={`#${s.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(s.id);
              }}
              aria-current={activeSection === s.id ? 'true' : undefined}
              className={`block leading-snug ${
                activeSection === s.id
                  ? 'font-bold text-[#202122] no-underline'
                  : 'text-[#3366cc] hover:underline'
              }`}
            >
              <span className="text-[#54595d]">{s.num}</span>{' '}
              {s.title}
            </a>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="py-2 text-[0.75rem] italic text-[#54595d]">No results</li>
        )}
      </ul>
    </div>
  );
}
