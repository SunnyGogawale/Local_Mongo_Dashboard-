
import React from 'react';
import {
  Drawer, Box, Typography, Stack,
  IconButton, Divider, Paper, Button
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import StorageIcon from '@mui/icons-material/Storage';
import FolderIcon from '@mui/icons-material/Folder';
import MongoIcon from './MongoIcon.jsx';
import StatusIndicator from './StatusIndicator.jsx';
import { formatBytes } from './DatabaseCard.jsx';

function Detail({ label, value }) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography
        variant="caption"
        color="text.secondary"
      >
        {label}
      </Typography>
      <Typography
        variant="body1"
        fontWeight={700}
        sx={{ mt: 0.5, overflowWrap: 'anywhere' }}
      >
        {value}
      </Typography>
    </Paper>
  );
}

export default function DatabaseDetailsDrawer({
  database,
  server,
  onClose
}) {
  const open = Boolean(database);

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 420 },
          p: 3,
          background: '#101D26'
        }
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
      >
        <Typography variant="h6" fontWeight={700}>
          Database Details
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon/>
        </IconButton>
      </Stack>

      {database && (
        <>
          <Box sx={{
            textAlign: 'center',
            py: 4
          }}>
            <MongoIcon
              size={75}
              active={database.status === 'Connected'}
            />
            <Typography
              variant="h5"
              fontWeight={800}
              sx={{ mt: 2 }}
            >
              {database.name}
            </Typography>
            <Box sx={{ mt: 1 }}>
              <StatusIndicator status={database.status}/>
            </Box>
          </Box>

          <Divider sx={{ mb: 3 }}/>

          <Stack spacing={2}>
            <Detail
              label="MongoDB Server"
              value={server?.name || 'Unknown'}
            />
            <Detail
              label="Database Name"
              value={database.name}
            />
            <Detail
              label="Database ID"
              value={database.id}
            />
            <Detail
              label="Collections"
              value={database.collections ?? 'Unavailable'}
            />
            <Detail
              label="Storage Usage"
              value={formatBytes(database.storageBytes)}
            />
            <Detail
              label="Connection Status"
              value={database.status}
            />
          </Stack>

          <Box sx={{ mt: 4 }}>
            <Typography
              variant="subtitle1"
              fontWeight={700}
              gutterBottom
            >
              Database Management
            </Typography>
            <Typography
              color="text.secondary"
              variant="body2"
            >
              Collection explorer, index management,
              and database operations will be enabled
              after their backend APIs are implemented.
            </Typography>
          </Box>

          <Button
            fullWidth
            variant="outlined"
            onClick={onClose}
            sx={{ mt: 3 }}
          >
            Close Details
          </Button>
        </>
      )}
    </Drawer>
  );
}
