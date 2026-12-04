export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <p>
          Artwork data and images from the{' '}
          <a href="https://openaccess-api.clevelandart.org/" target="_blank" rel="noreferrer">
            Cleveland Museum of Art Open Access API
          </a>
          , released under CC0.
        </p>
        <p>Built with React, Redux Toolkit and Vite.</p>
      </div>
    </footer>
  )
}
