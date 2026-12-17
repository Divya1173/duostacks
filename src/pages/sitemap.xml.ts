import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ site }) => {
  const profiles = await getCollection('profiles');
  const paths = ['/', '/resume/', ...profiles.filter(profile => profile.id !== 'divya-mohan').flatMap(profile => [`/people/${profile.id}/`, `/people/${profile.id}/resume/`])];
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(path => `<url><loc>${new URL(path, site).href}</loc></url>`).join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
