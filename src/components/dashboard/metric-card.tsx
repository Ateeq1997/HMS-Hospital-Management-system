"use client";

import { motion } from "framer-motion";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import type { StatCard } from "@/lib/types";

export function MetricCard({ stat, index }: { stat: StatCard; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
    >
      <Card className="bg-gradient-to-br from-card via-card to-secondary/20">
        <CardDescription>{stat.title}</CardDescription>
        <CardTitle className="mt-2 text-3xl">{stat.value}</CardTitle>
        <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-muted-foreground">
          {stat.trend === "up" ? (
            <TrendingUp className="size-3.5 text-emerald-500" />
          ) : (
            <TrendingDown className="size-3.5 text-amber-500" />
          )}
          {stat.delta} vs previous period
        </p>
      </Card>
    </motion.div>
  );
}
