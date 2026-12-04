
import React, { useState } from 'react';
import {
  Paper, Stack, Typography, Button,
  Chip, Alert, Divider
} from '@mui/material';

import WarningAmberIcon from
  '@mui/icons-material/WarningAmber';

import { performanceApi } from '../services/api.jsx';

export default function AlertsPanel({
  alerts,
  role,
  onRefresh
}) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const canAcknowledge =
    role === 'admin' || role === 'operator';

  async function acknowledge(id) {
    setBusy(id);
    setError('');

    try {
      await performanceApi.acknowledge(id);
      await onRefresh();
    } catch (err) {
      setError(
        err.response?.data?.error || err.message
      );
    } finally {
      setBusy('');
    }
  }

  return (
    <Paper sx={{
      p: 3,
      border: '1px solid #263B43'
    }}>
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{ mb: 2 }}
      >
        <WarningAmberIcon color="warning"/>
        <Typography variant="h6" fontWeight={700}>
          Active Alerts
        </Typography>
        <Chip
          size="small"
          label={alerts.length}
          color={alerts.length ? 'warning' : 'success'}
        />
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!alerts.length && (
        <Alert severity="success">
          No active alerts detected.
        </Alert>
      )}

      <Stack divider={<Divider/>} spacing={2}>
        {alerts.map(alert => (
          <Stack
            key={alert.id}
            direction={{
              xs: 'column',
              sm: 'row'
            }}
            justifyContent="space-between"
            alignItems={{
              xs: 'flex-start',
              sm: 'center'
            }}
            spacing={2}
          >
            <Stack spacing={0.5}>
              <Typography fontWeight={700}>
                {alert.type.replaceAll('_', ' ')}
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
              >
                Value: {String(alert.value)}
                {' · '}
                Threshold: {String(alert.threshold)}
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
              >
                {new Date(
                  alert.createdAt
                ).toLocaleString()}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1}>
              <Chip
                size="small"
                color={alert.severity === 'critical'
                  ? 'error' : 'warning'}
                label={alert.severity}
              />

              {canAcknowledge && (
                <Button
                  size="small"
                  variant="outlined"
                  disabled={alert.acknowledged ||
                    busy === alert.id}
                  onClick={() => acknowledge(alert.id)}
                >
                  {alert.acknowledged
                    ? 'Acknowledged'
                    : 'Acknowledge'}
                </Button>
              )}
            </Stack>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}
