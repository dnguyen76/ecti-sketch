import { Hono } from "hono";
import type { Env } from './core-utils';
import { ProjectEntity } from "./entities";
import { ok, bad, notFound, isStr } from './core-utils';
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // PROJECTS
  app.get('/api/projects', async (c) => {
    await ProjectEntity.ensureSeed(c.env);
    const cq = c.req.query('cursor');
    const lq = c.req.query('limit');
    const page = await ProjectEntity.list(c.env, cq ?? null, lq ? Math.max(1, (Number(lq) | 0)) : undefined);
    return ok(c, page);
  });
  app.get('/api/projects/:id', async (c) => {
    const id = c.req.param('id');
    const entity = new ProjectEntity(c.env, id);
    if (!await entity.exists()) return notFound(c, 'Project not found');
    return ok(c, await entity.getState());
  });
  app.post('/api/projects', async (c) => {
    const { name } = (await c.req.json()) as { name?: string };
    if (!name?.trim()) return bad(c, 'Name required');
    const project = {
      ...ProjectEntity.initialState,
      id: crypto.randomUUID(),
      name: name.trim(),
    };
    return ok(c, await ProjectEntity.create(c.env, project));
  });
  app.put('/api/projects/:id', async (c) => {
    const id = c.req.param('id');
    const body = await c.req.json();
    const entity = new ProjectEntity(c.env, id);
    if (!await entity.exists()) return notFound(c, 'Project not found');
    const updated = await entity.mutate(s => ({
      ...s,
      ...body,
      id // Ensure ID remains consistent
    }));
    return ok(c, updated);
  });
  app.delete('/api/projects/:id', async (c) => {
    const id = c.req.param('id');
    return ok(c, { id, deleted: await ProjectEntity.delete(c.env, id) });
  });
  // SECURE SERVER-SIDE EXPORT WITH ACCURATE PLAN COTE
  app.get('/api/export', async (c) => {
    const projectId = c.req.query('projectId');
    if (!projectId || !isStr(projectId)) return bad(c, 'Project ID required');
    const entity = new ProjectEntity(c.env, projectId);
    if (!await entity.exists()) return notFound(c, 'Project not found');
    const project = await entity.getState();
    const designData = project.designData;
    const features = designData?.features || [];
    if (features.length === 0) {
      return bad(c, 'Le projet ne contient aucun élément à exporter.');
    }
    // Phase 17: Accurate meters using EPSG:3857 (Web Mercator meters)
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    features.forEach((f: any) => {
      const px = f.properties?._ecti_proj_x ?? 0;
      const py = f.properties?._ecti_proj_y ?? 0;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    });
    const totalWidth = isFinite(maxX - minX) ? maxX - minX : 0;
    const totalHeight = isFinite(maxY - minY) ? maxY - minY : 0;
    // NW reference for headers
    const refLon = features[0]?.properties?._ecti_centroid?.[0] || 0;
    const refLat = features[0]?.properties?._ecti_centroid?.[1] || 0;
    const headers = [
      'ID_ECTI', 'Nom', 'Catégorie', 'Prix_Unitaire_HT_Eur', 'Icône',
      'Géométrie', 'Longitude', 'Latitude', 'X_Relatif_m', 'Y_Relatif_m', 'Surface_m2', 'Description'
    ];
    const rows = features.map((f: any) => {
      const p = f.properties || {};
      const relX = (p._ecti_proj_x || 0) - minX;
      const relY = maxY - (p._ecti_proj_y || 0); // Local grid: Y down
      return [
        p.id || 'N/A',
        p.name || 'Sans nom',
        p.category || 'N/A',
        p.price || 0,
        p.icon || '',
        p._ecti_geom_type || 'Unknown',
        (p._ecti_centroid?.[0] || 0).toFixed(8),
        (p._ecti_centroid?.[1] || 0).toFixed(8),
        relX.toFixed(2),
        relY.toFixed(2),
        (p._ecti_area || 0).toFixed(2),
        String(p.description || '').replace(/[\n\r,]+/g, ' ')
      ];
    });
    // Add UTF-8 BOM for Excel French character support
    const BOM = '\uFEFF';
    const csvContent = [
      `# RAPPORT D'ETUDE PAYSAGERE - ECTI-Sketch`,
      `# Projet: ${project.name}`,
      `# Date: ${new Date().toLocaleString('fr-FR')}`,
      `# PLAN COTE: NW (0,0) approx Lon ${refLon.toFixed(6)} / Lat ${refLat.toFixed(6)}`,
      `# Envergure: ${totalWidth.toFixed(2)}m x ${totalHeight.toFixed(2)}m`,
      headers.join(','),
      ...rows.map((r: any[]) => r.map((c: any) => `"${String(c).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    const filename = `ecti-sketch-${project.name.toLowerCase().replace(/\s+/g, '-')}.csv`;
    return new Response(BOM + csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Access-Control-Allow-Origin': '*'
      }
    });
  });
  // TILE PROXY ROUTES
  app.get('/proxy/tiles/osm/:z/:x/:y/:ext', async (c) => {
    const { z, x, y } = c.req.param();
    const subdomain = ['a', 'b', 'c'][Math.floor(Math.random() * 3)];
    const tileUrl = `https://${subdomain}.tile.openstreetmap.org/${z}/${x}/${y}.png`;
    try {
      const res = await fetch(tileUrl, { headers: { 'User-Agent': 'ECTI-Sketch-App/1.0' } });
      return new Response(res.body, { status: res.status, headers: { 'Content-Type': 'image/png', 'Access-Control-Allow-Origin': '*' } });
    } catch {
      return new Response(null, { status: 404 });
    }
  });
  app.get('/proxy/tiles/ortho/:z/:x/:y/:ext', async (c) => {
    const { z, x, y } = c.req.param();
    const geopfUrl = `https://wmts.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&FORMAT=image/jpeg&TILEMATRIXSET=PM&TILEMATRIX=${z}&TILEROW=${y}&TILECOL=${x}`;
    try {
      const res = await fetch(geopfUrl, { headers: { 'User-Agent': 'ECTI-Sketch-App/1.0' } });
      return new Response(res.body, { status: res.status, headers: { 'Content-Type': 'image/jpeg', 'Access-Control-Allow-Origin': '*' } });
    } catch {
      return new Response(null, { status: 404 });
    }
  });
  app.get('/proxy/wms/cadastre', async (c) => {
    const queryString = new URLSearchParams(c.req.query()).toString();
    const geopfUrl = `https://data.geopf.fr/wms-v/wms?${queryString}`;
    try {
      const res = await fetch(geopfUrl, { headers: { 'User-Agent': 'ECTI-Sketch-App/1.0' } });
      return new Response(res.body, { status: res.status, headers: { 'Content-Type': 'image/png', 'Access-Control-Allow-Origin': '*' } });
    } catch {
      return new Response(null, { status: 404 });
    }
  });
  app.get('/api/geocode', async (c) => {
    const q = c.req.query('q');
    if (!q) return bad(c, 'Query required');
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&countrycodes=fr&limit=5`;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'ECTI-Sketch-App/1.0' } });
      return c.json(await res.json());
    } catch {
      return bad(c, 'Service unavailable');
    }
  });
}