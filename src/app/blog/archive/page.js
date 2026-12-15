import { archiveRoute } from '@/components/blog/archive-routes';
import { BLOG } from '@/content/collections';

const route = archiveRoute(BLOG, 'all');
export const generateMetadata = route.generateMetadata;
export default route.Page;
