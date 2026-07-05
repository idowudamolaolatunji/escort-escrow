'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { geoMercator } from 'd3-geo'
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps'
import worldAtlas from 'world-atlas/countries-110m.json'
import { RiMapPinLine, RiArrowRightLine } from 'react-icons/ri'

const ease = [0.22, 1, 0.36, 1] as const

// Nigeria's ISO 3166-1 numeric code in the world-atlas TopoJSON dataset
const NIGERIA_ID = '566'

// shared with the HTML tooltip-overlay projection below, so pins + tooltips agree
const MAP_WIDTH = 800
const MAP_HEIGHT = 600
const MAP_CENTER: [number, number] = [8.3, 9.0]
const MAP_SCALE = 3800

// real [lng, lat] coordinates — used to place markers precisely on the projected map
const cities = [
  { name: 'Lagos',         count: '120+', coords: [3.3792, 6.5244] as [number, number], big: true },
  { name: 'Abuja',         count: '85+',  coords: [7.4898, 9.0765] as [number, number], big: true },
  { name: 'Port Harcourt', count: '60+',  coords: [7.0134, 4.8156] as [number, number] },
  { name: 'Benin City',    count: '40+',  coords: [5.6037, 6.3350] as [number, number] },
  { name: 'Ibadan',        count: '35+',  coords: [3.9470, 7.3775] as [number, number] },
  { name: 'Enugu',         count: '28+',  coords: [7.5139, 6.4483] as [number, number] },
  { name: 'Warri',         count: '22+',  coords: [5.7500, 5.5167] as [number, number] },
  { name: 'Kaduna',        count: '18+',  coords: [7.4383, 10.5222] as [number, number] },
]

export function CitySection() {
  const router = useRouter()
  // "hovered" = live mouse hover (desktop); "active" = tapped-open (touch, no hover event)
  const [hoveredCity, setHoveredCity] = useState<string | null>(null)
  const [activeCity, setActiveCity] = useState<string | null>(null)

  // percentage position of each city, computed with the exact same projection
  // ComposableMap uses internally, so the HTML tooltip overlay lines up with the SVG pins
  const positions = useMemo(() => {
    const projection = geoMercator()
      .center(MAP_CENTER)
      .scale(MAP_SCALE)
      .translate([MAP_WIDTH / 2, MAP_HEIGHT / 2])

    return cities.map(city => {
      const point = projection(city.coords) ?? [0, 0]
      return { ...city, xPct: (point[0] / MAP_WIDTH) * 100, yPct: (point[1] / MAP_HEIGHT) * 100 }
    })
  }, [])

  const goToCity = (name: string) => router.push(`/discover?city=${encodeURIComponent(name)}`)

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

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* ── Nigeria map with live location pins ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease }}
            className="lg:col-span-2 relative rounded-3xl bg-white border border-plum-100 shadow-velvet p-6 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-bold text-plum-900 uppercase tracking-wide">Nigeria</p>
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-rosegold-600">
                <span className="h-1.5 w-1.5 rounded-full bg-rosegold-500 animate-pulse" />
                Live availability
              </span>
            </div>

            {/* Tapping empty map space dismisses a tapped-open (mobile) tooltip */}
            <div
              className="relative aspect-[4/3] w-full"
              onClick={() => setActiveCity(null)}
            >
              <ComposableMap
                projection="geoMercator"
                projectionConfig={{ center: MAP_CENTER, scale: MAP_SCALE }}
                width={MAP_WIDTH}
                height={MAP_HEIGHT}
                style={{ width: '100%', height: '100%' }}
              >
                <defs>
                  <filter id="city-map-shadow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#2D1B3D" floodOpacity="0.12" />
                  </filter>
                </defs>

                <Geographies geography={worldAtlas}>
                  {({ geographies }) =>
                    geographies
                      .filter(geo => geo.id === NIGERIA_ID)
                      .map(geo => (
                        <Geography
                          key={geo.rsmKey}
                          geography={geo}
                          className="fill-plum-50 stroke-plum-200 outline-none"
                          strokeWidth={1.2}
                          style={{ default: { filter: 'url(#city-map-shadow)' } }}
                        />
                      ))
                  }
                </Geographies>

                {/* purely decorative — the real interactive hit area + tooltip is the HTML overlay below */}
                {positions.map(city => (
                  <Marker key={city.name} coordinates={city.coords}>
                    <circle
                      r={city.big ? 9 : 6.5}
                      className="fill-rosegold-400 opacity-60 animate-ping pointer-events-none"
                    />
                    <circle
                      r={city.big ? 6.5 : 4.5}
                      className="fill-rosegold-500 stroke-white pointer-events-none"
                      strokeWidth={2}
                    />
                  </Marker>
                ))}
              </ComposableMap>

              {positions.map(city => {
                const isOpen = hoveredCity === city.name || activeCity === city.name
                return (
                  <div
                    key={city.name}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${city.xPct}%`, top: `${city.yPct}%` }}
                  >
                    <button
                      type="button"
                      aria-label={`View escorts in ${city.name}`}
                      onMouseEnter={() => setHoveredCity(city.name)}
                      onMouseLeave={() => setHoveredCity(null)}
                      onFocus={() => setHoveredCity(city.name)}
                      onBlur={() => setHoveredCity(null)}
                      onClick={e => {
                        e.stopPropagation()
                        // desktop: hover already previewed it, so a click goes straight there.
                        // touch: no hover event fires first, so the first tap just opens the tooltip.
                        if (hoveredCity === city.name) goToCity(city.name)
                        else setActiveCity(prev => (prev === city.name ? null : city.name))
                      }}
                      className="block h-8 w-8 -m-4 rounded-full"
                    />

                    <div
                      className={`pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap rounded-lg bg-plum-950 px-3 py-2 shadow-velvet-lg transition-all duration-150 z-10 ${
                        isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                      }`}
                    >
                      <p className="text-xs font-semibold text-champagne-100 leading-none">{city.name}</p>
                      <p className="text-[10px] text-rosegold-400 leading-none mt-1">{city.count} Escorts</p>
                      <button
                        type="button"
                        tabIndex={isOpen ? 0 : -1}
                        onClick={e => {
                          e.stopPropagation()
                          goToCity(city.name)
                        }}
                        className={`mt-1.5 text-[10px] font-semibold text-champagne-100 underline decoration-rosegold-400 underline-offset-2 hover:text-rosegold-300 ${
                          isOpen ? 'pointer-events-auto' : 'pointer-events-none'
                        }`}
                      >
                        View escorts →
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.div>

          {/* ── City list ── */}
          <div className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-3 gap-4 content-start">
            {cities.map((city, i) => (
              <motion.div
                key={city.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.06, ease }}
              >
                <Link
                  href={`/discover?city=${encodeURIComponent(city.name)}`}
                  className="group block rounded-2xl bg-white border border-plum-100 p-5 hover:shadow-velvet hover:-translate-y-0.5 transition-all duration-200"
                >
                  <RiMapPinLine className="h-5 w-5 text-rosegold-500" />
                  <p className="font-bold text-plum-900 text-sm mb-1">{city.name}</p>
                  <p className="text-xs font-semibold text-rosegold-500">{city.count} Escorts</p>
                </Link>
              </motion.div>
            ))}
          </div>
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
