const paths={
 anchor:'<path d="M12 3v18M5 12H2c0 5.5 4.4 10 10 10s10-4.5 10-10h-3M8 9h8"/><circle cx="12" cy="4" r="2.5"/>',
 wave:'<path d="M2 9c4-4 6 4 10 0s6 4 10 0M2 16c4-4 6 4 10 0s6 4 10 0"/>',
 shell:'<path d="M12 21C7 20 1 15 2 9 2 5 6 3 9 5c1-4 5-4 6 0 3-2 7 0 7 4 1 6-5 11-10 12Z M12 21 6 7 M12 21V5 M12 21l6-14"/>',
 book:'<path d="M12 6c-3-2-6-3-10-2v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2v15M5 8c2 0 3 0 5 1M14 9c2-1 3-1 5-1"/>',
 jewel:'<path d="m3 8 4-5h10l4 5-9 13L3 8ZM3 8h18M7 3l5 18 5-18"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 5-2 7-3 9h18c-1-2-3-4-3-9M10 21h4"/>',
 settings:'<path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/><circle cx="12" cy="12" r="5"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 back:'<path d="M20 12H5m6-6-6 6 6 6"/>'
};
export function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||'')+'</svg>';}
