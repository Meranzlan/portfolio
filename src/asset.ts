// content.ts names images from the site root ('/images/...'); this makes them work under any base path too
// (the preview build is served from a sub-folder).
export const asset = (src: string) => import.meta.env.BASE_URL + src.replace(/^\//, '')
