
import React, { useEffect, useState } from 'react';
import {
  Box, Paper, Typography, Stack, Button,
  Table, TableBody, TableCell, TableHead,
  TableRow, Chip, Alert, CircularProgress
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import HistoryIcon from '@mui/icons-material/History';

import { explorerApi } from '../services/api.jsx';

export default function ConnectionHistory({ serverId }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');

    try {
      const response = await explorerApi.history(serverId);
      setEvents(response.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [serverId]);

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h5" fontWeight={800}>
            Connection History
          </Typography>
          <Typography color="text.secondary">
            MongoDB connection and management events
          </Typography>
        </Box>

        <Button
          startIcon={<RefreshIcon/>}
          variant="outlined"
          onClick={load}
        >
          Refresh
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{
        overflowX: 'auto',
        border: '1px solid #263B43'
      }}>
        {loading ? (
          <Box sx={{ p: 5, textAlign: 'center' }}>
            <CircularProgress/>
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Timestamp</TableCell>
                <TableCell>Server</TableCell>
                <TableCell>Action</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actor</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {events.map(event => (
                <TableRow key={event.id} hover>
                  <TableCell>
                    {new Date(
                      event.timestamp
                    ).toLocaleString()}
                  </TableCell>
                  <TableCell>{event.serverId}</TableCell>
                  <TableCell>{event.action}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={event.status}
                      color={event.status === 'SUCCESS'
                        ? 'success' : 'error'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{event.actor}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Paper>

      {!events.length && !loading && (
        <Alert severity="info" sx={{ mt: 2 }}>
          No connection history available.
        </Alert>
      )}
    </Box>
  );
}
