export const SITE = (process.env.SITE_URL || 'https://nguyenhoangducphu.onrender.com').replace(/\/$/, '');
export const MAIL = 'nguyenphu2524@gmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/nguy%E1%BB%85n-ho%C3%A0ng-%C4%91%E1%BB%A9c-ph%C3%BA-90aa69388';
export const GITHUB = 'https://github.com/DucPhu-802911';
/** Order on the page, the scene key, the colour of the section and the side of the text. */
export const PROJECTS = [
  { slug: 'neoviet-360', key: 'nv', tone: 'mint', shot: 'nvd1', live: 'https://neoviet360.vercel.app', code: 'https://github.com/phunhd23414a-code/neoviet360' },
  { slug: 'vn-market-risk', key: 'vn', tone: 'steel', flip: true, shot: 'vn1', live: 'https://vn-market-risk-workspace.onrender.com', code: 'https://github.com/DucPhu-802911/vn-market-risk-platform' },
  { slug: 'roundtrip-aml', key: 'aml', tone: 'cham', shot: 'aml1', live: 'https://aml-cycle-web.onrender.com', code: 'https://github.com/DucPhu-802911/aml-cycle-detection' }
];
export const homePath = (lang) => (lang === 'vi' ? '/' : '/en/');
export const storyPath = (lang, slug) => (lang === 'vi' ? `/du-an/${slug}/` : `/en/projects/${slug}/`);
