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
  // SECURE SERVER-SIDE EXPORT
  app.post('/api/export', async (c) => {
    const { projectId } = await c.req.json() as { projectId: string };
    if (!projectId) return bad(c, 'Project ID required');
    const entity = new ProjectEntity(c.env, projectId);
    if (!await entity.exists()) return notFound(c, 'Project not found');
    const project = await entity.getState();
    const designData = project.designData;
    const features = designData?.features || [];
    // Server-side CSV Generation using injected metadata
    const headers = [
      'ECTI_ID', 'Nom_Element', 'Categorie', 'Prix_Unitaire_HT_Eur', 'Icone',
      'Type_Geometrie', 'Longitude', 'Latitude', 'Surface_M2', 'Etiquettes', 'Description'
    ];
    const rows = features.map((f: any) => {
      const p = f.properties || {};
      const area = p._ecti_area || 0;
      const centroid = p._ecti_centroid || [0, 0];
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
        area.toFixed(2),
        tags,
        description
      ];
    });
    const csvContent = [
      `# Export genere par ECTI-Sketch Cloud Worker - ${new Date().toISOString()}`,
      headers.join(','),
      ...rows.map((row: any[]) => row.map(cell => {
        const safeVal = String(cell).replace(/"/g, '""');
        return `"${safeVal}"`;
      }).join(','))
    ].join('\n');
    // Audit log
    console.warn(`[EXPORT] Project: ${project.name}, Features: ${features.length}`);
    // Base64 encode for secure transfer in JSON
    const encoder = new TextEncoder();
    const data = encoder.encode(csvContent);
    let binary = '';
    const bytes = new Uint8Array(data);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64 = btoa(binary);
    return ok(c, {
      base64,
      filename: `ecti-sketch-${project.name.toLowerCase().replace(/\s+/g, '-')}.csv`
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
      if (!res.ok) {
        return c.json({error: `Nominatim ${res.status}` }, 502);
      }
      return c.json(await res.json());
    } catch (error) {
      return c.json({error: 'Geocoding service unavailable'}, 500);
    }
  });
}