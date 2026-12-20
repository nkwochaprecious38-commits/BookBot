'use client';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
const COLORS = ['#00a4bd', '#101d3d', '#ffaf03', '#01bda5', '#7c8ea3', '#c4506b', '#5b8def', '#9c6ade'];
export function BarSeries({ data, height = 240, color = '#00a4bd' }: { data: Array<{ name: string; value: number }>; height?: number; color?: string }) {
  return (<div role="img" aria-label="Bar chart" style={{ height }}><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ left: -10, right: 8, top: 8 }}><CartesianGrid strokeDasharray="3 3" stroke="#e3eaf1" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#9fb2c4" /><YAxis tick={{ fontSize: 11 }} stroke="#9fb2c4" allowDecimals={false} /><Tooltip /><Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>);
}
export function Donut({ data, height = 240 }: { data: Array<{ name: string; value: number }>; height?: number }) {
  return (<div role="img" aria-label="Donut chart" style={{ height }}><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>{data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>);
}
