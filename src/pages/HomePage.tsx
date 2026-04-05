import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Leaf, Map as MapIcon, ArrowRight, History, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ThemeToggle } from '@/components/ThemeToggle';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Project } from '@shared/types';
import { toast } from 'sonner';
export function HomePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [projectName, setProjectName] = React.useState('');
  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api<{ items: Project[] }>('/api/projects').then(res => res.items),
  });
  const createMutation = useMutation({
    mutationFn: (name: string) => api<Project>('/api/projects', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
    onSuccess: async (newProject: Project) => {
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project created!');
      navigate(`/editor/${newProject.id}`);
    },
    onError: (error: unknown) => toast.error(`Failed to create project: ${String(error)}`),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api(`/api/projects/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project deleted');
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
        <div className="py-12 md:py-20 lg:py-24 space-y-16">
          <section className="text-center space-y-6">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-6xl md:text-8xl text-sketch-heading text-forest"
            >
              TerraSketch
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto italic"
            >
              Hand-sketched precision for the modern landscape architect.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="flex justify-center pt-4"
            >
              <DialogTrigger asChild>
                <Button
                  size="lg"
                  disabled={createMutation.isPending}
                  className="sketch-border bg-forest hover:bg-forest-dark text-white px-8 py-8 text-xl group"
                >
                  {createMutation.isPending ? (
                    <Loader2 className="mr-2 animate-spin" />
                  ) : (
                    <Plus className="mr-2 group-hover:rotate-90 transition-transform" />
                  )}
                  Start New Design
                </Button>
              </DialogTrigger>
            </motion.div>
          </section>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Project</DialogTitle>
                <DialogDescription>
                  Enter name for your landscape design.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Mon Nouveau Jardin"
                    className="col-span-3"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  disabled={!projectName?.trim() || createMutation.isPending}
                  onClick={() => {
                    createMutation.mutate(projectName.trim());
                    setProjectName('');
                    setDialogOpen(false);
                  }}
                >
                  {createMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="mr-2 h-4 w-4" />
                  )}
                  Create
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <section className="space-y-8">
            <div className="flex items-center justify-between border-b-2 border-foreground/5 pb-2">
              <h2 className="text-3xl text-sketch-heading flex items-center gap-2">
                <History className="text-earth" />
                Recent Sketches
              </h2>
            </div>
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="animate-spin text-forest" size={48} />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <AnimatePresence>
                  {projects?.map((proj, idx) => (
                    <motion.div
                      key={proj.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: idx * 0.1 }}
                      whileHover={{ y: -5, rotate: idx % 2 === 0 ? 0.5 : -0.5 }}
                      className="group relative"
                    >
                      <Card 
                        className="sketch-card overflow-hidden cursor-pointer hover:border-forest/30 transition-colors h-full"
                        onClick={() => navigate(`/editor/${proj.id}`)}
                      >
                        <div className="aspect-video overflow-hidden -mx-6 -mt-6 mb-4 relative">
                          <img 
                            src={proj.thumbnail} 
                            alt={proj.name} 
                            className="w-full h-full object-cover filter sepia-[0.2] transition-transform group-hover:scale-105" 
                          />
                          <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
                        </div>
                        <CardHeader className="p-0">
                          <CardTitle className="text-xl font-display group-hover:text-forest transition-colors">
                            {proj.name}
                          </CardTitle>
                          <CardDescription>Last edited: {proj.date}</CardDescription>
                        </CardHeader>
                      </Card>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 hover:bg-destructive hover:text-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm('Delete this sketch?')) deleteMutation.mutate(proj.id);
                        }}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {projects?.length === 0 && (
                  <div className="col-span-full text-center py-20 border-2 border-dashed sketch-border opacity-50">
                    <p className="font-display text-2xl">Your canvas is empty...</p>
                    <p className="text-muted-foreground mt-2 italic">Click 'Start New Design' to begin your first masterpiece.</p>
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