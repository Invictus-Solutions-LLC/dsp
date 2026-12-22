import ErrorPage from '@/components/ErrorPage';

export default function ServerError() {
    return (
        <ErrorPage
            title='Something went wrong | Dream Scene Painting'
            heading='Something went wrong on our side'
            text='The page could not load. Please try again in a minute.'
        />
    );
}
