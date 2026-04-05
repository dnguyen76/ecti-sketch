import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Leaf, Map as MapIcon, ArrowRight, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ThemeToggle } from '@/components/ThemeToggle';
import { motion } from 'framer-motion';
import { MOCK_PROJECTS } from '@shared/mock-data';
export function HomePage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <ThemeToggle />
      {/* Decorative Elements */}
      <div className="absolute top-10 left-10 text-forest opacity-10 animate-sketch-pulse">
        <Leaf size={120} />
      </div>
      <div className="absolute bottom-10 right-10 text-earth opacity-10 animate-sketch-pulse">
        <MapIcon size={160} />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-12 md:py-20 lg:py-24 space-y-16">
          {/* Hero Section */}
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
              <Button 
                size="lg" 
                onClick={() => navigate('/editor')}
                className="sketch-border bg-forest hover:bg-forest-dark text-white px-8 py-8 text-xl group"
              >
                <Plus className="mr-2 group-hover:rotate-90 transition-transform" />
                Start New Design
              </Button>
            </motion.div>
          </section>
          {/* Recent Projects */}
          <section className="space-y-8">
            <div className="flex items-center justify-between border-b-2 border-foreground/5 pb-2">
              <h2 className="text-3xl text-sketch-heading flex items-center gap-2">
                <History className="text-earth" />
                Recent Sketches
              </h2>
              <Button variant="ghost" className="text-muted-foreground">View All <ArrowRight size={16} className="ml-1" /></Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {MOCK_PROJECTS.map((proj, idx) => (
                <motion.div
                  key={proj.id}
                  whileHover={{ y: -5, rotate: idx % 2 === 0 ? 1 : -1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Card className="sketch-card overflow-hidden cursor-pointer hover:border-forest/30 transition-colors">
                    <div className="aspect-video overflow-hidden -mx-6 -mt-6 mb-4">
                      <img src={proj.thumbnail} alt={proj.name} className="w-full h-full object-cover filter sepia-[0.2]" />
                    </div>
                    <CardHeader className="p-0">
                      <CardTitle className="text-xl font-display">{proj.name}</CardTitle>
                      <CardDescription>Last edited: {proj.date}</CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}