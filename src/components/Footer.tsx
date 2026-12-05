export default function Footer({ name, instagram }: { name: string; instagram: string }) {
  return (
    <footer className="bg-roast text-milk/80">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm">
        <p>© 2021 {name}. Ташкент.</p>
        <a
          className="underline decoration-saffron underline-offset-4"
          href={`https://instagram.com/${instagram}`}
          rel="noopener noreferrer"
          target="_blank"
        >
          @{instagram}
        </a>
      </div>
    </footer>
  );
}
