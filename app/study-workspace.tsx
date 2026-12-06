'use client';

import dynamic from 'next/dynamic';

// The workspace starts from this browser's localStorage, query parameters and
// local calendar date. Don't render or save a server-side demo in its place.
const StudyWorkspace = dynamic(() => import('../src/workspace.jsx'), {
  ssr: false,
  loading: () => <p role="status">Loading your study workspace…</p>,
});

export default StudyWorkspace;
