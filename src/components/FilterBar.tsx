import React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import type { SelectChangeEvent } from '@mui/material/Select';

export interface FilterBarProps {
    header: React.ReactNode;
    typeFilter: string;
    statusFilter: string;
    searchQuery: string;
    typeOptions: string[];
    statusOptions: string[];
    addDisabled?: boolean;
    onTypeFilterChange: (value: string) => void;
    onStatusFilterChange: (value: string) => void;
    onSearchQueryChange: (value: string) => void;
    onResetFilters: () => void;
    onAddObject: React.MouseEventHandler<HTMLButtonElement>;
}

export default function FilterBar({
    header,
    typeFilter,
    statusFilter,
    searchQuery,
    typeOptions,
    statusOptions,
    addDisabled = false,
    onTypeFilterChange,
    onStatusFilterChange,
    onSearchQueryChange,
    onResetFilters,
    onAddObject,
}: FilterBarProps) {
    const handleType = (event: SelectChangeEvent) => {
        onTypeFilterChange(event.target.value);
    };

    const handleStatus = (event: SelectChangeEvent) => {
        onStatusFilterChange(event.target.value);
    };

    return (
        <Box className="filterBar">
            <Box className="filterBarHeader">
                {header}
                <Box className="filterBarControls">
                    <Box className="filterBarPrimaryFilters">
                        <FormControl size="small">
                            <InputLabel id="filter-type-label" shrink>
                                Type
                            </InputLabel>
                            <Select
                                labelId="filter-type-label"
                                label="Type"
                                value={typeFilter}
                                displayEmpty
                                onChange={handleType}
                            >
                                <MenuItem value="">All</MenuItem>
                                {typeOptions.map((type) => (
                                    <MenuItem key={type} value={type}>
                                        {type}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small">
                            <InputLabel id="filter-status-label" shrink>
                                Status
                            </InputLabel>
                            <Select
                                labelId="filter-status-label"
                                label="Status"
                                value={statusFilter}
                                displayEmpty
                                onChange={handleStatus}
                            >
                                <MenuItem value="">All</MenuItem>
                                {statusOptions.map((status) => (
                                    <MenuItem key={status} value={status}>
                                        {status}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>

                    <Box className="filterBarActions">
                        <TextField
                            size="small"
                            label="Search"
                            value={searchQuery}
                            onChange={(event) => onSearchQueryChange(event.target.value)}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon aria-hidden="true" />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />
                        <Button
                            onClick={onResetFilters}
                            disabled={!typeFilter && !statusFilter && !searchQuery}
                        >
                            Reset filters
                        </Button>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={onAddObject}
                            disabled={addDisabled}
                        >
                            Add object
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
