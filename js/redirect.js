// Preserve bookmarks to individual demos, topics, and application instructions.
const destination = new URL(document.querySelector('link[rel="canonical"]').href);
if (location.hash && location.hash !== '#main') destination.hash = location.hash;
destination.search = location.search;
location.replace(destination.href);
