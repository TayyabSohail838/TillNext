import { auth } from '@/lib/auth.js';
const handle = (req) => auth().handler(req);
export { handle as GET, handle as POST };
