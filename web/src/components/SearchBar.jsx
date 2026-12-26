import { useState } from 'react';
import { IconButton, InputBase, Paper, Stack } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';

export default function SearchBar({ initialValue = '', onSearch }) {
  const [value, setValue] = useState(initialValue);

  const submit = (event) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  const clear = () => {
    setValue('');
    onSearch('');
  };

  return (
    <Stack component="form" direction="row" spacing={1.5} onSubmit={submit} role="search">
      <Paper variant="outlined" sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', px: 2, borderRadius: 4 }}>
        <InputBase
          fullWidth
          placeholder="Search users, posts..."
          value={value}
          onChange={(event) => setValue(event.target.value)}
          slotProps={{ input: { 'aria-label': 'Search users and posts', maxLength: 100 } }}
        />
        {value && (
          <IconButton size="small" onClick={clear} aria-label="Clear search">
            <CloseIcon fontSize="small" />
          </IconButton>
        )}
      </Paper>
      <IconButton
        type="submit"
        color="primary"
        aria-label="Search"
        sx={{ border: 1, borderColor: 'primary.main', width: 48, height: 48 }}
      >
        <SearchIcon />
      </IconButton>
    </Stack>
  );
}
