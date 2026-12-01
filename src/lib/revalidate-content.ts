import { revalidatePath } from 'next/cache';
import {
  invalidateBlogCache,
  invalidateJobCache,
  invalidateProjectCache,
} from './content';

type ContentKind = 'post' | 'project' | 'job';

export async function revalidateContent(kind: ContentKind) {
  if (kind === 'post') {
    await invalidateBlogCache();
    revalidatePath('/blog');
    revalidatePath('/blog/[slug]', 'page');
  } else if (kind === 'project') {
    await invalidateProjectCache();
    revalidatePath('/projects');
    revalidatePath('/projects/[slug]', 'page');
  } else {
    await invalidateJobCache();
    revalidatePath('/jobs');
    revalidatePath('/jobs/[slug]', 'page');
  }

  revalidatePath('/');
  revalidatePath('/sitemap.xml');
}
