import { archiveRoute } from '@/components/blog/archive-routes';
import { BLOG } from '@/content/collections';

const route = archiveRoute(BLOG, 'year');
export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
