import { Chip, Stack } from '@mui/material';
import { FEED_VIEWS } from '../hooks/useFeed';

export default function FilterChips({ value, onChange }) {
  return (
    <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', py: 0.5, scrollbarWidth: 'none' }}>
      {FEED_VIEWS.map(({ key, label }) => {
        const selected = key === value;
        return (
          <Chip
            key={key}
            label={label}
            variant="outlined"
            color={selected ? 'primary' : 'default'}
            aria-pressed={selected}
            onClick={() => onChange(key)}
            sx={{ height: 40, borderRadius: 999, px: 0.5, fontWeight: 600, flexShrink: 0 }}
          />
        );
      })}
    </Stack>
  );
}
