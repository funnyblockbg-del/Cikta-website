import { useEffect, useMemo, useState } from 'react';
import { sections, docMeta } from '@/data/ciktaDoc';
import BlockRenderer from '@/components/BlockRenderer';
import Infobox from '@/components/Infobox';
import Sidebar from '@/components/Sidebar';
import { Search, Lock } from 'lucide-react';

function App() {
  const [query, setQuery] = useState('');
  const [activeSection, setActiveSection] = useState(sections[0].id);
  const [mobileSearch, setMobileSearch] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: '-60px 0px -60% 0px', threshold: 0 }
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const navigate = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ block: 'start' });
  };

  const article = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sections;
    return sections
      .map((s) => {
        const titleMatch = s.title.toLowerCase().includes(q);
        const matchingBlocks = s.blocks.filter((b) =>
          JSON.stringify(b).toLowerCase().includes(q)
        );
        if (!titleMatch && matchingBlocks.length === 0) return null;
        return { ...s, blocks: titleMatch ? s.blocks : matchingBlocks };
      })
      .filter((s): s is (typeof sections)[number] => s !== null);
  }, [query]);

  return (
    <div className="min-h-screen bg-white text-[#202122]">
      {/* Site header */}
      <header className="border-b border-[#a2a9b1] bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-1.5">
          <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }); }} className="flex items-center gap-2">
            <span className="wiki-serif text-[1.3rem] leading-none font-normal text-[#202122]">
              CIKTA Wiki
            </span>
          </a>
          <div className="relative ml-auto hidden w-72 sm:block">
            <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#72777d]" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search CIKTA Wiki"
              className="w-full border border-[#a2a9b1] bg-white py-1 pl-7 pr-2 text-[0.8125rem] text-[#202122] placeholder-[#72777d] outline-none focus:border-[#3366cc]"
            />
          </div>
          <button
            onClick={() => setMobileSearch((o) => !o)}
            className="ml-auto border border-[#a2a9b1] px-2 py-1 text-[0.75rem] text-[#54595d] sm:hidden"
            aria-label="Toggle search"
          >
            <Search className="h-3.5 w-3.5" />
          </button>
        </div>
        {mobileSearch && (
          <div className="border-t border-[#a2a9b1] px-4 py-2 sm:hidden">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search CIKTA Wiki"
              className="w-full border border-[#a2a9b1] bg-white px-2 py-1 text-[0.8125rem] outline-none focus:border-[#3366cc]"
            />
          </div>
        )}
      </header>

      <div className="mx-auto flex max-w-6xl px-4">
        {/* Left sidebar (desktop) */}
        <div className="hidden lg:block">
          <Sidebar
            query={query}
            onQueryChange={setQuery}
            activeSection={activeSection}
            onNavigate={navigate}
          />
        </div>

        {/* Article */}
        <main className="min-w-0 flex-1 border-l border-transparent px-4 py-6 lg:px-8">
          {/* Tab bar */}
          <div className="mb-4 flex gap-4 border-b border-[#a2a9b1] text-[0.8125rem]">
            <span className="-mb-px border-b-2 border-[#3366cc] pb-1 font-bold text-[#202122]">
              Article
            </span>
            <span className="pb-1 text-[#72777d]">Talk</span>
            <span className="ml-auto pb-1 text-[#72777d]">Read</span>
            <span className="pb-1 text-[#72777d]">Edit</span>
            <span className="pb-1 text-[#72777d]">View history</span>
          </div>

          <div className="flex items-baseline gap-2">
            <h1 className="wiki-serif border-b border-[#a2a9b1] pb-1 text-[1.9rem] font-normal leading-tight text-[#202122]">
              CIKTA
            </h1>
            <span className="pb-1 text-[0.8125rem] italic text-[#54595d]">
              {docMeta.subtitle}
            </span>
          </div>

          {/* Notice ambox */}
          <table className="mt-3 w-full border border-[#a2a9b1] border-l-[10px] border-l-[#f28500] bg-[#fbfbfb] text-[0.8125rem]">
            <tbody>
              <tr>
                <td className="px-3 py-2">
                  <div className="flex items-start gap-2">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#54595d]" aria-hidden />
                    <p className="leading-[1.5] text-[#202122]">
                      <span className="font-bold">
                        This document describes a proposed design.{' '}
                      </span>
                      It does not certify that an implementation exists, is production-ready,
                      or has passed an independent security audit. It contains no operational
                      code, key material, or implementation details beyond published public
                      standards.
                    </p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <Infobox />

          <div className="mt-1 max-w-[46rem]">
            <p className="mb-3 text-[0.875rem] leading-[1.65] text-[#202122]">
              <b>CIKTA</b> is a proposed cryptographic platform for protecting information with
              modern authenticated encryption, post-quantum cryptographic algorithms, carefully
              managed keys, and explicit security boundaries. This wiki collects the full{' '}
              <b>project documentation</b> for the design: its architecture, algorithm choices,
              the <b>CIKTA Script</b> language, library components, usage examples, migration
              guidance, and operational practices.
            </p>

            {/* TOC box */}
            <table className="mb-6 inline-block border border-[#a2a9b1] bg-[#f8f9fa] text-[0.8125rem]">
              <tbody>
                <tr>
                  <td className="px-4 py-3">
                    <p className="wiki-serif mb-2 text-center text-[0.9375rem] font-bold">
                      Contents
                    </p>
                    <ul className="space-y-0.5">
                      {sections.map((s) => (
                        <li key={s.id}>
                          <a
                            href={`#${s.id}`}
                            onClick={(e) => {
                              e.preventDefault();
                              navigate(s.id);
                            }}
                            className="text-[#3366cc]"
                          >
                            <span className="text-[#202122]">{s.num}</span> {s.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              </tbody>
            </table>

            {article.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-16 pt-6">
                <h2 className="wiki-serif mb-3 border-b border-[#a2a9b1] pb-0.5 text-[1.45rem] font-normal leading-tight text-[#202122]">
                  <span className="mr-2 text-[1.15rem] text-[#54595d]">{section.num}</span>
                  {section.title}
                  <span className="ml-3 align-middle text-[0.8125rem] font-normal text-[#3366cc]">
                    [edit]
                  </span>
                </h2>
                {section.blocks.map((block, i) => (
                  <BlockRenderer key={i} block={block} />
                ))}
              </section>
            ))}

            {article.length === 0 && (
              <div className="border border-[#a2a9b1] bg-[#f8f9fa] px-4 py-6 text-center">
                <p className="wiki-serif text-[1.05rem] text-[#202122]">
                  No results for “{query}”.
                </p>
                <button
                  onClick={() => setQuery('')}
                  className="mt-2 border border-[#a2a9b1] bg-white px-3 py-1 text-[0.8125rem] text-[#3366cc] hover:underline"
                >
                  Show full article
                </button>
              </div>
            )}

            {/* Categories footer */}
            <div className="mt-10 border border-[#a2a9b1] bg-[#f8f9fa] px-3 py-2 text-[0.8125rem]">
              <span className="mr-2 font-bold text-[#54595d]">Categories</span>:
              <span className="text-[#3366cc]"> Cryptography</span> |
              <span className="text-[#3366cc]"> Post-quantum cryptography</span> |
              <span className="text-[#3366cc]"> Technical documentation</span> |
              <span className="text-[#3366cc]"> Draft specifications</span>
            </div>

            <footer className="mt-4 border-t border-[#a2a9b1] pt-3 text-[0.75rem] leading-[1.6] text-[#54595d]">
              <p>
                CIKTA documentation, version {docMeta.version}. This page presents a high-level
                secure design specification for review purposes. Content is available under the{' '}
                <span className="text-[#3366cc]">Documentation License</span>; see the{' '}
                <span className="text-[#3366cc]">Terms of Use</span> for details.
              </p>
              <p className="mt-2">
                <span className="text-[#3366cc]">Privacy policy</span> ·{' '}
                <span className="text-[#3366cc]">About CIKTA Wiki</span> ·{' '}
                <span className="text-[#3366cc]">Disclaimers</span> ·{' '}
                <span className="text-[#3366cc]">Code of Conduct</span> ·{' '}
                <span className="text-[#3366cc]">Developers</span>
              </p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
