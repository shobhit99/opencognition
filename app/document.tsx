// Set before the first paint, so the page never flashes in the wrong colours.
const theme = "try{document.documentElement.dataset.theme=localStorage.theme||'light'}catch{}";

export const Document = ({ children }: { children: React.ReactNode }) => (
  <html lang="en" suppressHydrationWarning>
    <head>
      <script dangerouslySetInnerHTML={{ __html: theme }} />
    </head>
    <body>{children}</body>
  </html>
);
