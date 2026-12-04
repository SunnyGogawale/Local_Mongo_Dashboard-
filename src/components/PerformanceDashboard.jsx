
import React from 'react';
import {
  Box, Grid, Paper, Typography,
  Stack, Chip, Alert, Button
} from '@mui/material';

import MemoryIcon from '@mui/icons-material/Memory';
import StorageIcon from '@mui/icons-material/Storage';
import DnsIcon from '@mui/icons-material/Dns';
import HubIcon from '@mui/icons-material/Hub';
import RefreshIcon from '@mui/icons-material/Refresh';

import MetricGauge from './MetricGauge.jsx';
import OperationsChart from './OperationsChart.jsx';
import ConnectionsChart from './ConnectionsChart.jsx';
import AlertsPanel from './AlertsPanel.jsx';

import usePerformance from '../hooks/usePerformance.jsx';

function formatNumber(value) {
  return value == null
    ? 'N/A'
    : Number(value).toLocaleString();
}

function Stat({ title, value }) {
  return (
    <Paper sx={{
      p: 2.5,
      border: '1px solid #263B43'
    }}>
      <Typography
        variant="body2"
        color="text.secondary"
      >
        {title}
      </Typography>

      <Typography
        variant="h5"
        fontWeight={800}
        sx={{ mt: 1 }}
      >
        {formatNumber(value)}
      </Typography>
    </Paper>
  );
}

export default function PerformanceDashboard({
  serverId,
  role = 'viewer'
}) {
  const {
    latest,
    history,
    alerts,
    connected,
    error,
    refresh
  } = usePerformance(serverId);

  if (!serverId) {
    return (
      <Alert severity="info">
        Select a MongoDB server to view performance.
      </Alert>
    );
  }

  const host = latest?.host;
  const mongo = latest?.mongo;

  return (
    <Box>
      <Stack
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
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h5" fontWeight={800}>
            Performance Monitoring
          </Typography>

          <Typography color="text.secondary">
            Real-time MongoDB server telemetry
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Chip
            label={connected ? 'LIVE' : 'OFFLINE'}
            color={connected ? 'success' : 'error'}
            variant="outlined"
          />

          <Button
            variant="outlined"
            startIcon={<RefreshIcon/>}
            onClick={refresh}
          >
            Refresh
          </Button>
        </Stack>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!host && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Linux host metrics are unavailable for this
          server. Remote MongoDB hosts require a
          dedicated authenticated metrics agent.
        </Alert>
      )}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
          <MetricGauge
            title="CPU Usage"
            value={host?.cpu?.usagePercent}
            subtitle="Linux CPU utilization"
            icon={<MemoryIcon/>}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
          <MetricGauge
            title="RAM Usage"
            value={host?.memory?.usagePercent}
            subtitle="Linux memory utilization"
            icon={<DnsIcon/>}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
          <MetricGauge
            title="Disk Usage"
            value={host?.disk?.usagePercent}
            subtitle={host?.disk?.mount
              ? `Filesystem: ${host.disk.mount}`
              : 'Filesystem unavailable'}
            icon={<StorageIcon/>}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          {
            title: 'Reads / Second',
            value: mongo?.readsPerSecond
          },
          {
            title: 'Writes / Second',
            value: mongo?.writesPerSecond
          },
          {
            title: 'Commands / Second',
            value: mongo?.commandsPerSecond
          },
          {
            title: 'Current Connections',
            value: mongo?.connections?.current
          },
          {
            title: 'Available Connections',
            value: mongo?.connections?.available
          },
          {
            title: 'Pool Connections',
            value: mongo?.pool?.openConnections
          },
          {
            title: 'Checked Out',
            value: mongo?.pool?.checkedOutConnections
          },
          {
            title: 'Pool Checkout Failures',
            value: mongo?.pool?.checkoutFailures
          }
        ].map(item => (
          <Grid
            key={item.title}
            size={{ xs: 12, sm: 6, lg: 3 }}
          >
            <Stat {...item}/>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, xl: 6 }}>
          <OperationsChart history={history}/>
        </Grid>

        <Grid size={{ xs: 12, xl: 6 }}>
          <ConnectionsChart history={history}/>
        </Grid>
      </Grid>

      <AlertsPanel
        alerts={alerts.filter(a => a.status === 'active')}
        role={role}
        onRefresh={refresh}
      />

      {latest && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            display: 'block',
            mt: 2,
            textAlign: 'right'
          }}
        >
          Last sample: {
            new Date(latest.timestamp).toLocaleString()
          }
        </Typography>
      )}
    </Box>
  );
}
