export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <p>
          Artwork data and images from the{' '}
          <a href="https://api.artic.edu/docs/" target="_blank" rel="noreferrer">
            Art Institute of Chicago API
          </a>
          . Data is CC0; descriptions are CC BY 4.0.
        </p>
        <p>Built with React, Redux Toolkit and Vite.</p>
      </div>
    </footer>
  )
}
