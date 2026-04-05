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
      id: crypto.randomUUID(),
      name: name.trim(),
      date: new Date().toISOString().split('T')[0],
      thumbnail: "https://images.unsplash.com/photo-1558905619-1725426374c2?q=80&w=400&h=300&auto=format&fit=crop",
      designData: { type: "FeatureCollection", features: [] }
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

  // GEOCODING
  app.get('/api/geocode', async (c) => {
    const q = c.req.query('q');
    if (!q?.trim()) return c.json({error: 'Query required'}, 400);
    
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q.trim())}&countrycodes=fr&limit=5`;
    
    try {
      const res = await fetch(nominatimUrl, {
        headers: {
          'User-Agent': 'TerraSketch-App/1.0 (https://terasketch.app)'
        }
      });
      
      if (!res.ok) {
        let errorDetail = res.statusText;
        try {
          const errorData: Record<string, string> = await res.json();
          errorDetail = errorData.error || errorData.message || errorDetail;
        } catch (parseError) { /* Ignore non-JSON error responses */ }
        return c.json({error: `Nominatim ${res.status}: ${errorDetail}` }, 502);
      }
      
      return c.json(await res.json());
    } catch (error) {
      return c.json({error: 'Geocoding service unavailable'}, 500);
    }
  });
}