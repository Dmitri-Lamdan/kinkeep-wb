import type { Ref } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableContainer from '@mui/material/TableContainer';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import type { ManagedObject, ObjectInterval, ServiceTask } from '../types';
import { formatDate } from '../dateFormatting';
import EventsTable from './EventsTable';

export interface ObjectDetailsProps {
    selectedObject?: ManagedObject;
    activeTab: number;
    onTabChange: (index: number) => void;
    headingRef?: Ref<HTMLHeadingElement>;
}
export default function ObjectDetails({
    selectedObject,
    activeTab,
    onTabChange,
    headingRef,
}: ObjectDetailsProps) {
    return (
        <Card className="objectDetailsCard">
            <CardContent>
                <Typography variant="h6" component="h2" tabIndex={-1} ref={headingRef} gutterBottom>
                    Object Details
                </Typography>
                {!selectedObject ? (
                    <Typography color="text.secondary">
                        Select an object to view details.
                    </Typography>
                ) : (
                    <>
                        <Tabs
                            value={activeTab}
                            onChange={(_event, value: number) => onTabChange(value)}
                            variant="scrollable"
                            aria-label="Object details sections"
                        >
                            <Tab id="object-tab-0" aria-controls="object-tabpanel-0" label="Details" />
                            <Tab id="object-tab-1" aria-controls="object-tabpanel-1" aria-label={tabName('Events', selectedObject.events.length)} label={tabLabel('Events', selectedObject.events.length)} />
                            <Tab id="object-tab-2" aria-controls="object-tabpanel-2" aria-label={tabName('Intervals', selectedObject.intervals.length)} label={tabLabel('Intervals', selectedObject.intervals.length)} />
                            <Tab id="object-tab-3" aria-controls="object-tabpanel-3" aria-label={tabName('Service tasks', selectedObject.serviceTasks.length)} label={tabLabel('Service tasks', selectedObject.serviceTasks.length)} />
                        </Tabs>
                        <Box sx={{ pt: 2 }} role="tabpanel" id={`object-tabpanel-${activeTab}`} aria-labelledby={`object-tab-${activeTab}`} tabIndex={0}>
                            {activeTab === 0 ? <DetailsSection object={selectedObject} /> : null}
                            {activeTab !== 0 ? (
                                <TableContainer>
                                    {activeTab === 1 ? <EventsTable events={selectedObject.events} /> : null}
                                    {activeTab === 2 ? <IntervalsTable intervals={selectedObject.intervals} /> : null}
                                    {activeTab === 3 ? <ServiceTasksTable tasks={selectedObject.serviceTasks} /> : null}
                                </TableContainer>
                            ) : null}
                        </Box>
                    </>
                )}
            </CardContent>
        </Card>
    );
}

function tabName(label: string, count: number): string {
    return count ? `${label} (${count})` : label;
}

function tabLabel(label: string, count: number) {
    return (
        <Box component="span" className="objectTabLabel">
            {label}
            {count > 0 ? <Box component="span" className="objectTabCount" aria-hidden="true">{count}</Box> : null}
        </Box>
    );
}

function DetailsSection({ object }: { object: ManagedObject }) {
    return (
        <Box className="detailsSection">
            <Typography variant="subtitle1" component="h3">Main information</Typography>
            <Typography>Name: {object.name}</Typography>
            <Typography>Type: {object.type}</Typography>
            <Typography>Status: {object.status}</Typography>
            <Typography>Current value: {object.currentValue.toFixed(2)}</Typography>
            <Typography>Next service: {formatDate(object.nextServiceDate)}</Typography>
            <Typography variant="subtitle1" component="h3" sx={{ mt: 2 }}>System information</Typography>
            <Typography variant="body2" color="text.secondary">Created: {formatDate(object.createdAt)}</Typography>
            <Typography variant="body2" color="text.secondary">Updated: {formatDate(object.updatedAt)}</Typography>
            <Typography variant="body2" color="text.secondary">Last change: {formatDate(object.lastChangeDate)}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
                ID: {object.id}
            </Typography>
        </Box>
    );
}

function IntervalsTable({ intervals }: { intervals: ObjectInterval[] }) {
    if (intervals.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No intervals for this object.
            </Typography>
        );
    }

    return (
        <Table className="eventsTable" size="small">
            <TableHead>
                <TableRow>
                    <TableCell>Value</TableCell>
                    <TableCell>Unit</TableCell>
                    <TableCell>Created</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {intervals.map((interval) => (
                    <TableRow key={interval.id}>
                        <TableCell>{interval.intervalValue}</TableCell>
                        <TableCell>{interval.intervalUnit}</TableCell>
                        <TableCell>{formatDate(interval.createdAt)}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}

function ServiceTasksTable({ tasks }: { tasks: ServiceTask[] }) {
    if (tasks.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No service tasks for this object.
            </Typography>
        );
    }

    return (
        <Table className="eventsTable" size="small">
            <TableHead>
                <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Due</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {tasks.map((task, index) => (
                    <TableRow key={task.id ?? index}>
                        <TableCell>{task.name ?? "—"}</TableCell>
                        <TableCell>{task.status ?? "—"}</TableCell>
                        <TableCell>{task.dueDate ? formatDate(task.dueDate) : "—"}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
