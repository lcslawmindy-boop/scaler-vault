import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, Shield, DollarSign, Users, TrendingUp, ChevronRight } from 'lucide-react';
import MasterDocuments from '@/components/admin/MasterDocuments';

const PLATFORM_STATS = [
  { label: 'Platform FMV (conservative)', value: '$3.9M – $11.5M' },
  { label: 'Exclusive Acquisition', value: '$6.5M – $18M' },
  { label: 'Annual Licensing', value: '$650K – $1.5M/yr' },
  { label: 'Build Guides', value: '17 Complete' },
  { label: 'Courses', value: '26 Total' },
  { label: 'Sourcing Commission', value: '$3,405 (10%)' },
];

export default function AdminVault() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="relative border-b border-border/50 overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-20" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/8 rounded-full blur-3xl" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center glow-cyan">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <Badge className="bg-destructive/15 text-destructive border-destructive/25 text-xs font-semibold">
                ADMIN ONLY
              </Badge>
            </div>
            <h1 className="text-3xl font-black mb-2">ZARP Master Vault</h1>
            <p className="text-muted-foreground max-w-2xl">
              Zenith Apex Research Portfolio — confidential platform documents, IP assets, funnel materials, and monetization infrastructure.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">

        {/* Platform Stats */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Platform Valuation Snapshot
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {PLATFORM_STATS.map((stat, i) => (
              <div key={i} className="bg-secondary/40 rounded-xl p-4 border border-border/40">
                <div className="text-xs text-muted-foreground mb-1">{stat.label}</div>
                <div className="font-bold text-sm text-primary leading-tight">{stat.value}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Master Documents */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Master Documents
          </h2>
          <MasterDocuments />
        </motion.div>

        {/* Acquisition Funnel */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-primary" />
            Acquisition Funnel (4-Step Process)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: '01', title: 'Confirm Interest', desc: 'Prospect replies → send NDA template', color: 'text-chart-1' },
              { step: '02', title: 'Execute NDA', desc: 'Receive signed NDA + proof of funds or institutional mandate', color: 'text-chart-2' },
              { step: '03', title: 'Due Diligence', desc: 'Send 100+ page technical package to qualified buyer', color: 'text-chart-3' },
              { step: '04', title: 'Live Demo + Close', desc: 'Schedule platform demonstration and negotiate terms', color: 'text-chart-4' },
            ].map((step) => (
              <div key={step.step} className="bg-secondary/30 rounded-xl p-5 border border-border/40">
                <div className={`text-2xl font-black mb-2 font-mono ${step.color}`}>{step.step}</div>
                <div className="font-semibold text-sm mb-1">{step.title}</div>
                <div className="text-xs text-muted-foreground leading-relaxed">{step.desc}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Monetization Tiers */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Monetization Structure
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                tier: 'Courses',
                range: '$147 – $397',
                note: 'Per course · 26 available',
                items: ['Scalar EM theory', 'Bioelectromagnetics', 'MEG deep dive', 'IP strategy'],
                color: 'border-chart-1/30 bg-chart-1/5',
                badge: 'bg-chart-1/20 text-chart-1 border-chart-1/30',
              },
              {
                tier: 'Memberships',
                range: '$49 – $299/mo',
                note: 'Starter / Pro / Elite',
                items: ['Build access', 'Course library', 'BOMs + code', 'Priority updates'],
                color: 'border-primary/30 bg-primary/5',
                badge: 'bg-primary/20 text-primary border-primary/30',
              },
              {
                tier: 'Licensing',
                range: '$650K – $1.5M/yr',
                note: 'Annual license fee',
                items: ['Full platform access', 'AI engine rights', 'IP portfolio', 'Technical package'],
                color: 'border-chart-3/30 bg-chart-3/5',
                badge: 'bg-chart-3/20 text-chart-3 border-chart-3/30',
              },
              {
                tier: 'Acquisition',
                range: '$6.5M – $18M',
                note: 'Full platform purchase',
                items: ['Exclusive ownership', 'All IP + AI systems', 'Source code', 'White-label rights'],
                color: 'border-chart-4/30 bg-chart-4/5',
                badge: 'bg-chart-4/20 text-chart-4 border-chart-4/30',
              },
            ].map((tier, i) => (
              <Card key={i} className={`border ${tier.color} transition-all duration-300`}>
                <CardHeader className="pb-3">
                  <Badge className={`text-xs w-fit ${tier.badge}`}>{tier.tier}</Badge>
                  <CardTitle className="text-lg font-black mt-2">{tier.range}</CardTitle>
                  <p className="text-xs text-muted-foreground">{tier.note}</p>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="space-y-1.5">
                    {tier.items.map((item, j) => (
                      <li key={j} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <ChevronRight className="w-3 h-3 text-primary flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Quick Links */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <div className="bg-secondary/20 rounded-xl p-6 border border-border/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold mb-1">Commission Note</h3>
              <p className="text-sm text-muted-foreground">
                Material sourcing carries a <span className="text-primary font-semibold">10% commission</span> ($3,405.42 on $34,054 total). 
                Commissions via ACH direct deposit to Zenith Apex Research Portfolio.
              </p>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}