const $=id=>document.getElementById(id)
const paths={
 plus:'M12 4v16M4 12h16',x:'M5 5l14 14M5 19L19 5',down:'M6 9l6 6 6-6',next:'M9 6l6 6-6 6',
 edit:'M4 16l-1 5 5-1L21 7l-4-4zM14 6l4 4',save:'M4 3h12l5 5v13H3V3h1m3 0v7h9V3M7 21v-7h10v7',
 folder:'M2 19V5h7l3 3h9v3M2 19l3-8h17l-3 8Z',download:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',upload:'M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5',
 gallery:'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M15 8h.5',tag:'M3 3h9l9 9-9 9-9-9V3m5 5h.1',expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 talk:'M3 4h18v13H11l-5 4v-4H3zM7 9h10M7 13h6',find:'M17 17l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
 list:'M3 4h18v16H3zM7 9h1m3 0h6M7 14h1m3 0h6',
 pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.2',
 tick:'M4 12l5 5L20 6',doc:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h6',
 stack:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 network:'M9 3h6v5H9zM2 16h6v5H2zM16 16h6v5h-6zM12 8v4H5v4m7-4h7v4',
 tunnel:'M2 20v-8a10 10 0 0 1 20 0v8h-4v-8a6 6 0 0 0-12 0v8zm7 1 2-6m4 6-2-6M9 18h6',
 coal:'M3 6l2-3h17l-2 4H3zM7 7l2 11m8-11-3 11M5 18h14l2 3H3zM12 8v6',
 belt:'M5 15l13-6a3 3 0 1 1 2 6L7 21a3.2 3.2 0 1 1-2-6ZM3 7l7-3 2 5-7 3zm3 11h.1M19 12h.1',
 truck:'M2 6h12v12H9m-5 0H2V6M14 9h4l4 5v4h-2m-5 0h-1M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m11 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 bolt:'M13 2 5 14h6l-1 8 9-12h-7z',shield:'M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6zM8 12l3 3 5-6',
 chart:'M3 3v18h18M7 16v-4m5 4V8m5 8V5'
}
const sysIcons=['network','stack','tunnel','coal','belt','truck','bolt','shield','chart']
const icon=k=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-ic]').forEach(n=>n.outerHTML=icon(n.dataset.ic))
