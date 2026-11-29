import { Icon } from './icons.jsx';
import { useI18n } from '../i18n.jsx';

/**
 * Data table.
 *  - columns: [{ key, header, sortable, render(row), className }]
 *  - sort: { key, dir } and onSort(key) for sortable columns (announced with aria-sort)
 *  - selectable + selected (Set of ids) + onSelect(nextSet) for bulk actions
 *  - renderCard(row): on phones (below md) rows turn into stacked cards instead of a wide table
 */
export default function Table({ caption, columns, rows, rowKey, sort, onSort, selectable, selected, onSelect, renderCard }) {
  const { t } = useI18n();
  const allOn = rows.length > 0 && rows.every((r) => selected?.has(rowKey(r)));
  const toggleAll = () => {
    const next = new Set(selected);
    rows.forEach((r) => (allOn ? next.delete(rowKey(r)) : next.add(rowKey(r))));
    onSelect(next);
  };
  const toggleOne = (id) => { const next = new Set(selected); next.has(id) ? next.delete(id) : next.add(id); onSelect(next); };
  const box = 'h-5 w-5 rounded border-line accent-[#1f3b8a]';

  return (
    <>
      {renderCard && (
        <ul className="divide-y divide-line md:hidden">
          {rows.map((r) => (
            <li key={rowKey(r)} className="flex gap-3 p-4">
              {selectable && <input type="checkbox" className={`${box} mt-1`} checked={selected.has(rowKey(r))} onChange={() => toggleOne(rowKey(r))} aria-label={t('table.select_row', { id: rowKey(r) })} />}
              <div className="min-w-0 flex-1">{renderCard(r)}</div>
            </li>
          ))}
        </ul>
      )}
      <div className={`overflow-x-auto ${renderCard ? 'hidden md:block' : ''}`}>
        <table className="w-full min-w-[60rem] text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-tint text-xs font-semibold uppercase tracking-wide text-muted">
            <tr>
              {selectable && (
                <th scope="col" className="w-12 px-4 py-3">
                  <input type="checkbox" className={box} checked={allOn} onChange={toggleAll} aria-label={t('table.select_all')} />
                </th>
              )}
              {columns.map((c) => {
                const active = sort?.key === c.key;
                return (
                  <th key={c.key} scope="col" className={`whitespace-nowrap px-4 py-3 ${c.className || ''}`} aria-sort={c.sortable ? (active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none') : undefined}>
                    {c.sortable ? (
                      <button type="button" onClick={() => onSort(c.key)} className="-mx-1 inline-flex items-center gap-1 rounded px-1 py-1 uppercase tracking-wide hover:text-navy-700">
                        {c.header}
                        <Icon name={active && sort.dir === 'desc' ? 'sortDown' : 'sortUp'} size={14} className={active ? 'text-navy-700' : 'opacity-40'} />
                      </button>
                    ) : c.header}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={rowKey(r)} className={selected?.has(rowKey(r)) ? 'bg-info-bg/40' : 'hover:bg-tint/70'}>
                {selectable && (
                  <td className="px-4 py-3">
                    <input type="checkbox" className={box} checked={selected.has(rowKey(r))} onChange={() => toggleOne(rowKey(r))} aria-label={t('table.select_row', { id: rowKey(r) })} />
                  </td>
                )}
                {columns.map((c) => <td key={c.key} className={`px-4 py-3 align-top ${c.className || ''}`}>{c.render(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function Pagination({ page, pageSize, total, onPage }) {
  const { t, fmtNum } = useI18n();
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const nums = [];
  for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
  const btn = 'inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <nav aria-label={t('table.pagination')} className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-6">
      <p className="text-sm text-muted" aria-live="polite">{t('table.showing', { from: fmtNum(from), to: fmtNum(to), total: fmtNum(total) })}</p>
      <div className="flex items-center gap-1">
        <button type="button" className={`${btn} border-line bg-white hover:bg-tint`} onClick={() => onPage(page - 1)} disabled={page <= 1} aria-label={t('table.prev')}><Icon name="chevronLeft" size={16} /></button>
        {nums.map((n, i) => (
          <span key={n} className="flex items-center gap-1">
            {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-muted" aria-hidden="true">…</span>}
            <button type="button" onClick={() => onPage(n)} aria-current={n === page ? 'page' : undefined}
              className={`${btn} ${n === page ? 'border-navy-700 bg-navy-700 text-white' : 'border-line bg-white hover:bg-tint'}`}>{fmtNum(n)}</button>
          </span>
        ))}
        <button type="button" className={`${btn} border-line bg-white hover:bg-tint`} onClick={() => onPage(page + 1)} disabled={page >= pages} aria-label={t('table.next')}><Icon name="chevronRight" size={16} /></button>
      </div>
    </nav>
  );
}
