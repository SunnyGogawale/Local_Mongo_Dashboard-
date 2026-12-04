
import React, { useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  Stack,
  Button,
  Tooltip
} from '@mui/material';
import { motion } from 'framer-motion';
import HubIcon from '@mui/icons-material/Hub';
import MongoIcon from './MongoIcon.jsx';
import StatusIndicator from './StatusIndicator.jsx';

const W = 900;
const H = 480;
const CENTER = { x: 450, y: 240 };

function getPositions(count) {
  const radiusX = 325;
  const radiusY = 170;

  return Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + i * 2 * Math.PI / count;

    return {
      x: CENTER.x + Math.cos(angle) * radiusX,
      y: CENTER.y + Math.sin(angle) * radiusY
    };
  });
}

export default function ConnectionTopology({
  server,
  onSelectDatabase
}) {
  const databases = server?.databases || [];

  const positions = useMemo(
    () => getPositions(databases.length),
    [databases.length]
  );

  if (!server) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        Select a MongoDB server.
      </Paper>
    );
  }

  return (
    <Paper sx={{
      p: 2,
      border: '1px solid #263B43',
      overflow: 'hidden',
      background: 'radial-gradient(circle at center,#12342F,#09131B 70%)'
    }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 1 }}
      >
        <Box>
          <Typography variant="h6" fontWeight={700}>
            Live Connection Topology
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
          >
            {server.name} · {databases.length} databases
          </Typography>
        </Box>
        <StatusIndicator status={server.status}/>
      </Stack>

      <Box sx={{
        overflowX: 'auto',
        width: '100%'
      }}>
        <Box sx={{
          position: 'relative',
          width: W,
          height: H,
          mx: 'auto'
        }}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width={W}
            height={H}
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0
            }}
          >
            <defs>
              <linearGradient
                id="mongoLine"
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <stop offset="0%" stopColor="#00ED87"/>
                <stop offset="100%" stopColor="#00A6B5"/>
              </linearGradient>
            </defs>

            {databases.map((db, index) => {
              const p = positions[index];
              const active = db.status === 'Connected';

              const path = `M ${CENTER.x} ${CENTER.y}
                Q ${(CENTER.x + p.x) / 2} ${CENTER.y}
                ${p.x} ${p.y}`;

              return (
                <g key={db.id}>
                  <path
                    d={path}
                    fill="none"
                    stroke={active ? 'url(#mongoLine)' : '#FF5263'}
                    strokeWidth="2"
                    strokeOpacity=".55"
                    strokeDasharray={active ? 'none' : '6 6'}
                  />

                  {active && (
                    <circle
                      r="4"
                      fill="#00ED87"
                      style={{
                        filter: 'drop-shadow(0 0 7px #00ED87)'
                      }}
                    >
                      <animateMotion
                        dur={`${2.2 + index * 0.3}s`}
                        repeatCount="indefinite"
                        path={path}
                      />
                    </circle>
                  )}
                </g>
              );
            })}
          </svg>

          <Box
            component={motion.div}
            animate={{
              boxShadow: [
                '0 0 15px #00ED8733',
                '0 0 45px #00ED8766',
                '0 0 15px #00ED8733'
              ]
            }}
            transition={{
              duration: 3,
              repeat: Infinity
            }}
            sx={{
              position: 'absolute',
              left: CENTER.x,
              top: CENTER.y,
              transform: 'translate(-50%,-50%)',
              width: 150,
              height: 150,
              borderRadius: '50%',
              background: '#102B28',
              border: '2px solid #00ED87',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 0.5,
              zIndex: 2
            }}
          >
            <HubIcon color="primary" fontSize="large"/>
            <Typography fontWeight={700} fontSize={13}>
              {server.name}
            </Typography>
            <StatusIndicator
              status={server.status}
              showLabel={false}
            />
          </Box>

          {databases.map((db, index) => {
            const p = positions[index];
            const active = db.status === 'Connected';

            return (
              <Tooltip
                key={db.id}
                title={`Open ${db.name}`}
              >
                <Button
                  onClick={() => onSelectDatabase(db)}
                  sx={{
                    position: 'absolute',
                    left: p.x,
                    top: p.y,
                    transform: 'translate(-50%,-50%)',
                    width: 116,
                    height: 100,
                    minWidth: 0,
                    borderRadius: 3,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.5,
                    color: '#EEF8F6',
                    background: '#14212BEF',
                    border: `1px solid ${
                      active ? '#00ED8766' : '#FF526366'
                    }`,
                    '&:hover': {
                      background: '#1C3934',
                      borderColor: '#00ED87'
                    }
                  }}
                >
                  <MongoIcon
                    size={32}
                    active={active}
                  />
                  <Typography
                    fontSize={11}
                    fontWeight={700}
                    noWrap
                    sx={{ maxWidth: 100 }}
                  >
                    {db.name}
                  </Typography>
                  <StatusIndicator
                    status={db.status}
                    showLabel={false}
                  />
                </Button>
              </Tooltip>
            );
          })}
        </Box>
      </Box>
    </Paper>
  );
}
