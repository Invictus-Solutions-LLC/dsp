import ErrorPage from '@/components/ErrorPage';

export default function NotFound() {
    return (
        <ErrorPage
            title='Page not found | Dream Scene Painting'
            heading='We painted over this page'
            text='The page you were looking for does not exist. The link may be old or mistyped.'
        />
    );
}
