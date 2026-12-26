import React from 'react';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ObjectsManager from './ObjectsManager';

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

describe('ObjectsManager Add Object flow', () => {
    it('clears active filters and selects the created object', async () => {
        const existingObject = {
            id: 'existing-id',
            name: 'Existing object',
            type: 'event',
            status: 'inactive',
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
            lastChangeDate: '2026-01-01T00:00:00Z',
            currentValue: 0,
            events: [],
            intervals: [],
            serviceTasks: [],
        };
        const createdObject = {
            id: 'created-id',
            name: 'Pump',
            type: 'calendar',
            status: 'active',
            createdAt: '2026-09-27T00:00:00Z',
            updatedAt: '2026-09-27T00:00:00Z',
            lastChangeDate: '2026-09-27T00:00:00Z',
            currentValue: 0,
        };
        const fetchMock = vi.fn(
            async (_input: RequestInfo | URL, options?: RequestInit) => {
                if (options?.method === 'POST') {
                    return new Response(JSON.stringify(createdObject), {
                        status: 201,
                        headers: { 'Content-Type': 'application/json' },
                    });
                }
                return new Response(JSON.stringify([existingObject]), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' },
                });
            },
        );
        vi.stubGlobal('fetch', fetchMock);
        const user = userEvent.setup();
        render(React.createElement(ObjectsManager));

        await screen.findByText('Existing object');
        await user.click(screen.getByRole('combobox', { name: 'Type' }));
        await user.click(screen.getByRole('option', { name: 'event' }));
        await user.click(screen.getByRole('combobox', { name: 'Status' }));
        await user.click(screen.getByRole('option', { name: 'inactive' }));
        await user.type(
            screen.getByRole('textbox', { name: 'Search' }),
            'does not match',
        );
        await user.click(screen.getByRole('button', { name: 'Add object' }));

        await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Pump');
        await user.click(screen.getByRole('combobox', { name: 'Type' }));
        await user.click(screen.getByRole('option', { name: 'calendar' }));
        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() =>
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
        );
        await waitFor(() =>
            expect(screen.getByText('Name: Pump')).toBeInTheDocument(),
        );
        expect(
            screen.getByRole('combobox', { name: 'Type' }),
        ).toHaveTextContent('All');
        expect(
            screen.getByRole('combobox', { name: 'Status' }),
        ).toHaveTextContent('All');
        expect(screen.getByRole('textbox', { name: 'Search' })).toHaveValue('');
        expect(screen.getByRole('tab', { name: 'Events' })).toBeInTheDocument();

        const postCall = fetchMock.mock.calls.find(
            ([, options]) => options?.method === 'POST',
        );
        expect(JSON.parse(String(postCall?.[1]?.body))).toEqual({
            name: 'Pump',
            type: 'calendar',
            status: 'active',
            currentValue: 0,
        });
    });
});

describe('ObjectsManager responsive browsing', () => {
    const object = {
        id: 'object-1',
        name: 'Pump',
        type: 'calendar',
        status: 'active',
        currentValue: 12,
        nextServiceDate: '2026-09-12',
        events: [],
        intervals: [],
        serviceTasks: [],
    };

    it('resets filters without fetching again or changing the selected tab', async () => {
        const fetchMock = vi.fn(
            async () => new Response(JSON.stringify([object]), { status: 200 }),
        );
        vi.stubGlobal('fetch', fetchMock);
        const user = userEvent.setup();
        render(React.createElement(ObjectsManager));

        await screen.findByRole('button', { name: /Pump/ });
        await user.click(screen.getByRole('tab', { name: 'Events' }));
        await user.type(
            screen.getByRole('textbox', { name: 'Search' }),
            'not found',
        );
        expect(
            screen.getByText('No objects match the current filters.'),
        ).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Reset filters' }));

        expect(screen.getByRole('button', { name: /Pump/ })).toHaveAttribute(
            'aria-pressed',
            'true',
        );
        expect(screen.getByRole('tab', { name: 'Events' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(
            screen.getByRole('button', { name: 'Reset filters' }),
        ).toBeDisabled();
    });

    it('opens mobile details only after selection and restores focus on return', async () => {
        vi.stubGlobal(
            'matchMedia',
            vi.fn().mockImplementation((query: string) => ({
                matches: true,
                media: query,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            })),
        );
        vi.stubGlobal(
            'fetch',
            vi.fn(
                async () =>
                    new Response(JSON.stringify([object]), { status: 200 }),
            ),
        );
        const user = userEvent.setup();
        render(React.createElement(ObjectsManager));

        const row = await screen.findByRole('button', { name: /Pump/ });
        expect(
            screen.queryByRole('heading', { name: 'Object Details' }),
        ).not.toBeInTheDocument();
        await user.click(row);
        expect(
            screen.getByRole('heading', { name: 'Object Details' }),
        ).toHaveFocus();
        expect(screen.getByText('Main information')).toBeInTheDocument();
        expect(screen.getByText('System information')).toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Back to objects' }),
        );
        expect(screen.getByRole('button', { name: /Pump/ })).toHaveFocus();
    });

    it('shows the newly created object in mobile details', async () => {
        vi.stubGlobal(
            'matchMedia',
            vi.fn().mockImplementation((query: string) => ({
                matches: true,
                media: query,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            })),
        );
        vi.stubGlobal(
            'fetch',
            vi.fn(async (_input: RequestInfo | URL, options?: RequestInit) =>
                options?.method === 'POST'
                    ? new Response(JSON.stringify({ ...object, id: 'new-id', name: 'New pump' }), { status: 201 })
                    : new Response('[]', { status: 200 }),
            ),
        );
        const user = userEvent.setup();
        render(React.createElement(ObjectsManager));

        await screen.findByText('No objects found.');
        await user.click(screen.getByRole('button', { name: 'Add object' }));
        await user.type(screen.getByRole('textbox', { name: 'Name' }), 'New pump');
        await user.click(screen.getByRole('combobox', { name: 'Type' }));
        await user.click(screen.getByRole('option', { name: 'calendar' }));
        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(screen.getByText('Name: New pump')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Object Details' })).toHaveFocus();
    });

    it('distinguishes loading, failure, and an empty successful result', async () => {
        let resolveFirst: (response: Response) => void = () => undefined;
        const firstResponse = new Promise<Response>((resolve) => {
            resolveFirst = resolve;
        });
        const fetchMock = vi
            .fn()
            .mockReturnValueOnce(firstResponse)
            .mockResolvedValueOnce(new Response('[]', { status: 200 }));
        vi.stubGlobal('fetch', fetchMock);
        const user = userEvent.setup();
        render(React.createElement(ObjectsManager));

        expect(
            screen.getByRole('status', { name: 'Loading objects' }),
        ).toBeInTheDocument();
        resolveFirst(new Response('', { status: 500 }));
        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Could not load objects',
        );
        expect(screen.queryByText('No objects found.')).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Retry' }));
        expect(
            await screen.findByText('No objects found.'),
        ).toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });
});
