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
  // SECURE SERVER-SIDE EXPORT WITH PLAN COTE LOGIC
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
    // Phase 16: Calculate Global Bounding Box for "Plan Coté"
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    let refLon = 0, refLat = 0;
    features.forEach((f: any) => {
      const px = f.properties?._ecti_proj_x ?? 0;
      const py = f.properties?._ecti_proj_y ?? 0;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    });
    // Reference point is North-West (minX, maxY)
    // Find the Lon/Lat of the feature closest to or representing this NW bound for the header
    const nwFeature = features.find((f: any) => 
      Math.abs((f.properties?._ecti_proj_x || 0) - minX) < 1 && 
      Math.abs((f.properties?._ecti_proj_y || 0) - maxY) < 1
    ) || features[0];
    refLon = nwFeature.properties?._ecti_centroid?.[0] || 0;
    refLat = nwFeature.properties?._ecti_centroid?.[1] || 0;
    const totalWidth = maxX - minX;
    const totalHeight = maxY - minY;
    // French Headers
    const headers = [
      'ID_ECTI', 'Nom', 'Catégorie', 'Prix_Unitaire_HT_Eur', 'Icône',
      'Géométrie', 'Longitude', 'Latitude', 'X_Relatif_m', 'Y_Relatif_m', 'Surface_m2', 'Etiquettes', 'Description'
    ];
    const rows = features.map((f: any) => {
      const p = f.properties || {};
      const area = p._ecti_area || 0;
      const centroid = p._ecti_centroid || [0, 0];
      const projX = p._ecti_proj_x || 0;
      const projY = p._ecti_proj_y || 0;
      // Calculate relative coordinates in meters (0,0 is NW)
      const relX = projX - minX;
      const relY = maxY - projY; // Y increases downwards in a local implementation grid
      const geomType = p._ecti_geom_type || 'Unknown';
      const tags = Array.isArray(p.tags) ? p.tags.join('; ') : String(p.tags || '');
      const description = String(p.description || '').replace(/[\n\r]+/g, ' ');
      return [
        p.id || 'N/A',
        p.name || 'Sans nom',
        p.category || 'N/A',
        p.price || 0,
        p.icon || '',
        geomType,
        centroid[0].toFixed(8),
        centroid[1].toFixed(8),
        relX.toFixed(2),
        relY.toFixed(2),
        area.toFixed(2),
        tags,
        description
      ];
    });
    const csvContent = [
      `# RAPPORT D'ETUDE PAYSAGERE - ECTI-Sketch`,
      `# Projet: ${project.name}`,
      `# Date d'export: ${new Date().toLocaleString('fr-FR')}`,
      `# --- PLAN COTE (Dimensions du site) ---`,
      `# Point de reference NW (0,0): Lon ${refLon.toFixed(6)} / Lat ${refLat.toFixed(6)}`,
      `# Envergure totale: Largeur ${totalWidth.toFixed(2)}m x Hauteur ${totalHeight.toFixed(2)}m`,
      `# ---------------------------------------`,
      headers.join(','),
      ...rows.map((row: any[]) => row.map(cell => {
        const safeVal = String(cell).replace(/"/g, '""');
        return `"${safeVal}"`;
      }).join(','))
    ].join('\n');
    const filename = `ecti-sketch-report-${project.name.toLowerCase().replace(/\s+/g, '-')}.csv`;
    const responseHeaders = new Headers({
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`
    });
    return new Response(csvContent, { status: 200, headers: responseHeaders });
  });
  // TILE PROXY ROUTES
  app.get('/proxy/tiles/osm/:z/:x/:y.png', async (c) => {
    const { z, x, y } = c.req.param();
    const subdomains = ['a', 'b', 'c'];
    const subdomain = subdomains[Math.floor(Math.random() * subdomains.length)];
    const tileUrl = `https://${subdomain}.tile.openstreetmap.org/${z}/${x}/${y}.png`;
    const res = await fetch(tileUrl);
    const headers = new Headers([...res.headers.entries()]);
    headers.set('Access-Control-Allow-Origin', '*');
    return new Response(res.body, { 
      status: res.status, 
      headers 
    });
  });

  app.get('/proxy/tiles/ortho/:z/:x/:y.jpeg', async (c) => {
    const { z, x, y } = c.req.param();
    const geopfUrl = `https://wmts.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&FORMAT=image/jpeg&TILEMATRIXSET=PM&TILEMATRIX=${z}&TILEROW=${y}&TILECOL=${x}`;
    const res = await fetch(geopfUrl);
    const headers = new Headers([...res.headers.entries()]);
    headers.set('Access-Control-Allow-Origin', '*');
    headers.set('Content-Type', 'image/jpeg');
    return new Response(res.body, { 
      status: res.status, 
      headers 
    });
  });

  app.get('/proxy/wms/cadastre', async (c) => {
    const geopfUrl = `https://data.geopf.fr/wms-v/wms?${c.req.queryString}`;
    const res = await fetch(geopfUrl);
    const headers = new Headers([...res.headers.entries()]);
    headers.set('Access-Control-Allow-Origin', '*');
    return new Response(res.body, { 
      status: res.status, 
      headers 
    });
  });

  // GEOCODING
  app.get('/api/geocode', async (c) => {
    const q = c.req.query('q');
    if (!q?.trim()) return c.json({error: 'Query required'}, 400);
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q.trim())}&countrycodes=fr&limit=5`;
    try {
      const res = await fetch(nominatimUrl, {
        headers: {
          'User-Agent': 'ECTI-Sketch-App/1.0 (https://ectisketch.app)'
        }
      });
      if (!res.ok) return c.json({error: `Nominatim ${res.status}` }, 502);
      return c.json(await res.json());
    } catch (error) {
      return c.json({error: 'Geocoding service unavailable'}, 500);
    }
  });
}