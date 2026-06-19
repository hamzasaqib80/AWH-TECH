import { createClient } from '@/lib/supabase/server';
import { Sparkles, Globe, Cpu, PenTool, Server, Shield, Smartphone, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import type { Database } from '@/types/database.types';

const iconMap: Record<string, LucideIcon> = {
  Sparkles, Globe, Cpu, PenTool, Server, Shield, Smartphone
};

type Service = Database['public']['Tables']['services']['Row'];

async function ServicesGrid() {
  const supabase = await createClient();
  const { data: services, error } = await supabase
    .from('services')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error || !services || services.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 font-medium">No services currently available. Check back soon!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-32">
      {services.map((svc: Service) => {
        const IconComponent = iconMap[svc.icon || 'Sparkles'] || Sparkles;
        return (
          <div key={svc.id} className="card p-8 border-none shadow-premium hover:-translate-y-2 transition-all duration-300">
            <div className="h-12 w-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mb-6">
               <IconComponent size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">{svc.title}</h3>
            <p className="text-sm text-gray-500 leading-relaxed mb-6">
              {svc.description}
            </p>
            <Link href="/contact" className="text-xs font-black text-primary-500 uppercase tracking-widest hover:text-primary-700 flex items-center gap-2">
              Request Service →
            </Link>
          </div>
        );
      })}
    </div>
  );
}

export default function ServicesPage() {
  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <section className="gradient-hero py-24 relative overflow-hidden text-center">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        
        <div className="container relative z-10 max-w-4xl">
          <div className="flex items-center justify-center gap-2 mb-6 text-primary-300 font-black text-[10px] uppercase tracking-[0.3em]">
            <Sparkles className="h-3 w-3" /> Our Expertise
          </div>
          <h1 className="font-instrument-serif text-5xl md:text-7xl text-white mb-6 tracking-tight">
            Premium <span className="italic opacity-80">Services</span>
          </h1>
          <p className="text-blue-100/80 text-lg font-medium leading-relaxed max-w-2xl mx-auto">
            Leverage our cutting-edge technical expertise to scale your business. We deliver robust, high-performance solutions engineered for the future.
          </p>
        </div>
      </section>

      <div className="container max-w-6xl mx-auto mt-20 relative z-20">
        <Suspense fallback={
          <div className="flex justify-center items-center py-32"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div></div>
        }>
          <ServicesGrid />
        </Suspense>
      </div>
    </div>
  );
}
