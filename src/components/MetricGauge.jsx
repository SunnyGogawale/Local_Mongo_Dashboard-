
import React from 'react';
import {
  Box, Paper, Typography, Stack,
  CircularProgress
} from '@mui/material';
import { motion } from 'framer-motion';

export default function MetricGauge({
  title,
  value,
  subtitle,
  icon
}) {
  const available = Number.isFinite(value);
  const percent = available
    ? Math.max(0, Math.min(100, value))
    : 0;

  const color = !available
    ? '#64748B'
    : percent >= 90
      ? '#FF5263'
      : percent >= 75
        ? '#FFB020'
        : '#00ED87';

  return (
    <Paper
      component={motion.div}
      whileHover={{ y: -4 }}
      sx={{
        p: 2.5,
        height: '100%',
        border: '1px solid #263B43',
        background: '#14212B'
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
      >
        <Typography
          fontWeight={700}
          color="text.secondary"
        >
          {title}
        </Typography>
        <Box sx={{ color }}>
          {icon}
        </Box>
      </Stack>

      <Box sx={{
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        my: 3
      }}>
        <CircularProgress
          variant="determinate"
          value={100}
          size={130}
          thickness={5}
          sx={{ color: '#263B43' }}
        />

        <CircularProgress
          variant="determinate"
          value={percent}
          size={130}
          thickness={5}
          sx={{
            color,
            position: 'absolute',
            filter: `drop-shadow(0 0 6px ${color}50)`
          }}
        />

        <Typography
          variant="h4"
          fontWeight={800}
          sx={{ position: 'absolute' }}
        >
          {available
            ? `${percent.toFixed(1)}%`
            : 'N/A'}
        </Typography>
      </Box>

      <Typography
        textAlign="center"
        variant="body2"
        color="text.secondary"
      >
        {subtitle}
      </Typography>
    </Paper>
  );
}
