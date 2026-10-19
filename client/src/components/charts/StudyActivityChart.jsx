import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { parseDateKey } from '../../lib/dates';
import ChartCard from './ChartCard';

export default function StudyActivityChart({ data, title = 'Study activity', description = 'Minutes studied per day' }) {
  const rows = data.map((entry) => ({
    ...entry,
    label: parseDateKey(entry.date).toLocaleDateString(undefined, { weekday: 'short', day: data.length > 7 ? 'numeric' : undefined }),
  }));
  const empty = rows.every((row) => row.minutes === 0) ? 'Your study time will appear here after your first session.' : null;

  return (
    <ChartCard title={title} description={description} empty={empty}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#DDE3DF" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} interval="preserveStartEnd" />
          <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
          <Tooltip formatter={(value) => [`${value} min`, 'Studied']} />
          <Bar dataKey="minutes" fill="#1F6F63" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
