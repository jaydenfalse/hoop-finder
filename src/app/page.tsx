import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-[70vh] text-center font-sans bg-transparent">
      {/* Hero Section */}
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-5xl md:text-6xl font-extrabold text-blue-700 tracking-tight leading-tight">
          Find Your Next Pickup Game 🏀
        </h1>

        <p className="text-lg md:text-xl text-gray-700 leading-relaxed">
          HoopFinder helps you discover local basketball games, connect with players, 
          and join the action. Whether you're running 5v5 or just shooting around, 
          we make it easy to hoop anytime, anywhere.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-6">
          <Link
            href="/auth"
            className="px-8 py-3 bg-blue-600 text-white rounded-full font-semibold shadow-md hover:shadow-lg hover:bg-blue-700 transition"
          >
            Get Started
          </Link>

          <Link
            href="#learn"
            className="px-8 py-3 border border-blue-600 text-blue-600 rounded-full font-semibold hover:bg-blue-50 transition"
          >
            Learn More
          </Link>
        </div>
      </div>

      {/* Decorative or Info Section */}
      <section
        id="learn"
        className="mt-20 max-w-4xl mx-auto bg-white/70 backdrop-blur-md border border-blue-100 shadow-lg rounded-2xl p-8"
      >
        <h2 className="text-2xl font-bold text-blue-700 mb-4">
          What makes HoopFinder different?
        </h2>
        <ul className="text-gray-700 text-left space-y-3">
          <li>• Real-time map of local games and players near you</li>
          <li>• Simple login and instant joining via Supabase Auth</li>
          <li>• Mobile-friendly design for on-the-go updates</li>
          <li>• Built by players, for players</li>
        </ul>
      </section>
    </main>
  );
}