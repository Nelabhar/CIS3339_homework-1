const { HttpError } = require('../middleware/errors');

/** Trim string input; turn anything else (numbers, etc.) into a trimmed string. */
function clean(value) {
    if (value === undefined || value === null) return '';
    return String(value).trim();
}

function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Throw a 400 listing every missing field. `labels` maps field -> human-readable name. */
function requireFields(data, labels) {
    const missing = Object.keys(labels).filter((field) => !data[field]);
    if (missing.length) {
        const details = Object.fromEntries(missing.map((f) => [f, `${labels[f]} is required`]));
        throw new HttpError(400, `Missing required field(s): ${missing.map((f) => labels[f]).join(', ')}.`, details);
    }
}

module.exports = { clean, escapeRegex, requireFields };
