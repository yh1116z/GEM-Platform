import { Icon } from '../Icon'
import { brand, startPhoto } from '../content'

type Props = {
  onHaveCode: () => void
  onNoCode: () => void
}

export function StartScreen({ onHaveCode, onNoCode }: Props) {
  return (
    <div className="screen start">
      <header className="home-bar">
        <img className="start-logo" src={brand.logo} alt="Grand Egyptian Museum" width={317} height={308} />
      </header>

      <main className="column start-body">
        <h1 className="large-title" tabIndex={-1} data-screen-title>Welcome To Your GEM</h1>
        <p className="lede">Start the journey you booked, or plan one now.</p>

        <img className="hero-photo start-photo" src={startPhoto.src} alt={startPhoto.alt} width={startPhoto.width} height={startPhoto.height} />

        <div className="start-actions">
          <button className="button button-primary button-block" type="button" onClick={onHaveCode}>
            I have a journey code
            <Icon name="arrow-right" size={20} />
          </button>
          <button className="button button-secondary button-block" type="button" onClick={onNoCode}>
            I don’t have a code
          </button>
        </div>
      </main>
    </div>
  )
}
