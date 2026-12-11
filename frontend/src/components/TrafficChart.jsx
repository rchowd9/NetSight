import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const formatTime = (epoch) =>
  new Date(epoch * 1000).toLocaleTimeString([], {
    minute: "2-digit",
    second: "2-digit",
  });

function TrafficChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -10 }}>
        <defs>
          <linearGradient id="pktFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c88ff" stopOpacity={0.48} />
            <stop offset="100%" stopColor="#7c88ff" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#1e293b" vertical={false} />
        <XAxis
          dataKey="time"
          tickFormatter={formatTime}
          stroke="#64748b"
          fontSize={12}
          minTickGap={30}
        />
        <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
        <Tooltip
          labelFormatter={formatTime}
          contentStyle={{
            background: "#111827",
            border: "1px solid rgba(148, 163, 184, 0.16)",
            borderRadius: "8px",
            boxShadow: "0 12px 32px rgba(0, 0, 0, 0.28)",
          }}
        />
        <Area
          type="monotone"
          dataKey="packets"
          name="Packets/s"
          stroke="#7c88ff"
          strokeWidth={2}
          fill="url(#pktFill)"
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export default TrafficChart;
