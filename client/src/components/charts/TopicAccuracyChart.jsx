import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ChartCard from './ChartCard';

export default function TopicAccuracyChart({ stats }) {
  const rows = [...stats]
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 8)
    .map((stat) => ({ topic: stat.topic.length > 22 ? `${stat.topic.slice(0, 21)}…` : stat.topic, accuracy: Math.round(stat.accuracy * 100) }));

  return (
    <ChartCard
      title="Topic progress"
      description="Accuracy per topic, weakest first"
      empty={rows.length === 0 ? 'Topic accuracy appears once you finish a quiz.' : null}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#DDE3DF" horizontal={false} />
          <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} />
          <YAxis type="category" dataKey="topic" width={110} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value) => [`${value}%`, 'Accuracy']} />
          <Bar dataKey="accuracy" radius={[0, 4, 4, 0]}>
            {rows.map((row) => (
              <Cell key={row.topic} fill={row.accuracy < 60 ? '#E39F1B' : '#1F6F63'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
