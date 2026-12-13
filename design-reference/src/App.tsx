import Footer from './components/Footer'
import Header from './components/Header'
import { LangProvider } from './lib/i18n'
import { useRoute } from './lib/router'
import { SavedProvider } from './lib/saved'
import About from './pages/About'
import Contact from './pages/Contact'
import Home from './pages/Home'
import Management from './pages/Management'
import Pricing from './pages/Pricing'
import Properties from './pages/Properties'
import PropertyDetail from './pages/PropertyDetail'
import ServiceDetail from './pages/ServiceDetail'
import Services from './pages/Services'

function Page() {
  const route = useRoute()
  const [a, b] = route.path
  const key = route.path.join('/') + '?' + route.query.toString()
  let page
  if (!a) page = <Home />
  else if (a === 'properties') page = <Properties route={route} />
  else if (a === 'property' && b) page = <PropertyDetail id={b} />
  else if (a === 'services' && b) page = <ServiceDetail slug={b} />
  else if (a === 'services') page = <Services />
  else if (a === 'management') page = <Management />
  else if (a === 'pricing') page = <Pricing />
  else if (a === 'about') page = <About />
  else if (a === 'contact') page = <Contact route={route} />
  else page = <Home />
  return (
    <>
      <Header route={route} />
      <main key={key}>{page}</main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <LangProvider>
      <SavedProvider>
        <Page />
      </SavedProvider>
    </LangProvider>
  )
}
