import Link from "next/link";

export const metadata = { title: "Страница не найдена", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-milk p-6 text-center text-ink">
      <div>
        <h1 className="text-5xl">Такой страницы нет</h1>
        <p className="mt-4 text-lg">Возможно, ссылка устарела. Меню и часы работы на главной.</p>
        <Link href="/" className="btn mt-8 inline-block rounded-none bg-ink px-7 py-3.5 font-semibold text-milk">
          На главную
        </Link>
      </div>
    </main>
  );
}
