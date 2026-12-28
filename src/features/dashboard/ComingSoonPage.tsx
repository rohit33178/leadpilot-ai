import { Link, useLocation } from 'react-router-dom';
import { navigation } from './navigation';
export function ComingSoonPage() {
  const { pathname } = useLocation();
  const item = navigation.find((entry) => entry.path === pathname);
  return (
    <section className="panel p-8">
      <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
        Coming soon
      </span>
      <h1 className="mt-4 text-3xl font-semibold">{item?.label ?? 'Page not found'}</h1>
      <p className="mt-2 text-sm text-muted">
        {item
          ? 'This feature is planned for a future phase.'
          : 'The requested page could not be found.'}
      </p>
      <Link to="/overview" className="mt-5 inline-block text-sm font-medium text-primary">
        Back to overview
      </Link>
    </section>
  );
}
