import { Avatar } from '@mui/material';

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899'];

/** Initial-letter avatar with a colour that is stable for each username. */
export default function UserAvatar({ name = '?', username = '', size = 44, sx }) {
  const hash = [...username].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.45,
        fontWeight: 700,
        bgcolor: COLORS[hash % COLORS.length],
        color: '#fff',
        ...sx,
      }}
    >
      {name.trim().charAt(0).toUpperCase()}
    </Avatar>
  );
}
