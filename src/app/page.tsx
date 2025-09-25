import Link from "next/link";

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 bg-gradient-to-br from-indigo-50 to-purple-100">
      <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">贪吃蛇游戏</h1>
          <p className="text-lg text-gray-600 mb-8">一个现代化、响应式的贪吃蛇游戏实现</p>
        </div>

        <div className="flex gap-4 items-center flex-col sm:flex-row">
          <Link
            className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-gradient-to-r from-purple-600 to-indigo-600 text-white gap-2 hover:from-purple-700 hover:to-indigo-700 font-medium text-sm sm:text-base h-12 px-6 sm:w-auto"
            href="/game"
          >
            开始游戏
          </Link>
          <a
            className="rounded-full border border-solid border-gray-300 transition-colors flex items-center justify-center hover:bg-gray-100 font-medium text-sm sm:text-base h-12 px-6 sm:w-auto"
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            查看源码
          </a>
        </div>

        <div className="mt-8 bg-white rounded-xl shadow-md p-6 max-w-md w-full">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">游戏特性</h2>
          <ul className="space-y-2 text-gray-600">
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>现代化UI设计，支持深色模式</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>完全响应式，支持移动端和桌面端</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>双控制方式：WASD键盘和方向键</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>触摸屏滑动控制（移动端）</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span>暂停/继续功能</span>
            </li>
          </ul>
        </div>
      </main>
      <footer className="row-start-3 flex gap-6 flex-wrap items-center justify-center">
        <Link
          className="flex items-center gap-2 hover:underline hover:underline-offset-4"
          href="/game"
        >
          <span className="text-sm">开始游戏</span>
        </Link>
        <a
          className="flex items-center gap-2 hover:underline hover:underline-offset-4"
          href="https://nextjs.org/docs"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="text-sm">Next.js 文档</span>
        </a>
        <a
          className="flex items-center gap-2 hover:underline hover:underline-offset-4"
          href="https://tailwindcss.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="text-sm">Tailwind CSS</span>
        </a>
      </footer>
    </div>
  );
}
