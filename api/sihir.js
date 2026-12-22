/* Ayrı işlev: "Durdur"a basılınca vercel.json'daki supportsCancellation sayesinde Claude isteği de kesilir. */
import sunucu from '../sunucu/site.js';
export default { fetch: sunucu };
