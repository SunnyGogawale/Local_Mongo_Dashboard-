
import React, { useEffect, useState } from 'react';

import {
  Box, Drawer, AppBar, Toolbar, Typography,
  IconButton, List, ListItemButton,
  ListItemIcon, ListItemText, Divider,
  Stack, Paper, Grid, Chip, Select,
  MenuItem, FormControl, Button, Alert,
  TextField
} from '@mui/material';

import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import StorageIcon from '@mui/icons-material/Storage';
import HubIcon from '@mui/icons-material/Hub';
import DnsIcon from '@mui/icons-material/Dns';
import HistoryIcon from '@mui/icons-material/History';
import RefreshIcon from '@mui/icons-material/Refresh';
import LogoutIcon from '@mui/icons-material/Logout';

import MongoIcon from './components/MongoIcon.jsx';
import StatusIndicator from './components/StatusIndicator.jsx';
import ConnectionTopology from
  './components/ConnectionTopology.jsx';
import DatabaseCard from
  './components/DatabaseCard.jsx';
import DatabaseDetailsDrawer from
  './components/DatabaseDetailsDrawer.jsx';

import ServerManager from
  './components/ServerManager.jsx';
import DatabaseExplorer from
  './components/DatabaseExplorer.jsx';
import ConnectionHistory from
  './components/ConnectionHistory.jsx';

import useMongoMonitoring from
  './hooks/useMongoMonitoring.jsx';

import {
  getToken,
  setToken
} from './services/api.jsx';


import MemoryIcon from '@mui/icons-material/Memory';

import PerformanceDashboard from
  './components/PerformanceDashboard.jsx';

const WIDTH = 250;

const nav = [
  {name: 'Performance Monitoring',icon: <MemoryIcon/>},
  { name: 'Dashboard', icon: <DashboardIcon/> },
  { name: 'Connection Topology', icon: <HubIcon/> },
  { name: 'Server Management', icon: <DnsIcon/> },
  { name: 'Database Explorer', icon: <StorageIcon/> },
  { name: 'Connection History', icon: <HistoryIcon/> }
];

function decodeRole(token) {
  try {
    const payload = JSON.parse(
      atob(token.split('.')[1]
        .replace(/-/g, '+')
        .replace(/_/g, '/'))
    );

    return ['viewer', 'operator', 'admin']
      .includes(payload.role)
      ? payload.role
      : 'viewer';
  } catch {
    return 'viewer';
  }
}

function MetricCard({ label, value, icon }) {
  return (
    <Paper sx={{
      p: 2.5,
      border: '1px solid #263B43',
      background: 'linear-gradient(135deg,#172B30,#14212B)'
    }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
      >
        <Typography
          variant="body2"
          color="text.secondary"
        >
          {label}
        </Typography>
        <Box sx={{ color: '#00ED87' }}>
          {icon}
        </Box>
      </Stack>

      <Typography
        variant="h4"
        fontWeight={800}
        sx={{ mt: 2 }}
      >
        {value}
      </Typography>
    </Paper>
  );
}

export default function App() {
  const [token, setCurrentToken] = useState(getToken());
  const [tokenInput, setTokenInput] = useState('');
  const [page, setPage] = useState('Dashboard');
  const [serverId, setServerId] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedDatabase, setSelectedDatabase] =
    useState(null);

  const {
    servers,
    timestamp,
    live,
    loading,
    error,
    refresh
  } = useMongoMonitoring(Boolean(token));

  useEffect(() => {
    if (
      servers.length &&
      !servers.some(server => server.id === serverId)
    ) {
      setServerId(servers[0].id);
    }
  }, [servers, serverId]);

  const server = servers.find(s => s.id === serverId);
  const databases = server?.databases || [];
  const role = token ? decodeRole(token) : 'viewer';

  const connected = servers.filter(
    s => s.status === 'Connected'
  ).length;

  const totalDatabases = servers.reduce(
    (sum, s) => sum + (s.databases?.length || 0),
    0
  );

  function login() {
    const value = tokenInput.trim();
    if (!value) return;

    setToken(value);
    setCurrentToken(value);
    setTokenInput('');
  }

  function logout() {
    setToken(null);
    setCurrentToken(null);
    setPage('Dashboard');
    setSelectedDatabase(null);
  }

  if (!token) {
    return (
      <Box sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: 2
      }}>
        <Paper sx={{
          p: 4,
          width: '100%',
          maxWidth: 440,
          border: '1px solid #263B43'
        }}>
          <Stack spacing={3} alignItems="center">
            <MongoIcon size={75}/>

            <Typography variant="h4" fontWeight={800}>
              MongoPulse
            </Typography>

            <Typography
              textAlign="center"
              color="text.secondary"
            >
              Enter your local development access token.
            </Typography>

            <TextField
              label="Development JWT"
              type="password"
              fullWidth
              value={tokenInput}
              onChange={e => setTokenInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') login();
              }}
            />

            <Button
              variant="contained"
              fullWidth
              onClick={login}
              disabled={!tokenInput.trim()}
            >
              Continue
            </Button>

            <Typography
              variant="caption"
              color="text.secondary"
              textAlign="center"
            >
              Development-only access. A production
              login flow will be added in Phase 9.
            </Typography>
          </Stack>
        </Paper>
      </Box>
    );
  }

  const sidebar = (
    <Box sx={{
      height: '100%',
      background: '#101D26',
      position: 'relative'
    }}>
      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
        sx={{ p: 3 }}
      >
        <MongoIcon size={36}/>
        <Box>
          <Typography fontWeight={800} variant="h6">
            MongoPulse
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
          >
            Server Management
          </Typography>
        </Box>
      </Stack>

      <Divider/>

      <List sx={{ px: 1.5, mt: 2 }}>
        {nav.map(item => (
          <ListItemButton
            key={item.name}
            selected={page === item.name}
            onClick={() => {
              setPage(item.name);
              setMobileOpen(false);
            }}
            sx={{
              borderRadius: 2,
              mb: 1,
              '&.Mui-selected': {
                background: '#00ED8715',
                color: '#00ED87'
              }
            }}
          >
            <ListItemIcon sx={{
              minWidth: 42,
              color: page === item.name
                ? '#00ED87' : '#94A7B1'
            }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText primary={item.name}/>
          </ListItemButton>
        ))}
      </List>

      <Box sx={{
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20
      }}>
        <StatusIndicator
          status={live ? 'Connected' : 'Disconnected'}
        />
        <Typography
          variant="caption"
          color="text.secondary"
          display="block"
          sx={{ mt: 1 }}
        >
          Role: {role}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{
      display: 'flex',
      minHeight: '100vh'
    }}>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: WIDTH,
            borderRight: '1px solid #263B43'
          }
        }}
      >
        {sidebar}
      </Drawer>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{
          '& .MuiDrawer-paper': {
            width: WIDTH
          }
        }}
      >
        {sidebar}
      </Drawer>

      <Box sx={{
        flexGrow: 1,
        minWidth: 0
      }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            background: '#101D26EE',
            backdropFilter: 'blur(16px)',
            borderBottom: '1px solid #263B43'
          }}
        >
          <Toolbar sx={{ gap: 2 }}>
            <IconButton
              onClick={() => setMobileOpen(true)}
              sx={{ display: { md: 'none' } }}
            >
              <MenuIcon/>
            </IconButton>

            <Typography
              variant="h6"
              fontWeight={700}
              sx={{ flexGrow: 1 }}
            >
              {page}
            </Typography>

            <Chip
              size="small"
              label={live ? 'LIVE' : 'OFFLINE'}
              color={live ? 'success' : 'error'}
              variant="outlined"
            />

            <IconButton onClick={refresh}>
              <RefreshIcon/>
            </IconButton>

            <IconButton onClick={logout}>
              <LogoutIcon/>
            </IconButton>
          </Toolbar>
        </AppBar>

        <Box sx={{
          p: { xs: 2, sm: 3, lg: 4 },
          maxWidth: 1600,
          mx: 'auto'
        }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            spacing={2}
            sx={{ mb: 3 }}
          >
            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
              >
                MongoDB Infrastructure
              </Typography>
              <Typography color="text.secondary">
                Advanced server and database management
              </Typography>
            </Box>

            <FormControl
              size="small"
              sx={{ minWidth: 220 }}
            >
              <Select
                displayEmpty
                value={serverId}
                onChange={e => {
                  setServerId(e.target.value);
                  setSelectedDatabase(null);
                }}
              >
                {!servers.length && (
                  <MenuItem value="">
                    No Servers
                  </MenuItem>
                )}

                {servers.map(s => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          {error && (
            <Alert severity="warning" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {page === 'Dashboard' && (
            <>
              <Grid
                container
                spacing={2}
                sx={{ mb: 3 }}
              >
                {[
                  {
                    label: 'MongoDB Servers',
                    value: servers.length,
                    icon: <DnsIcon/>
                  },
                  {
                    label: 'Connected Servers',
                    value: connected,
                    icon: <HubIcon/>
                  },
                  {
                    label: 'Databases',
                    value: totalDatabases,
                    icon: <StorageIcon/>
                  },
                  {
                    label: 'Active Connections',
                    value: server?.metrics?.connections ?? 'N/A',
                    icon: <HubIcon/>
                  }
                ].map(metric => (
                  <Grid
                    key={metric.label}
                    size={{ xs: 12, sm: 6, lg: 3 }}
                  >
                    <MetricCard {...metric}/>
                  </Grid>
                ))}
              </Grid>

              {server && (
                <>
                  <ConnectionTopology
                    server={server}
                    onSelectDatabase={setSelectedDatabase}
                  />

                  <Typography
                    variant="h6"
                    fontWeight={700}
                    sx={{ mt: 4, mb: 2 }}
                  >
                    Connected Databases
                  </Typography>

                  <Grid container spacing={2}>
                    {databases.map(db => (
                      <Grid
                        key={db.id}
                        size={{
                          xs: 12,
                          sm: 6,
                          lg: 4
                        }}
                      >
                        <DatabaseCard
                          database={db}
                          onClick={() =>
                            setSelectedDatabase(db)
                          }
                        />
                      </Grid>
                    ))}
                  </Grid>
                </>
              )}
            </>
          )}

          {page === 'Performance Monitoring' && (
            <PerformanceDashboard
              serverId={serverId}
              role={role}
            />
          )}

          {page === 'Connection Topology' && server && (
            <ConnectionTopology
              server={server}
              onSelectDatabase={setSelectedDatabase}
            />
          )}

          {page === 'Server Management' && (
            <ServerManager
              servers={servers}
              role={role}
              onRefresh={refresh}
            />
          )}

          {page === 'Database Explorer' && (
            <DatabaseExplorer
              serverId={serverId}
            />
          )}

          {page === 'Connection History' && (
            <ConnectionHistory
              serverId={serverId}
            />
          )}

          {timestamp && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: 'block',
                mt: 3,
                textAlign: 'right'
              }}
            >
              Last updated: {
                new Date(timestamp).toLocaleString()
              }
            </Typography>
          )}
        </Box>
      </Box>

      <DatabaseDetailsDrawer
        database={selectedDatabase}
        server={server}
        onClose={() => setSelectedDatabase(null)}
      />
    </Box>
  );
}
