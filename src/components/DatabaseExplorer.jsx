
import React, { useEffect, useState } from 'react';
import {
  Box, Paper, Stack, Typography, Button,
  List, ListItemButton, ListItemIcon,
  ListItemText, Divider, Tabs, Tab,
  CircularProgress, Alert, Chip,
  Table, TableHead, TableRow, TableCell,
  TableBody, Pagination, TextField
} from '@mui/material';

import StorageIcon from '@mui/icons-material/Storage';
import FolderIcon from '@mui/icons-material/Folder';
import DescriptionIcon from '@mui/icons-material/Description';
import KeyIcon from '@mui/icons-material/Key';
import RefreshIcon from '@mui/icons-material/Refresh';

import { explorerApi } from '../services/api.jsx';

function JsonView({ value }) {
  return (
    <Box
      component="pre"
      sx={{
        m: 0,
        p: 2,
        fontSize: 12,
        lineHeight: 1.7,
        fontFamily: 'monospace',
        overflow: 'auto',
        maxHeight: 540,
        background: '#09131B',
        color: '#A6F5CB',
        borderRadius: 2,
        whiteSpace: 'pre-wrap',
        overflowWrap: 'anywhere'
      }}
    >
      {JSON.stringify(value, null, 2)}
    </Box>
  );
}

export default function DatabaseExplorer({ serverId }) {
  const [databases, setDatabases] = useState([]);
  const [collections, setCollections] = useState([]);
  const [database, setDatabase] = useState('');
  const [collection, setCollection] = useState('');
  const [tab, setTab] = useState(0);
  const [page, setPage] = useState(1);
  const [documents, setDocuments] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [indexes, setIndexes] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedDocument, setSelectedDocument] =
    useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDatabase('');
    setCollection('');
    setDatabases([]);
    setCollections([]);
    setDocuments([]);
    setIndexes([]);
    setStats(null);
    setSelectedDocument(null);

    if (!serverId) return;

    let active = true;

    explorerApi.databases(serverId)
      .then(({ data }) => {
        if (active) setDatabases(data);
      })
      .catch(err => {
        if (active) {
          setError(err.response?.data?.error || err.message);
        }
      });

    return () => { active = false; };
  }, [serverId]);

  useEffect(() => {
    setCollections([]);
    setCollection('');
    setSelectedDocument(null);

    if (!serverId || !database) return;

    let active = true;

    explorerApi.collections(serverId, database)
      .then(({ data }) => {
        if (active) setCollections(data);
      })
      .catch(err => {
        if (active) {
          setError(err.response?.data?.error || err.message);
        }
      });

    return () => { active = false; };
  }, [serverId, database]);

  useEffect(() => {
    if (!serverId || !database || !collection) return;

    let active = true;
    setLoading(true);
    setError('');

    const request = tab === 0
      ? explorerApi.documents(
          serverId, database, collection, page, 20
        )
      : tab === 1
        ? explorerApi.indexes(
            serverId, database, collection
          )
        : explorerApi.stats(
            serverId, database, collection
          );

    request.then(({ data }) => {
      if (!active) return;

      if (tab === 0) {
        setDocuments(data.documents);
        setHasMore(data.hasMore);
      } else if (tab === 1) {
        setIndexes(data);
      } else {
        setStats(data);
      }
    }).catch(err => {
      if (active) {
        setError(err.response?.data?.error || err.message);
      }
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => { active = false; };
  }, [serverId, database, collection, tab, page]);

  function selectDatabase(name) {
    setDatabase(name);
    setCollection('');
    setPage(1);
    setTab(0);
    setSelectedDocument(null);
  }

  function selectCollection(name) {
    setCollection(name);
    setPage(1);
    setTab(0);
    setSelectedDocument(null);
  }

  return (
    <Box>
      <Typography variant="h5" fontWeight={800}>
        Database Explorer
      </Typography>
      <Typography
        color="text.secondary"
        sx={{ mb: 3 }}
      >
        Browse databases, collections, documents and indexes
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!serverId && (
        <Alert severity="info">
          Select a MongoDB server to begin exploring.
        </Alert>
      )}

      <Box sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          md: '270px minmax(0,1fr)'
        },
        gap: 2
      }}>
        <Paper sx={{
          p: 2,
          border: '1px solid #263B43'
        }}>
          <Typography fontWeight={700} sx={{ mb: 2 }}>
            Database Tree
          </Typography>

          <List dense>
            {databases.map(db => (
              <React.Fragment key={db.name}>
                <ListItemButton
                  selected={database === db.name}
                  onClick={() => selectDatabase(db.name)}
                  sx={{ borderRadius: 2 }}
                >
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <StorageIcon color="primary"/>
                  </ListItemIcon>
                  <ListItemText
                    primary={db.name}
                    secondary={db.empty ? 'Empty' : ''}
                  />
                </ListItemButton>

                {database === db.name &&
                  collections.map(col => (
                    <ListItemButton
                      key={col.name}
                      selected={collection === col.name}
                      onClick={() =>
                        selectCollection(col.name)
                      }
                      sx={{
                        pl: 4,
                        borderRadius: 2
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <FolderIcon
                          fontSize="small"
                          color="action"
                        />
                      </ListItemIcon>
                      <ListItemText
                        primary={col.name}
                        primaryTypographyProps={{
                          noWrap: true,
                          fontSize: 13
                        }}
                      />
                    </ListItemButton>
                  ))}
              </React.Fragment>
            ))}
          </List>
        </Paper>

        <Paper sx={{
          p: 2.5,
          minHeight: 500,
          minWidth: 0,
          border: '1px solid #263B43'
        }}>
          {!collection ? (
            <Stack
              alignItems="center"
              justifyContent="center"
              spacing={2}
              sx={{ height: 400 }}
            >
              <StorageIcon
                sx={{
                  fontSize: 64,
                  color: '#00ED87'
                }}
              />
              <Typography variant="h6">
                Select a Collection
              </Typography>
              <Typography color="text.secondary">
                Choose a database and collection from the tree.
              </Typography>
            </Stack>
          ) : (
            <>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'start', sm: 'center' }}
                spacing={1}
              >
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    {collection}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    {database} / {collection}
                  </Typography>
                </Box>

                <Chip
                  color="success"
                  variant="outlined"
                  label="Read-only Explorer"
                />
              </Stack>

              <Tabs
                value={tab}
                onChange={(_, value) => {
                  setTab(value);
                  setPage(1);
                  setSelectedDocument(null);
                }}
                sx={{ mt: 2, mb: 2 }}
                variant="scrollable"
              >
                <Tab
                  icon={<DescriptionIcon/>}
                  iconPosition="start"
                  label="Documents"
                />
                <Tab
                  icon={<KeyIcon/>}
                  iconPosition="start"
                  label="Indexes"
                />
                <Tab label="Statistics"/>
              </Tabs>

              <Divider sx={{ mb: 2 }}/>

              {loading ? (
                <Box sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  py: 6
                }}>
                  <CircularProgress/>
                </Box>
              ) : (
                <>
                  {tab === 0 && (
                    <Stack spacing={2}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Page {page} · Up to 20 documents
                      </Typography>

                      {documents.map((doc, index) => (
                        <Paper
                          key={`${page}-${index}`}
                          variant="outlined"
                          sx={{ overflow: 'hidden' }}
                        >
                          <Button
                            fullWidth
                            onClick={() =>
                              setSelectedDocument(
                                selectedDocument === index
                                  ? null : index
                              )
                            }
                            sx={{
                              justifyContent: 'flex-start',
                              p: 1.5,
                              textTransform: 'none'
                            }}
                          >
                            Document {((page - 1) * 20) + index + 1}
                            {' · '}
                            {String(doc._id || 'No ID')}
                          </Button>

                          {selectedDocument === index && (
                            <JsonView value={doc}/>
                          )}
                        </Paper>
                      ))}

                      {!documents.length && (
                        <Alert severity="info">
                          No documents found.
                        </Alert>
                      )}

                      <Stack
                        direction="row"
                        spacing={2}
                        alignItems="center"
                        justifyContent="flex-end"
                      >
                        <Button
                          disabled={page === 1}
                          onClick={() =>
                            setPage(p => Math.max(1, p - 1))
                          }
                        >
                          Previous
                        </Button>

                        <Typography>
                          Page {page}
                        </Typography>

                        <Button
                          disabled={!hasMore}
                          onClick={() => setPage(p => p + 1)}
                        >
                          Next
                        </Button>
                      </Stack>
                    </Stack>
                  )}

                  {tab === 1 && (
                    <Box sx={{ overflowX: 'auto' }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Name</TableCell>
                            <TableCell>Keys</TableCell>
                            <TableCell>Unique</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {indexes.map(index => (
                            <TableRow key={index.name}>
                              <TableCell>
                                {index.name}
                              </TableCell>
                              <TableCell>
                                <Box
                                  component="code"
                                  sx={{ fontSize: 12 }}
                                >
                                  {JSON.stringify(index.key)}
                                </Box>
                              </TableCell>
                              <TableCell>
                                {index.unique ? 'Yes' : 'No'}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </Box>
                  )}

                  {tab === 2 && stats && (
                    <Stack spacing={2}>
                      <Paper variant="outlined" sx={{ p: 2 }}>
                        <Typography color="text.secondary">
                          Estimated Documents
                        </Typography>
                        <Typography variant="h4">
                          {stats.estimatedDocuments?.toLocaleString()}
                        </Typography>
                      </Paper>

                      <Paper variant="outlined" sx={{ p: 2 }}>
                        <Typography color="text.secondary">
                          Total Indexes
                        </Typography>
                        <Typography variant="h4">
                          {stats.indexes}
                        </Typography>
                      </Paper>
                    </Stack>
                  )}
                </>
              )}
            </>
          )}
        </Paper>
      </Box>
    </Box>
  );
}
