import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { protocolColor } from "./protocolColors";

function ProtocolChart({ data }) {
  if (!data.length) {
    return <p className="empty">No packets captured yet.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
          stroke="none"
        >
          {data.map((entry) => (
            <Cell key={entry.name} fill={protocolColor(entry.name)} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: "#111827",
            border: "1px solid rgba(148, 163, 184, 0.16)",
            borderRadius: "8px",
          }}
          itemStyle={{ color: "#e2e8f0" }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

export default ProtocolChart;
