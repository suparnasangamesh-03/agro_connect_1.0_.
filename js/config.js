/* config.js — optional shared database so bids sync between devices.
 *
 * Leave both values empty and the site runs as before: everything is saved in
 * this browser's localStorage only, so a second device cannot see the data.
 *
 * To share listings and bids between devices, create a free project at
 * supabase.com, run supabase.sql in its SQL Editor, then paste the two values
 * from Project Settings → API below (both are public-safe for a static site).
 * The anon key is not a secret, but never paste the "service_role" key here.
 */
const SUPABASE_URL = "";
const SUPABASE_ANON_KEY = "";
