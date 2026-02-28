export const connectionTestQuery = 'select version() as version';
export const tablesQuery = `
      select table_schema as schema, table_name as name
      from information_schema.tables
      where table_type = 'BASE TABLE'
        and table_schema not in ('pg_catalog', 'information_schema')
      order by table_schema, table_name;
    `;
export const tableColumnsQuery = `
      select
        column_name as name,
        data_type as "dataType",
        is_nullable as "isNullable"
      from information_schema.columns
      where table_schema = $1 and table_name = $2
      order by ordinal_position;
      `;
export const tableExistsQuery = `
      select 1
      from information_schema.tables
      where table_schema = $1 and table_name = $2
      limit 1;
      `;
