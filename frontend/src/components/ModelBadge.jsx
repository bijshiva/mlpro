import React from 'react';

export default function ModelBadge({ name, variant = 'blue' }) {
  let colorClass = 'badge-blue';
  if (variant === 'green' || name === 'Resolved') {
    colorClass = 'badge-green';
  } else if (variant === 'red' || name === 'Flagged') {
    colorClass = 'badge-red';
  } else if (variant === 'amber' || variant === 'orange' || name === 'Investigating') {
    colorClass = 'badge-amber';
  } else if (variant === 'purple') {
    colorClass = 'badge-purple';
  }
  return <span className={`badge ${colorClass}`}>{name}</span>;
}
