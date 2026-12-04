
import { useCallback, useEffect, useState } from 'react';

import {
  performanceApi,
  createMonitoringSocket
} from '../services/api.jsx';

export default function usePerformance(serverId) {
  const [history, setHistory] = useState([]);
  const [latest, setLatest] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!serverId) return;

    setLoading(true);

    try {
      const [historyResult, alertResult] =
        await Promise.all([
          performanceApi.history(serverId, 120),
          performanceApi.alerts(serverId)
        ]);

      const points = historyResult.data.points || [];

      setHistory(points);
      setLatest(points.at(-1) || null);
      setAlerts(alertResult.data);
      setError('');
    } catch (err) {
      setError(
        err.response?.data?.error || err.message
      );
    } finally {
      setLoading(false);
    }
  }, [serverId]);

  useEffect(() => {
    if (!serverId) return;

    let active = true;
    const socket = createMonitoringSocket();

    setHistory([]);
    setLatest(null);
    setAlerts([]);
    setConnected(false);

    socket.on('connect', () => {
      if (active) setConnected(true);
    });

    socket.on('disconnect', () => {
      if (active) setConnected(false);
    });

    socket.on('connect_error', err => {
      if (active) {
        setConnected(false);
        setError(err.message);
      }
    });

    socket.on('monitor:performance', payload => {
      if (!active) return;

      const point = payload.points?.find(
        p => p.serverId === serverId
      );

      if (!point) return;

      setLatest(point);

      setHistory(previous => {
        if (
          previous.at(-1)?.timestamp === point.timestamp
        ) {
          return previous;
        }

        return [...previous, point].slice(-720);
      });

      setAlerts(
        (payload.alerts || []).filter(
          a => a.serverId === serverId
        )
      );
    });

    refresh();

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [serverId, refresh]);

  return {
    history,
    latest,
    alerts,
    connected,
    error,
    loading,
    refresh
  };
}
