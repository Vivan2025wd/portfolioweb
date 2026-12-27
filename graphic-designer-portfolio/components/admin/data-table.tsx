import { cn } from '@/lib/utils/cn'

export interface Column<T> {
  key: string
  header: string
  className?: string
  render: (row: T) => React.ReactNode
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  empty,
}: {
  data: T[]
  columns: Column<T>[]
  keyExtractor: (row: T) => string
  empty?: React.ReactNode
}) {
  if (data.length === 0 && empty) {
    return <>{empty}</>
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))]/40">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[hsl(var(--border))] bg-[hsl(var(--surface))]/80 text-xs font-semibold uppercase tracking-wider text-[hsl(var(--muted))]">
              {columns.map((col) => (
                <th key={col.key} className={cn('px-4 py-3.5', col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[hsl(var(--border))]">
            {data.map((row) => (
              <tr
                key={keyExtractor(row)}
                className="transition-colors hover:bg-[hsl(var(--foreground))]/[0.02]"
              >
                {columns.map((col) => (
                  <td key={col.key} className={cn('px-4 py-3.5 align-middle', col.className)}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
