// Colunas como dados: { key, header, align, width, nowrap, render(row) } — mudar a tabela é editar um array.
export function DataTable({ columns, rows, rowKey = (row) => row.id, empty = "Nada por aqui ainda." }) {
  const alignClass = (column) =>
    [column.align === "right" && "align-right", column.nowrap && "nowrap"].filter(Boolean).join(" ") || undefined;

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} className={alignClass(column)} style={column.width ? { width: column.width } : undefined}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="table-empty">
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((column) => (
                  <td key={column.key} className={alignClass(column)}>
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
