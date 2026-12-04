
import React from 'react';
import {
  Paper, Typography, Box
} from '@mui/material';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';

export default function ConnectionsChart({ history }) {
  const data = history.map(point => ({
    time: new Date(point.timestamp)
      .toLocaleTimeString(),
    current: point.mongo?.connections?.current ?? null,
    active: point.mongo?.connections?.active ?? null,
    pool: point.mongo?.pool?.openConnections ?? null
  }));

  return (
    <Paper sx={{
      p: 3,
      border: '1px solid #263B43'
    }}>
      <Typography variant="h6" fontWeight={700}>
        MongoDB Connections
      </Typography>

      <Typography
        color="text.secondary"
        variant="body2"
        sx={{ mb: 3 }}
      >
        Server connections and MongoPulse driver pool
      </Typography>

      <Box sx={{ width: '100%', height: 300 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid
              stroke="#263B43"
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="time"
              stroke="#94A7B1"
              tick={{ fontSize: 11 }}
            />

            <YAxis
              stroke="#94A7B1"
              tick={{ fontSize: 11 }}
            />

            <Tooltip
              contentStyle={{
                background: '#14212B',
                border: '1px solid #263B43'
              }}
            />

            <Legend/>

            <Line
              type="monotone"
              dataKey="current"
              name="Current"
              stroke="#00ED87"
              strokeWidth={2}
              dot={false}
              connectNulls={false}
            />

            <Line
              type="monotone"
              dataKey="active"
              name="Active"
              stroke="#00A6FF"
              strokeWidth={2}
              dot={false}
              connectNulls={false}
            />

            <Line
              type="monotone"
              dataKey="pool"
              name="MongoPulse Pool"
              stroke="#FFB020"
              strokeWidth={2}
              dot={false}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
}
