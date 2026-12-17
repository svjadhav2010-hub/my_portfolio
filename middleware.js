import { next } from '@vercel/edge';

export const config = {
  matcher: '/admin.html', // Only protects this specific file
};

export default function middleware(request) {
  const authHeader = request.headers.get('authorization');

  if (authHeader) {
    // Decode the Base64 "username:password" string
    const base64Credentials = authHeader.split(' ')[1];
    const credentials = atob(base64Credentials);
    const [username, password] = credentials.split(':');

    // Compare against Vercel Environment Variables
    if (
      username === process.env.ADMIN_USER &&
      password === process.env.ADMIN_PASS
    ) {
      return next(); // Allow access to admin.html
    }
  }

  // Reject access and trigger the browser's native login popup
  return new Response('Authentication required', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Secure Admin Area"',
    },
  });
}
