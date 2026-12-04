
import React from 'react';
import {
  Paper, Typography, Box
} from '@mui/material';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';

export default function OperationsChart({ history }) {
  const data = history.map(point => ({
    time: new Date(point.timestamp)
      .toLocaleTimeString(),
    reads: point.mongo?.readsPerSecond ?? null,
    writes: point.mongo?.writesPerSecond ?? null,
    commands: point.mongo?.commandsPerSecond ?? null
  }));

  return (
    <Paper sx={{
      p: 3,
      border: '1px solid #263B43'
    }}>
      <Typography variant="h6" fontWeight={700}>
        MongoDB Operations
      </Typography>

      <Typography
        color="text.secondary"
        variant="body2"
        sx={{ mb: 3 }}
      >
        Server-wide operations per second
      </Typography>

      <Box sx={{ width: '100%', height: 300 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient
                id="readsGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#00ED87"
                  stopOpacity={0.35}
                />
                <stop
                  offset="100%"
                  stopColor="#00ED87"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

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
                border: '1px solid #263B43',
                borderRadius: 12
              }}
            />

            <Legend/>

            <Area
              type="monotone"
              dataKey="reads"
              name="Reads/s"
              stroke="#00ED87"
              fill="url(#readsGradient)"
              connectNulls={false}
              isAnimationActive={false}
            />

            <Area
              type="monotone"
              dataKey="writes"
              name="Writes/s"
              stroke="#00A6FF"
              fill="transparent"
              connectNulls={false}
              isAnimationActive={false}
            />

            <Area
              type="monotone"
              dataKey="commands"
              name="Commands/s"
              stroke="#FFB020"
              fill="transparent"
              connectNulls={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
}
