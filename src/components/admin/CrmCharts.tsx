import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";
import { LEAD_STAGES, type LeadRecord, type PlotRecord } from "@/data/kasmandi";

export function PipelineBarChart({ leads }: { leads: LeadRecord[] }) {
  const data = LEAD_STAGES.map((st) => ({
    stage: st.label,
    count: leads.filter((l) => l.stage === st.id).length,
    fill: st.color,
  }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
        <XAxis dataKey="stage" tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            background: "#0b1422",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 10,
            color: "#fff",
            fontSize: 12,
          }}
        />
        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
          {data.map((entry) => (
            <Cell key={entry.stage} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function InventoryPieChart({ plots }: { plots: PlotRecord[] }) {
  const data = [
    { name: "Available", value: plots.filter((p) => p.status === "available").length, color: "#22c55e" },
    { name: "On Hold", value: plots.filter((p) => p.status === "hold").length, color: "#f59e0b" },
    { name: "Booked", value: plots.filter((p) => p.status === "booked").length, color: "#3b82f6" },
    { name: "Sold", value: plots.filter((p) => p.status === "sold").length, color: "#ef4444" },
  ].filter((d) => d.value > 0);

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={52}
          outerRadius={82}
          paddingAngle={3}
        >
          {data.map((d) => (
            <Cell key={d.name} fill={d.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: "#0b1422",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 10,
            color: "#fff",
            fontSize: 12,
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function SourcePerformanceChart({ leads }: { leads: LeadRecord[] }) {
  const counts = new Map<string, number>();
  leads.forEach((l) => {
    const key = l.utmSource || l.source || "direct";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  const data = Array.from(counts.entries()).map(([source, count]) => ({ source, count }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical" margin={{ top: 6, right: 20, left: 16, bottom: 6 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
        <XAxis type="number" allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="source" tick={{ fill: "#cbd5e1", fontSize: 11 }} axisLine={false} tickLine={false} width={86} />
        <Tooltip
          contentStyle={{
            background: "#0b1422",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 10,
            color: "#fff",
            fontSize: 12,
          }}
        />
        <Bar dataKey="count" fill="#00BFFF" radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
