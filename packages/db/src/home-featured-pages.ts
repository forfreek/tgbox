// Dependency-free SQL shared by build confirmation and the authoritative D1 reader.
// idSql is an internal SQL expression, never raw request input.
export const MAX_FEATURED_DELTA_DEPTH = 16;
function chainSql(idSql: string) {
  return `WITH RECURSIVE featured_chain(id,depth) AS (
    SELECT COALESCE(page_source_id,id),0 FROM home_featured_deployments WHERE id=${idSql}
    UNION ALL SELECT d.page_parent_id,c.depth+1 FROM featured_chain c
    JOIN home_featured_deployments d ON d.id=c.id
    WHERE d.page_parent_id IS NOT NULL AND c.depth<${MAX_FEATURED_DELTA_DEPTH})`;
}
export function featuredPageDepthSql(idSql: string) {
  return `${chainSql(idSql)} SELECT MAX(depth) AS depth FROM featured_chain;`;
}
export function resolvedFeaturedPagesSql(idSql: string) {
  return `${chainSql(idSql)}, featured_rows AS (
    SELECT p.locale,p.entry_id,p.username,p.kind,p.card_json,c.depth,0 AS removed
      FROM home_featured_pages p JOIN featured_chain c ON c.id=p.deployment_id
    UNION ALL SELECT r.locale,r.entry_id,NULL,NULL,NULL,c.depth,1
      FROM home_featured_page_removals r JOIN featured_chain c ON c.id=r.deployment_id
  ), featured_ranked AS (
    SELECT *,ROW_NUMBER() OVER(PARTITION BY locale,entry_id ORDER BY depth) AS position
    FROM featured_rows)
  SELECT locale,entry_id,username,kind,card_json FROM featured_ranked WHERE position=1 AND removed=0`;
}
