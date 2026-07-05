import Link from 'next/link'
import { RiMapPinLine, RiArrowRightLine } from 'react-icons/ri'

const cities = [
  { name: 'Lagos', count: '120+', gradient: 'from-plum-700 to-plum-500' },
  { name: 'Abuja', count: '85+', gradient: 'from-rosegold-600 to-rosegold-400' },
  { name: 'Port Harcourt', count: '60+', gradient: 'from-plum-600 to-blush-400' },
  { name: 'Benin City', count: '40+', gradient: 'from-plum-800 to-plum-600' },
  { name: 'Ibadan', count: '35+', gradient: 'from-rosegold-500 to-rosegold-300' },
  { name: 'Enugu', count: '28+', gradient: 'from-plum-500 to-plum-700' },
  { name: 'Warri', count: '22+', gradient: 'from-blush-400 to-rosegold-500' },
  { name: 'Kaduna', count: '18+', gradient: 'from-plum-700 to-rosegold-600' },
]

export function CitySection() {
  return (
    <section className="bg-plum-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-sm font-semibold text-rosegold-500 uppercase tracking-widest mb-3">Browse by Location</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-plum-950">Find Escorts Near You</h2>
          </div>
          <Link
            href="/discover"
            className="hidden sm:flex items-center gap-2 text-sm font-semibold text-plum-700 hover:text-rosegold-500 transition-colors"
          >
            View All <RiArrowRightLine className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {cities.map(city => (
            <Link
              key={city.name}
              href={`/discover?city=${encodeURIComponent(city.name)}`}
              className="group rounded-2xl bg-white border border-plum-100 p-5 hover:shadow-velvet hover:-translate-y-0.5 transition-all duration-200"
            >
              <div
                className={`h-11 w-11 rounded-xl bg-gradient-to-br ${city.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}
              >
                <RiMapPinLine className="h-5 w-5 text-white" />
              </div>
              <p className="font-bold text-plum-900 text-sm mb-1">{city.name}</p>
              <p className="text-xs font-semibold text-rosegold-500">{city.count} Escorts</p>
            </Link>
          ))}
        </div>

        <div className="mt-6 text-center sm:hidden">
          <Link href="/discover" className="text-sm font-semibold text-plum-700 hover:text-rosegold-500 transition-colors">
            View all locations →
          </Link>
        </div>
      </div>
    </section>
  )
}
