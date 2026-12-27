import { docMeta } from '@/data/ciktaDoc';

export default function Infobox() {
  const rows: { label: string; value: string }[] = [
    { label: 'Document status', value: docMeta.status },
    { label: 'Version', value: docMeta.version },
    { label: 'Intended audience', value: docMeta.audience },
    { label: 'Last updated', value: docMeta.updated },
  ];

  return (
    <table className="infobox mb-4 ml-4 w-[22rem] border border-[#a2a9b1] bg-[#f8f9fa] float-right text-[0.8125rem] max-md:float-none max-md:ml-0 max-md:w-full">
      <tbody>
        <tr>
          <th
            colSpan={2}
            className="wiki-serif border-b border-[#a2a9b1] bg-[#f8f9fa] px-2 py-2 text-center text-[1.05rem] font-normal"
          >
            CIKTA
          </th>
        </tr>
        <tr>
          <td
            colSpan={2}
            className="border-b border-[#a2a9b1] px-2 py-1.5 text-center text-[0.75rem] text-[#54595d]"
          >
            Secure Cryptographic Platform — Project Documentation
          </td>
        </tr>
        {rows.map((row) => (
          <tr key={row.label}>
            <th className="w-[38%] border-b border-[#a2a9b1] px-2 py-1.5 text-left align-top font-bold">
              {row.label}
            </th>
            <td className="border-b border-[#a2a9b1] px-2 py-1.5 align-top text-[#202122]">
              {row.value}
            </td>
          </tr>
        ))}
        <tr>
          <td colSpan={2} className="px-2 py-1.5 text-center text-[0.75rem] italic text-[#54595d]">
            Proposed design — not an audited or production-validated implementation
          </td>
        </tr>
      </tbody>
    </table>
  );
}
