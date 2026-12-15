// Resolves a file in public/ against Vite's base path, so the app works both at
// the domain root and under a sub-path such as GitHub Pages /linkedin-profile-image/.
export function asset(path: string): string {
    return import.meta.env.BASE_URL + path.replace(/^\//, '')
}
