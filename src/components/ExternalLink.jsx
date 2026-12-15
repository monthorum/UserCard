import { isSafeHttpsUrl } from '../lib/url.js';

/** Link to another site: only https, opened in a new tab without leaking window.opener. */
export default function ExternalLink({ href, children, className }) {
  if (!isSafeHttpsUrl(href)) return <span className={className}>{children}</span>;
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
