import type { Block } from '@/data/ciktaDoc';
import { AlertTriangle, Info, ShieldCheck } from 'lucide-react';

const ambox = {
  note: { bar: '#36c', icon: <ShieldCheck className="h-4 w-4 text-[#36c]" aria-hidden /> },
  warning: { bar: '#f28500', icon: <AlertTriangle className="h-4 w-4 text-[#f28500]" aria-hidden /> },
  info: { bar: '#a2a9b1', icon: <Info className="h-4 w-4 text-[#72777d]" aria-hidden /> },
};

export default function BlockRenderer({ block }: { block: Block }) {
  switch (block.kind) {
    case 'h3':
      return <h3 className="mt-5 mb-2 text-sm font-bold text-[#202122]">{block.text}</h3>;
    case 'p':
      return <p className="mb-3 text-[0.875rem] leading-[1.65] text-[#202122]">{block.text}</p>;
    case 'list':
      return block.ordered ? (
        <ol className="mb-3 list-decimal space-y-1 pl-7 text-[0.875rem] leading-[1.65] text-[#202122]">
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>
      ) : (
        <ul className="mb-3 list-disc space-y-1 pl-7 text-[0.875rem] leading-[1.65] text-[#202122]">
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    case 'table':
      return (
        <div className="mb-4 overflow-x-auto">
          <table className="wikitable w-full border-collapse text-[0.8125rem]">
            <thead>
              <tr>
                {block.headers.map((h, i) => (
                  <th key={i} className="border border-[#a2a9b1] bg-[#eaecf0] px-3 py-1.5 text-left">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td
                      key={j}
                      className={
                        'border border-[#a2a9b1] px-3 py-1.5 align-top text-[#202122] ' +
                        (j === 0 ? 'font-bold' : '')
                      }
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'code':
      return (
        <div className="mb-4">
          <pre className="overflow-x-auto border border-[#a2a9b1] bg-[#f8f9fa] px-3 py-2 text-[0.8125rem] leading-[1.5]">
            <code>{block.text}</code>
          </pre>
          {block.caption && (
            <p className="mt-1 text-[0.75rem] italic text-[#54595d]">{block.caption}</p>
          )}
        </div>
      );
    case 'callout': {
      const s = ambox[block.variant];
      return (
        <table className="mb-4 w-full border border-[#a2a9b1] bg-[#fbfbfb] text-[0.8125rem]">
          <tbody>
            <tr>
              <td className="w-2 p-0">
                <div className="h-full min-h-[3rem] w-[10px]" style={{ backgroundColor: s.bar }} />
              </td>
              <td className="py-2 pl-2 pr-3 align-middle">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 shrink-0">{s.icon}</span>
                  <p className="leading-[1.5] text-[#202122]">
                    <span className="font-bold">{block.title}: </span>
                    {block.text}
                  </p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      );
    }
  }
}
