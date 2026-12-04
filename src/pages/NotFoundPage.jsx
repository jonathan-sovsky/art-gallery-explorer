import { Link } from 'react-router-dom'

export default function NotFoundPage({ message = 'That page doesn’t exist.' }) {
  return (
    <div className="container page-pad empty empty--page">
      <title>Not found · Gallery Explorer</title>
      <p className="eyebrow">404</p>
      <h1 className="page-title">Nothing hanging here</h1>
      <p>{message}</p>
      <Link to="/" className="button">
        Back to the gallery
      </Link>
    </div>
  )
}
