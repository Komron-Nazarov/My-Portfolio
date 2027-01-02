"use client";

// The styles are written here: importing the shared files would change their order on every other page.
const styles = `
  body { display: grid; min-height: 100svh; margin: 0; padding: 1.5rem; box-sizing: border-box; place-items: center; background: #111112; color: #dfe5eb; text-align: center; font-family: system-ui, sans-serif; }
  h1 { margin: .5rem 0 1rem; color: #fff; font-size: clamp(2rem, 7vw, 3.4rem); font-weight: 800; }
  button { min-height: 3.1rem; margin-top: 1.6rem; padding: .6rem 1.45rem; border: 0; border-radius: 999px; background: #e50b20; color: #fff; font: 600 1rem system-ui, sans-serif; cursor: pointer; }
`;

// Shown when even the layout fails, so it depends on nothing else. All three languages at once.
export default function GlobalError({ unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  return (
    <html lang="ru">
      <body>
        <style>{styles}</style>
        <main>
          <p>500</p>
          <h1>Произошла ошибка</h1>
          <p lang="en">Something went wrong</p>
          <p lang="tg">Хатое рух дод</p>
          <button type="button" onClick={unstable_retry}>Обновить · Reload · Навсозӣ</button>
        </main>
      </body>
    </html>
  );
}
