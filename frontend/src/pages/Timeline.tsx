import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar } from 'lucide-react';
import { fetchJson } from '../lib/api';

interface TimelineEvent {
  id: string;
  year: number;
  title: string;
  description: string;
}

interface TimelinePayload {
  events: TimelineEvent[];
}

const Timeline = () => {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchJson<TimelinePayload>('/api/data/timeline')
      .then((data: TimelinePayload) => {
        setEvents(data.events);
        setError(null);
      })
      .catch((error) => {
        console.error('Failed to load timeline:', error);
        setError('Timeline data could not be loaded.');
      });
  }, []);

  return (
    <div className="max-w-4xl mx-auto py-8">
      <header className="mb-12 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-white mb-3">Historical Timeline</h1>
        <p className="text-textMuted">Key events in nuclear history, policy, and non-proliferation efforts.</p>
      </header>

      {error ? (
        <div className="mb-6 glass-panel border border-accent/30 bg-accent/10 p-4 text-sm text-white">
          {error}
        </div>
      ) : null}

      <div className="relative border-l border-white/10 ml-4 md:ml-12 space-y-12 pb-12">
        {events.map((event, idx) => (
          <motion.div 
            key={event.id}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className="relative pl-8 md:pl-12"
          >
            <div className="absolute -left-3.5 top-1 w-7 h-7 rounded-full bg-surface border-2 border-primary flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-primary" />
            </div>
            
            <div className="glass-panel p-6 hover:border-primary/30 transition-colors">
              <div className="flex items-center gap-2 mb-3 text-primary">
                <Calendar className="w-4 h-4" />
                <span className="font-mono font-bold">{event.year}</span>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{event.title}</h3>
              <p className="text-textMuted text-sm leading-relaxed">{event.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Timeline;
