// Escapes regex metacharacters so a search term is matched literally.
module.exports = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
