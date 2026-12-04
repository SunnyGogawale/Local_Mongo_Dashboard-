
import React from 'react';
import { motion } from 'framer-motion';

export default function MongoIcon({
  size = 42,
  active = true
}) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="MongoDB database"
      animate={active ? {
        filter: [
          'drop-shadow(0 0 2px #00ED87)',
          'drop-shadow(0 0 12px #00ED87)',
          'drop-shadow(0 0 2px #00ED87)'
        ],
        y: [0, -3, 0]
      } : {
        filter: 'grayscale(1)',
        y: 0
      }}
      transition={{
        duration: 3,
        repeat: active ? Infinity : 0,
        ease: 'easeInOut'
      }}
    >
      <ellipse
        cx="24"
        cy="42"
        rx="13"
        ry="3"
        fill="#00ED87"
        opacity=".12"
      />
      <path
        d="M24 3C17 13 12 23 12 30a12 12 0 0024 0C36 23 31 13 24 3Z"
        fill={active ? '#00ED87' : '#687781'}
      />
      <path
        d="M24 10V44"
        stroke="#064D35"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}
