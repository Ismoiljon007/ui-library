import { Button } from '@heroui/react'

export function ButtonPage() {
  return (
    <div>
      <section data-example="button-primary" className="example"><Button>Primary</Button></section>
      <section data-example="button-secondary" className="example"><Button variant="secondary">Secondary</Button></section>
      <section data-example="button-tertiary" className="example"><Button variant="tertiary">Tertiary</Button></section>
      <section data-example="button-danger" className="example"><Button variant="danger">Danger</Button></section>
      <section data-example="button-danger-soft" className="example"><Button variant="danger-soft">Danger soft</Button></section>
      <section data-example="button-ghost" className="example"><Button variant="ghost">Ghost</Button></section>
      <section data-example="button-outline" className="example"><Button variant="outline">Outline</Button></section>
      <section data-example="button-sm" className="example"><Button size="sm">Small</Button></section>
      <section data-example="button-lg" className="example"><Button size="lg">Large</Button></section>
      <section data-example="button-icon-only" className="example">
        <Button isIconOnly aria-label="Settings">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        </Button>
      </section>
      <section data-example="button-full-width" className="example example--wide"><Button fullWidth>Full width</Button></section>
      <section data-example="button-disabled" className="example"><Button isDisabled>Disabled</Button></section>
      <section data-example="button-pending" className="example"><Button isPending>Saving</Button></section>
    </div>
  )
}
