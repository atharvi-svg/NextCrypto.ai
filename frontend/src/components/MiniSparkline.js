// Lightweight sparkline for table rows / cards using recharts
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';

export const MiniSparkline = ({ data = [], positive = true, height = 40 }) => {
  if (!data || data.length < 2) {
    return <div className="text-xs text-muted-foreground mono">—</div>;
  }
  const chartData = data.map((v, i) => ({ i, v }));
  const color = positive ? 'hsl(var(--gain))' : 'hsl(var(--loss))';
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData}>
        <YAxis hide domain={['dataMin', 'dataMax']} />
        <Line type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
};
