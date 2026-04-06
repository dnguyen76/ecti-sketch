import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Leaf, Map as MapIcon, History, Loader2, Trash2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Project } from '@shared/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
export function HomePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api<{ items: Project[] }>('/api/projects').then(res => res.items),
  });
  const createMutation = useMutation({
    mutationFn: (name: string) => api<Project>('/api/projects', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
    onSuccess: async (data: Project) => {
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Projet ECTI-Sketch créé avec succès !');
      navigate(`/editor/${data.id}`);
    },
    onError: (error: unknown) => toast.error(`Échec de création: ${String(error)}`),
    onSettled: () => {
      setProjectName('');
      setDialogOpen(false);
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/projects/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Projet supprimé du carnet');
    },
  });
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <ThemeToggle />
      <div className="absolute top-10 left-10 text-forest opacity-10 animate-sketch-pulse pointer-events-none">
        <Leaf size={120} />
      </div>
      <div className="absolute bottom-10 right-10 text-earth opacity-10 animate-sketch-pulse pointer-events-none">
        <MapIcon size={160} />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12 space-y-16">
          <section className="text-center space-y-6">
            <h1 className="animate-in fade-in-20 slide-in-from-top-12 duration-1000 text-6xl md:text-8xl text-sketch-heading text-forest">
              ECTI-Sketch
            </h1>
            <p className="animate-in fade-in-10 slide-in-from-top-8 duration-1000 delay-200 text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto italic">
              Précision artisanale pour l'architecte paysagiste moderne.
            </p>
            <div className="animate-in fade-in scale-in-95 duration-1000 delay-400 flex flex-col items-center gap-4 pt-4">
              <Button
                size="lg"
                disabled={createMutation.isPending}
                onClick={() => setDialogOpen(true)}
                className="sketch-border bg-forest hover:bg-forest-dark text-white px-8 py-8 text-xl group h-auto"
              >
                {createMutation.isPending ? (
                  <Loader2 className="mr-2 animate-spin" />
                ) : (
                  <Plus className="mr-2 group-hover:rotate-90 transition-transform" />
                )}
                Nouveau Design
              </Button>
              <div className="flex items-center gap-2 text-xs font-bold text-forest uppercase tracking-widest opacity-70">
                <Sparkles size={14} className="text-sun" />
                <span>Inclus 100+ éléments professionnels ECTI</span>
              </div>
            </div>
          </section>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent className="sketch-border bg-background">
              <DialogHeader>
                <DialogTitle className="font-display text-2xl text-forest">Démarrer un projet ECTI-Sketch</DialogTitle>
                <DialogDescription className="italic">
                  Votre espace sera initialisé avec le catalogue complet "Dessiner Jardin Pro".
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="name" className="font-bold text-xs uppercase tracking-widest text-foreground">Nom du Projet</Label>
                  <Input
                    id="name"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Résidence Belle Vue"
                    className="sketch-border bg-muted/20 text-foreground"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" className="sketch-border" onClick={() => setDialogOpen(false)}>Annuler</Button>
                <Button
                  type="button"
                  className="sketch-border bg-forest hover:bg-forest-dark text-white"
                  disabled={!projectName?.trim() || createMutation.isPending}
                  onClick={() => createMutation.mutate(projectName.trim())}
                >
                  {createMutation.isPending ? <Loader2 className="mr-2 animate-spin h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
                  Créer
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <section className="space-y-8">
            <div className="flex items-center justify-between border-b-2 border-foreground/5 pb-2">
              <h2 className="text-3xl text-sketch-heading flex items-center gap-2 text-foreground">
                <History className="text-earth" />
                Carnet de Croquis ECTI
              </h2>
            </div>
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="animate-spin text-forest" size={48} />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {projects?.map((proj, idx) => (
                  <div
                    key={proj.id}
                    className={cn(
                      "transition-all duration-300 hover:-translate-y-2 origin-bottom group relative animate-in fade-in slide-in-from-bottom-4",
                      idx % 2 === 0 ? "hover:rotate-1" : "hover:-rotate-1"
                    )}
                  >
                    <Card
                      className="sketch-card overflow-hidden cursor-pointer hover:border-forest/30 transition-colors h-full bg-background"
                      onClick={() => navigate(`/editor/${proj.id}`)}
                    >
                      <div className="aspect-video overflow-hidden -mx-6 -mt-6 mb-4 relative">
                        <img
                          src={proj.thumbnail ?? ''}
                          alt={proj.name}
                          className="w-full h-full object-cover filter sepia-[0.2] transition-transform group-hover:scale-105"
                        />
                        <div className="absolute top-2 left-2 bg-forest text-white text-[8px] font-bold uppercase tracking-widest px-2 py-1 rounded sketch-border flex items-center gap-1 shadow-lg">
                          <Sparkles size={10} className="text-sun" />
                          ECTI PRO
                        </div>
                      </div>
                      <CardHeader className="p-0">
                        <CardTitle className="text-xl font-display group-hover:text-forest transition-colors text-foreground">
                          {proj.name}
                        </CardTitle>
                        <CardDescription>Édité le: {proj.date ?? ''}</CardDescription>
                      </CardHeader>
                    </Card>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 hover:bg-destructive hover:text-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('Supprimer ce croquis ECTI-Sketch ?')) deleteMutation.mutate(proj.id);
                      }}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                ))}
                {projects?.length === 0 && (
                  <div className="col-span-full text-center py-20 border-2 border-dashed sketch-border opacity-50 bg-muted/5">
                    <p className="font-display text-2xl text-forest">Le canevas ECTI-Sketch est vierge...</p>
                    <p className="text-muted-foreground mt-2 italic">Commencez votre premier design pour remplir ce carnet.</p>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}