
import React from 'react';
import {
  Card,
  CardActionArea,
  CardContent,
  Box,
  Typography,
  Stack,
  Divider
} from '@mui/material';
import { motion } from 'framer-motion';
import StorageIcon from '@mui/icons-material/Storage';
import MongoIcon from './MongoIcon.jsx';
import StatusIndicator from './StatusIndicator.jsx';

export function formatBytes(bytes) {
  if (bytes == null) return 'N/A';
  if (bytes === 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  return `${(bytes / 1024 ** i).toFixed(1)} ${units[i]}`;
}

export default function DatabaseCard({
  database,
  onClick
}) {
  const connected = database.status === 'Connected';

  return (
    <Card
      component={motion.div}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
      sx={{
        height: '100%',
        background: connected
          ? 'linear-gradient(135deg,#142B29,#14212B)'
          : '#14212B',
        '&:hover': {
          borderColor: '#00ED87',
          boxShadow: '0 12px 35px #00ED8715'
        }
      }}
    >
      <CardActionArea
        onClick={onClick}
        sx={{ height: '100%' }}
      >
        <CardContent sx={{ p: 2.5 }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            <MongoIcon
              size={40}
              active={connected}
            />
            <StatusIndicator
              status={database.status}
            />
          </Stack>

          <Typography
            variant="h6"
            sx={{ mt: 2, fontWeight: 700 }}
            noWrap
          >
            {database.name}
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
          >
            MongoDB Database
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Stack
            direction="row"
            justifyContent="space-between"
          >
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
              >
                Collections
              </Typography>
              <Typography variant="h6">
                {database.collections ?? 'N/A'}
              </Typography>
            </Box>

            <Box sx={{ textAlign: 'right' }}>
              <Typography
                variant="caption"
                color="text.secondary"
              >
                Storage
              </Typography>
              <Stack
                direction="row"
                alignItems="center"
                spacing={0.5}
              >
                <StorageIcon
                  fontSize="small"
                  color="primary"
                />
                <Typography variant="h6">
                  {formatBytes(database.storageBytes)}
                </Typography>
              </Stack>
            </Box>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
