import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { createManagedObject, fetchObjects } from '../api/objects';
import type { CreateManagedObjectRequest } from '../api/objects';
import packageJson from '../../package.json';
import programCaption from '../assets/program-caption.png';
import type { ManagedObject } from '../types';
import AddObjectDialog from './AddObjectDialog';
import FilterBar from './FilterBar';
import ObjectDetails from './ObjectDetails';
import ObjectList from './ObjectList';

export default function ObjectsManager() {
    const [objects, setObjects] = useState<ManagedObject[]>([]);
    const [typeFilter, setTypeFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedId, setSelectedId] = useState<string | undefined>();
    const [activeTab, setActiveTab] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [addObjectOpen, setAddObjectOpen] = useState(false);
    const [hasLoaded, setHasLoaded] = useState(false);
    const [mobileDetails, setMobileDetails] = useState(false);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const headingRef = useRef<HTMLHeadingElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const focusTarget = useRef<'details' | 'list' | null>(null);

    const loadObjects = useCallback(async (signal?: AbortSignal) => {
        setLoading(true);
        setError(null);
        try {
            const loaded = await fetchObjects(signal);
            setObjects(loaded);
            setHasLoaded(true);
            setSelectedId((current) =>
                current && loaded.some((object) => object.id === current)
                    ? current
                    : loaded[0]?.id,
            );
        } catch (cause) {
            if (signal?.aborted) return;
            const message =
                cause instanceof Error ? cause.message : 'Failed to load objects';
            setError(message);
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!isMobile || loading) return;
        if (mobileDetails && focusTarget.current === 'details') {
            headingRef.current?.focus();
            focusTarget.current = null;
        } else if (!mobileDetails && focusTarget.current === 'list') {
            const rows = listRef.current?.querySelectorAll<HTMLElement>('[data-object-id]');
            const selectedRow = Array.from(rows ?? []).find(
                (row) => row.dataset.objectId === selectedId,
            );
            (selectedRow ?? listRef.current)?.focus();
            focusTarget.current = null;
        }
    }, [isMobile, mobileDetails, loading, selectedId]);

    useEffect(() => {
        const controller = new AbortController();
        void loadObjects(controller.signal);
        return () => controller.abort();
    }, [loadObjects]);

    const typeOptions = useMemo(
        () => uniqueValues(objects.map((object) => object.type)),
        [objects],
    );
    const statusOptions = useMemo(
        () => uniqueValues(objects.map((object) => object.status)),
        [objects],
    );

    const filteredObjects = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return objects.filter((object) => {
            if (typeFilter && object.type !== typeFilter) return false;
            if (statusFilter && object.status !== statusFilter) return false;
            if (query && !object.name.toLowerCase().includes(query)) return false;
            return true;
        });
    }, [objects, typeFilter, statusFilter, searchQuery]);

    const selectedObject = objects.find((object) => object.id === selectedId);

    const handleCreateObject = async (body: CreateManagedObjectRequest) => {
        const created = await createManagedObject(body);
        setObjects((current) => [...current, created]);
        setTypeFilter('');
        setStatusFilter('');
        setSearchQuery('');
        setSelectedId(created.id);
        setActiveTab(0);
        setError(null);
        if (isMobile) {
            focusTarget.current = 'details';
            setMobileDetails(true);
        }
    };
    const handleOpenAddObject: React.MouseEventHandler<HTMLButtonElement> = () => {
        setAddObjectOpen(true);
    };

    return (
        <Box sx={{ p: { xs: 2, md: 3 } }}>
            <FilterBar
                header={
                    <Box className="filterBarHeading">
                        <img
                            src={programCaption}
                            alt="Loading Process"
                            style={{
                                display: 'block',
                                maxWidth: '100%',
                                height: '56px',
                            }}
                        />
                        <span className="appVersion">v{packageJson.version}</span>
                    </Box>
                }
                typeFilter={typeFilter}
                statusFilter={statusFilter}
                searchQuery={searchQuery}
                typeOptions={typeOptions}
                statusOptions={statusOptions}
                addDisabled={loading || !hasLoaded}
                onTypeFilterChange={setTypeFilter}
                onStatusFilterChange={setStatusFilter}
                onSearchQueryChange={setSearchQuery}
                onResetFilters={() => {
                    setTypeFilter('');
                    setStatusFilter('');
                    setSearchQuery('');
                }}
                onAddObject={handleOpenAddObject}
            />
            <AddObjectDialog
                open={addObjectOpen}
                onClose={() => setAddObjectOpen(false)}
                onSubmit={handleCreateObject}
            />
            {error ? (
                <Alert
                    severity="error"
                    sx={{ mb: 2 }}
                    action={
                        <Button color="inherit" size="small" onClick={() => void loadObjects()}>
                            Retry
                        </Button>
                    }
                >
                    Could not load objects from GET /v1/objects. {error}
                    {hasLoaded ? ' Displayed data may be out of date.' : null}
                </Alert>
            ) : null}
            {loading ? (
                <Grid container spacing={2} role="status" aria-label="Loading objects" aria-busy="true">
                    <Grid size={{ xs: 12, md: 4 }}><Skeleton variant="rounded" height={260} /></Grid>
                    <Grid size={{ xs: 12, md: 8 }}><Skeleton variant="rounded" height={260} /></Grid>
                </Grid>
            ) : hasLoaded ? (
                <Grid container spacing={2}>
                    {!isMobile || !mobileDetails ? (
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Box ref={listRef} tabIndex={-1}>
                                <ObjectList
                                    objects={filteredObjects}
                                    hasObjects={objects.length > 0}
                                    selectedId={selectedId}
                                    onSelectObject={(object) => {
                                        setSelectedId(object.id);
                                        setActiveTab(0);
                                        if (isMobile) {
                                            focusTarget.current = 'details';
                                            setMobileDetails(true);
                                        }
                                    }}
                                />
                            </Box>
                        </Grid>
                    ) : null}
                    {!isMobile || mobileDetails ? (
                        <Grid size={{ xs: 12, md: 8 }}>
                            {isMobile ? (
                                <Button onClick={() => {
                                    focusTarget.current = 'list';
                                    setMobileDetails(false);
                                }}>
                                    Back to objects
                                </Button>
                            ) : null}
                            <ObjectDetails
                                headingRef={headingRef}
                                selectedObject={selectedObject}
                                activeTab={activeTab}
                                onTabChange={setActiveTab}
                            />
                        </Grid>
                    ) : null}
                </Grid>
            ) : null}
        </Box>
    );
}

function uniqueValues(values: string[]): string[] {
    return [...new Set(values.filter(Boolean))].sort();
}
