import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { millis } from '../../utils/stats';
import ChartCard from './ChartCard';

export default function ScoreTrendChart({ results }) {
  const rows = [...results]
    .sort((a, b) => millis(a.takenAt) - millis(b.takenAt))
    .slice(-10)
    .map((result, i) => ({ attempt: i + 1, percentage: result.percentage, kind: result.kind === 'mock' ? 'Mock test' : 'Quiz' }));

  return (
    <ChartCard
      title="Quiz performance"
      description="Score of your last 10 quizzes and mock tests"
      empty={rows.length === 0 ? 'Finish a quiz to see your scores here.' : null}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#DDE3DF" vertical={false} />
          <XAxis dataKey="attempt" tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value, _name, item) => [`${value}%`, item.payload.kind]} labelFormatter={(label) => `Attempt ${label}`} />
          <Line type="monotone" dataKey="percentage" stroke="#1F6F63" strokeWidth={2.5} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
