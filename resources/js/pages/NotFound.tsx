import { Button } from '../components/ui'
import { useLang } from '../lib/i18n'

/** 404 page. Same markup as the design's "Property not found" state in PropertyDetail. */
export default function NotFound() {
  const { t } = useLang()
  return (
    <section className="container-rem pt-44 pb-32">
      <h1 className="display text-[56px]">{t('Page not found', 'Страницата не е пронајдена')}</h1>
      <Button to="/" className="mt-8" arrow>
        {t('Back to home', 'Назад кон почетна')}
      </Button>
    </section>
  )
}
