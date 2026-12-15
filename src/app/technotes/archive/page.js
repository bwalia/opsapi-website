import { archiveRoute } from '@/components/blog/archive-routes';
import { TECHNOTES_COLLECTION } from '@/content/collections';

const route = archiveRoute(TECHNOTES_COLLECTION, 'all');
export const generateMetadata = route.generateMetadata;
export default route.Page;
