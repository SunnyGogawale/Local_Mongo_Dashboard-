
import React from 'react';
import { Box, Chip } from '@mui/material';
import { motion } from 'framer-motion';

const colors = {
  Connected: '#00ED87',
  Disconnected: '#FF5263',
  Error: '#FF5263',
  Warning: '#FFB020'
};

export default function StatusIndicator({
  status = 'Disconnected',
  showLabel = true
}) {
  const color = colors[status] || colors.Warning;
  const active = status === 'Connected';

  return (
    <Box sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 1
    }}>
      <Box sx={{
        width: 10,
        height: 10,
        position: 'relative'
      }}>
        {active && (
          <Box
            component={motion.span}
            animate={{
              scale: [1, 2.3],
              opacity: [0.7, 0]
            }}
            transition={{
              duration: 1.8,
              repeat: Infinity
            }}
            sx={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background: color
            }}
          />
        )}
        <Box sx={{
          position: 'absolute',
          inset: 1,
          borderRadius: '50%',
          background: color,
          boxShadow: `0 0 10px ${color}`
        }}/>
      </Box>

      {showLabel && (
        <Chip
          label={status}
          size="small"
          sx={{
            color,
            fontWeight: 700,
            background: `${color}15`,
            border: `1px solid ${color}35`
          }}
        />
      )}
    </Box>
  );
}
