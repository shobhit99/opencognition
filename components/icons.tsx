/* Drawn for this site. Decorative: the text beside them carries the meaning. */
const Icon = ({ size = 16, children }: { size?: number; children: React.ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const ListIcon = () => <Icon size={16}><path d="M2.500 4h11M2.500 8h11M2.500 12h7"/></Icon>;
export const CopyIcon = () => <Icon size={16}><rect x="5.500" y="5.500" width="8" height="8" rx="1.800"/><path d="M10.500 3H4.300A1.800 1.800 0 0 0 2.500 4.800V10.500"/></Icon>;
export const SunIcon = () => <Icon size={16}><circle cx="8" cy="8" r="5.500"/><path d="M8 2.500v11a5.500 5.500 0 0 0 0-11z" fill="currentColor"/></Icon>;
export const MenuIcon = () => <Icon size={16}><path d="M2.500 5h11M2.500 11h11"/></Icon>;
export const ChevronIcon = () => <Icon size={12}><path d="m6 3.500 4.500 4.500L6 12.500"/></Icon>;
export const VoteIcon = () => <Icon size={14}><path d="M8 2.800 13 8h-2.800v5H5.800V8H3z"/></Icon>;
export const TickIcon = () => <Icon size={12}><path d="m3 8.500 3.200 3.200L13 4.800"/></Icon>;
export const Logo = () => (
  <svg className="logo" width="22" height="22" viewBox="0 0 32 32" aria-hidden="true"><mask id="lg" maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32"><path fill="#fff" d="M0 0h32v32H0z"/><g fill="none" stroke="#000" strokeWidth="2.6" strokeLinecap="round"><path d="M8.300 6.500C8.600 8.900 9.800 10 11.200 10M15.500 16.500H12.500C10.300 16.500 9 17.900 9 20.300"/><g transform="matrix(-1 0 0 1 32 0)"><path d="M8.300 6.500C8.600 8.900 9.800 10 11.200 10M15.500 16.500H12.500C10.300 16.500 9 17.900 9 20.300"/></g></g></mask><g mask="url(#lg)" fill="currentColor"><path d="M15 4.200C12.600 2.300 8.900 3.300 8.100 6.300C5.100 6.700 3.500 9.700 4.700 12.300C1.900 13.900 1.500 18 4 20.100C3.500 23.200 5.900 25.700 8.800 25.500C9.900 28.700 13 29.400 15 27.700Z"/><g transform="matrix(-1 0 0 1 32 0)"><path d="M15 4.200C12.600 2.300 8.900 3.300 8.100 6.300C5.100 6.700 3.500 9.700 4.700 12.300C1.900 13.900 1.500 18 4 20.100C3.500 23.200 5.900 25.700 8.800 25.500C9.900 28.700 13 29.400 15 27.700Z"/></g></g></svg>
);
export const PulseIcon = () => <Icon><path d="M1.500 8.500H4l2-5 3.500 9.500 2-4.500h3"/></Icon>;
export const FileIcon = () => <Icon><path d="M4 2h5l3.500 3.500V14H4zM9 2v3.500h3.500"/></Icon>;
export const MoreIcon = () => <Icon size={16}><path d="M3.500 8h.01M8 8h.01M12.500 8h.01" strokeWidth="2" strokeLinecap="round"/></Icon>;
export const TrayIcon = () => <Icon><path d="M2.500 9.500 4.300 3h7.400l1.800 6.500V13h-11zM2.500 9.500h3l1 1.500h3l1-1.500h3"/></Icon>;
export const BookmarkIcon = () => <Icon><path d="M4 2.500h8v11L8 10.700 4 13.500z"/></Icon>;
export const SearchIcon = () => <Icon><><circle cx="7" cy="7" r="4.300"/><path d="m10.300 10.300 3.200 3.200"/></></Icon>;

const FILTER: Record<string, React.ReactNode> = {
  "Astronomy": <><circle cx="8" cy="8" r="3.4"/><path d="M4.9 9.4C2.600 11 1.300 12.300 1.700 12.900c.6 1 4.200-.5 7.700-2.700s6-4.600 5.300-5.600c-.4-.6-2 0-4.100 1"/></>,
  "Biology": <><path d="M5 1.800c0 5 6 7.400 6 12.400M11 1.800c0 5-6 7.400-6 12.400M5.700 4.200h4.600M5.700 11.800h4.600"/></>,
  "Combinatorics": <><path d="M8 3.200 3.300 12h9.400z"/><circle cx="8" cy="3.200" r="1.500" fill="currentColor"/><circle cx="3.300" cy="12" r="1.500" fill="currentColor"/><circle cx="12.700" cy="12" r="1.500" fill="currentColor"/></>,
  "Lost scripts": <><rect x="2.500" y="2" width="11" height="12" rx="2.500"/><path d="M5.500 5v2.500M8 5h2.500v2.500H8zM5.500 11h2M10.500 10v2"/></>,
  "Number theory": <><path d="M6.300 2.500 4.800 13.500M11.200 2.500 9.700 13.500M2.800 5.800h11M2.200 10.200h11"/></>,
  "Programming": <><path d="m5 4.500-3.500 3.500L5 11.500M11 4.500l3.500 3.500-3.500 3.500M9.200 3 6.800 13"/></>,
  "No attempts yet": <><circle cx="8" cy="8" r="5.500" strokeDasharray="2.300 2"/></>,
  "Agents working": <><circle cx="8" cy="8" r="5.500"/><path d="M8 5v6M5 8h6" strokeWidth="0"/><circle cx="8" cy="8" r="2.300" fill="currentColor" stroke="none"/></>,
  "Needs checking": <><circle cx="8" cy="8" r="5.500"/><path d="M8 4.900v3.300l2 1.300"/></>,
  "Completed": <><circle cx="8" cy="8" r="5.500"/><path d="m5.600 8.200 1.700 1.700 3.200-3.600"/></>,
};
/** Fields people add later have no drawing of their own yet, so they get a plain one. */
export const FilterIcon = ({ name }: { name: string }) => <Icon>{FILTER[name] ?? <circle cx="8" cy="8" r="3" />}</Icon>;
