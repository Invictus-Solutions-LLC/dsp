import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Home, { getServerSideProps } from '@/pages/index';
import { durationFor, ease } from '@/hooks/useSmoothScroll';
import NotFound from '@/pages/404';
import ServerError from '@/pages/500';

// getServerSideProps reads content/; tests use the committed examples.
jest.mock('fs', () => {
    const real = jest.requireActual('fs');
    return {
        ...real,
        readFileSync: (file: string, ...rest: Array<unknown>) =>
            real.readFileSync(String(file).replace(/content\/(\w+)\.json$/, 'content/$1.example.json'), ...rest),
    };
});

type Props = Awaited<ReturnType<typeof getServerSideProps>>['props'];
let props: Props;

beforeEach(async () => {
    ({ props } = await getServerSideProps());
    window.localStorage.clear();
});

async function fillRequired(user: ReturnType<typeof userEvent.setup>) {
    await user.type(screen.getByLabelText('Name'), 'Kai');
    await user.type(screen.getByLabelText('Email'), 'kai@example.com');
    await user.type(screen.getByLabelText('Town or neighborhood'), 'Kailua');
    await user.selectOptions(screen.getByLabelText('What needs painting?'), 'Exterior');
    await user.type(screen.getByLabelText('About the job'), 'Peeling eaves');
}

function mockFetch(response: Partial<Response> | Error) {
    return jest.spyOn(global, 'fetch').mockImplementation(() =>
        response instanceof Error ? Promise.reject(response) : Promise.resolve(response as Response));
}

afterEach(() => { jest.restoreAllMocks(); });

it('renders every section, and leaves recent work out until there is some', () => {
    const { rerender } = render(<Home {...props} />);
    [props.services.header, props.climate.header, props.process.header, props.areas.header, props.faq.header, props.contact.header]
        .forEach((name) => { expect(screen.getByRole('region', { name })).toBeInTheDocument(); });
    expect(screen.queryByText('Our work')).not.toBeInTheDocument();

    const projects = { ...props.projects, projects: [{ name: 'Beach house', location: 'Kailua', description: 'Full exterior.', image: '/a.svg', imageAlt: 'A house' }] };
    rerender(<Home {...props} projects={projects} />);
    expect(screen.getByRole('region', { name: 'Recent work' })).toHaveTextContent('Beach house');
});

it('repaints the house and carries the scheme into the form', async () => {
    const user = userEvent.setup();
    render(<Home {...props} />);
    const [, second] = props.palettes.schemes;
    await user.click(screen.getByRole('radio', { name: second!.name }));
    expect(screen.getByTestId('house-body')).toHaveAttribute('fill', second!.body);
    expect(screen.getByRole('img', { name: new RegExp(second!.bodyName) })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: props.palettes.ctaLabel }));
    expect(screen.getByLabelText(/Colors in mind/)).toHaveValue(
        `${second!.name}: ${second!.bodyName} walls, ${second!.trimName} trim, ${second!.doorName} door`);
});

it('opens and closes the menu', async () => {
    const user = userEvent.setup();
    render(<Home {...props} />);
    const button = screen.getByRole('button', { name: 'Menu' });
    await user.click(button);
    const menu = screen.getByRole('navigation', { name: 'Menu' });
    expect(menu).toBeVisible();
    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();

    await user.click(button);
    await user.click(within(menu).getByRole('link', { name: 'Services' }));
    expect(button).toHaveAttribute('aria-expanded', 'false');
});

it('switches theme and remembers it', async () => {
    const user = userEvent.setup();
    render(<Home {...props} />);
    await user.click(screen.getAllByRole('radio', { name: 'Dark' })[0]!);
    expect(document.documentElement).toHaveClass('dark');
    expect(window.localStorage.getItem('theme')).toBe('dark');
});

it('hides contact details that are not set', () => {
    render(<Home {...props} site={{ ...props.site, license: '' }} contact={{ ...props.contact, phone: '', hours: '' }} />);
    expect(screen.queryByText(/contractor license/)).not.toBeInTheDocument();
    expect(screen.queryByText('Hours')).not.toBeInTheDocument();
    expect(document.querySelector('a[href^="tel:"]')).toBeNull();
});

it('uses the copyright year from content, or the current one when empty', () => {
    const { rerender } = render(<Home {...props} site={{ ...props.site, copyrightYear: '2020–2026' }} />);
    expect(screen.getByText(`© 2020–2026 ${props.site.name}`)).toBeInTheDocument();
    rerender(<Home {...props} site={{ ...props.site, copyrightYear: '' }} />);
    expect(screen.getByText(`© ${new Date().getFullYear()} ${props.site.name}`)).toBeInTheDocument();
});

it('shows the established year only once it is set', () => {
    const { rerender } = render(<Home {...props} />);
    expect(screen.queryByText(/^Established/)).not.toBeInTheDocument();
    rerender(<Home {...props} site={{ ...props.site, established: '2026' }} />);
    expect(screen.getByText('Established 2026')).toBeInTheDocument();
});

it('shows the real logo as soon as content names one', () => {
    const { rerender } = render(<Home {...props} />);
    expect(screen.getAllByTestId('logo-placeholder')).toHaveLength(2);
    rerender(<Home {...props} site={{ ...props.site, logo: '/logo.svg', logoDark: '/logo-dark.svg' }} />);
    expect(screen.queryByTestId('logo-placeholder')).not.toBeInTheDocument();
    expect(screen.getAllByAltText(props.site.name)).toHaveLength(4);
});

it('shows no preview notice on the real site', () => {
    render(<Home {...props} />);
    expect(screen.queryByText(/Draft preview/)).not.toBeInTheDocument();
});

it('intro leaves on input and is retired when its exit ends', () => {
    render(<Home {...props} />);
    const intro = document.getElementById('intro')!;
    fireEvent.animationEnd(intro.firstElementChild!);
    expect(document.documentElement).not.toHaveClass('intro-done');
    fireEvent.keyDown(window, { key: 'a' });
    expect(intro).toHaveClass('is-leaving');
    fireEvent.animationEnd(intro);
    expect(document.documentElement).toHaveClass('intro-done');
});

it('eases evenly and caps how long a glide takes', () => {
    expect([ease(0), ease(0.5), ease(1)]).toEqual([0, 0.5, 1]);
    expect(durationFor(100)).toBeLessThan(durationFor(-2000));
    expect(durationFor(1e6)).toBe(1300);
});

describe('estimate form', () => {
    it('explains each missing field and sends nothing', async () => {
        const fetchMock = mockFetch({ ok: true });
        const user = userEvent.setup();
        render(<Home {...props} />);
        await user.click(screen.getByRole('button', { name: props.contact.submitLabel }));
        expect(await screen.findAllByRole('alert')).toHaveLength(5);
        expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Enter your name.');
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('sends, confirms and clears', async () => {
        const fetchMock = mockFetch({ ok: true, json: async () => ({ message: 'ok' }) });
        const user = userEvent.setup();
        render(<Home {...props} />);
        await fillRequired(user);
        await user.click(screen.getByRole('button', { name: props.contact.submitLabel }));
        expect(await screen.findByText(props.contact.successMessage)).toBeInTheDocument();
        expect(JSON.parse(fetchMock.mock.calls[0]![1]!.body as string)).toMatchObject({ town: 'Kailua', projectType: 'Exterior' });
        await waitFor(() => { expect(screen.getByLabelText('Name')).toHaveValue(''); });
    });

    it.each([
        ['a server message', { ok: false, json: async () => ({ message: 'Slow down.' }) }, /Slow down/],
        ['a non-JSON error page', { ok: false, json: async () => { throw new Error('html'); } }, /could not reach/],
        ['a dropped connection', new Error('offline'), /could not reach/],
    ])('keeps what was typed after %s', async (_name, response, message) => {
        mockFetch(response as Partial<Response> | Error);
        const user = userEvent.setup();
        render(<Home {...props} />);
        await fillRequired(user);
        await user.click(screen.getByRole('button', { name: props.contact.submitLabel }));
        expect(await screen.findByText(message)).toBeInTheDocument();
        expect(screen.getByLabelText('Name')).toHaveValue('Kai');
        expect(screen.getByRole('button', { name: props.contact.submitLabel })).toBeEnabled();
    });
});

it.each([['404', NotFound], ['500', ServerError]])('%s offers a way home', async (_code, Page) => {
    await act(async () => { render(<Page />); });
    expect(screen.getByRole('link', { name: /homepage/ })).toHaveAttribute('href', '/');
});
