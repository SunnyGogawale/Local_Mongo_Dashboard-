
import React, { useState } from 'react';
import {
  Box, Stack, Typography, Button, Card,
  CardContent, Grid, IconButton, Dialog,
  DialogTitle, DialogContent, DialogActions,
  TextField, Alert, Tooltip, CircularProgress
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import StorageIcon from '@mui/icons-material/Storage';

import StatusIndicator from './StatusIndicator.jsx';
import { serverApi } from '../services/api.jsx';

const emptyForm = { name: '', uri: '' };

export default function ServerManager({
  servers = [],
  role = 'viewer',
  onRefresh
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const admin = role === 'admin';
  const operator = admin || role === 'operator';

  function startAdd() {
    setEditing(null);
    setForm(emptyForm);
    setError('');
    setOpen(true);
  }

  function startEdit(server) {
    setEditing(server.id);
    setForm({ name: server.name, uri: '' });
    setError('');
    setOpen(true);
  }

  async function save() {
    setBusy(true);
    setError('');

    try {
      if (editing) {
        const changes = { name: form.name };

        if (form.uri.trim()) {
          changes.uri = form.uri.trim();
        }

        await serverApi.update(editing, changes);
      } else {
        await serverApi.add(form);
      }

      setOpen(false);
      await onRefresh();
    } catch (err) {
      setError(
        err.response?.data?.error || err.message
      );
    } finally {
      setBusy(false);
    }
  }

  async function execute() {
    if (!confirm) return;

    setBusy(true);
    setError('');

    try {
      if (confirm.action === 'connect') {
        await serverApi.connect(confirm.id);
      } else if (confirm.action === 'disconnect') {
        await serverApi.disconnect(confirm.id);
      } else if (confirm.action === 'remove') {
        await serverApi.remove(confirm.id);
      }

      setConfirm(null);
      await onRefresh();
    } catch (err) {
      setError(
        err.response?.data?.error || err.message
      );
      setConfirm(null);
    } finally {
      setBusy(false);
    }
  }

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
            MongoDB Servers
          </Typography>
          <Typography color="text.secondary">
            Manage monitored MongoDB connections
          </Typography>
        </Box>

        {admin && (
          <Button
            variant="contained"
            startIcon={<AddIcon/>}
            onClick={startAdd}
          >
            Add Server
          </Button>
        )}
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2}>
        {servers.map(server => (
          <Grid
            key={server.id}
            size={{ xs: 12, md: 6, xl: 4 }}
          >
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <StorageIcon
                    color="primary"
                    fontSize="large"
                  />
                  <StatusIndicator
                    status={server.status}
                  />
                </Stack>

                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{ mt: 2 }}
                >
                  {server.name}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  ID: {server.id}
                </Typography>

                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ mt: 3 }}
                >
                  {operator && (
                    <>
                      <Tooltip title="Connect monitoring client">
                        <span>
                          <IconButton
                            color="success"
                            disabled={busy}
                            onClick={() => setConfirm({
                              id: server.id,
                              action: 'connect'
                            })}
                          >
                            <LinkIcon/>
                          </IconButton>
                        </span>
                      </Tooltip>

                      <Tooltip title="Disconnect monitoring client">
                        <span>
                          <IconButton
                            color="warning"
                            disabled={busy}
                            onClick={() => setConfirm({
                              id: server.id,
                              action: 'disconnect'
                            })}
                          >
                            <LinkOffIcon/>
                          </IconButton>
                        </span>
                      </Tooltip>
                    </>
                  )}

                  {admin && (
                    <>
                      <IconButton
                        onClick={() => startEdit(server)}
                      >
                        <EditIcon/>
                      </IconButton>

                      <IconButton
                        color="error"
                        onClick={() => setConfirm({
                          id: server.id,
                          action: 'remove'
                        })}
                      >
                        <DeleteIcon/>
                      </IconButton>
                    </>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog
        open={open}
        onClose={() => !busy && setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editing ? 'Edit MongoDB Server' : 'Add MongoDB Server'}
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Server Name"
              value={form.name}
              onChange={e => setForm({
                ...form,
                name: e.target.value
              })}
              fullWidth
            />

            <TextField
              label="MongoDB Connection URI"
              type="password"
              value={form.uri}
              onChange={e => setForm({
                ...form,
                uri: e.target.value
              })}
              placeholder="mongodb://127.0.0.1:27017"
              helperText={editing
                ? 'Leave blank to keep the existing URI'
                : 'Use a dedicated monitoring account'}
              fullWidth
            />

            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setOpen(false)}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={save}
            disabled={busy || !form.name.trim() ||
              (!editing && !form.uri.trim())}
          >
            {busy ? <CircularProgress size={20}/> : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(confirm)}
        onClose={() => !busy && setConfirm(null)}
      >
        <DialogTitle>Confirm Operation</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to {confirm?.action}
            {' '}this MongoDB monitoring connection?
          </Typography>
          {confirm?.action === 'remove' && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              This removes the server from MongoPulse.
              It does not delete the MongoDB database.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirm(null)}>
            Cancel
          </Button>
          <Button
            color={confirm?.action === 'remove'
              ? 'error' : 'primary'}
            variant="contained"
            disabled={busy}
            onClick={execute}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
