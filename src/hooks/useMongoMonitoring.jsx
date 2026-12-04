
import { useCallback, useEffect, useState } from 'react';
import {
  serverApi,
  createMonitoringSocket
} from '../services/api.jsx';

export default function useMongoMonitoring(enabled = true) {
  const [servers, setServers] = useState([]);
  const [timestamp, setTimestamp] = useState(null);
  const [live, setLive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!enabled) return;

    setLoading(true);

    try {
      const response = await serverApi.snapshot();
      setServers(response.data.servers || []);
      setTimestamp(response.data.timestamp);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    let active = true;
    const socket = createMonitoringSocket();

    socket.on('connect', () => {
      if (active) setLive(true);
    });

    socket.on('disconnect', () => {
      if (active) setLive(false);
    });

    socket.on('connect_error', err => {
      if (active) {
        setLive(false);
        setError(err.message);
      }
    });

    socket.on('monitor:snapshot', snapshot => {
      if (!active) return;

      setServers(snapshot.servers || []);
      setTimestamp(snapshot.timestamp);
      setError('');
    });

    refresh();

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [enabled, refresh]);

  return {
    servers,
    timestamp,
    live,
    loading,
    error,
    refresh
  };
}
