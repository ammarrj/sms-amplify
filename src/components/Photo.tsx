import { useEffect, useState } from 'react';
import { photoUrl } from '../lib/api';

export default function Photo({ path, alt }: { path: string; alt: string }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let live = true;
    photoUrl(path)
      .then((u) => live && setUrl(u))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [path]);
  return url ? <img src={url} alt={alt} loading="lazy" /> : <div className="photo-skel" aria-hidden="true" />;
}

export const CarArt = () => (
  <div className="art" aria-hidden="true">
    <svg viewBox="0 0 240 110" fill="currentColor">
      <path d="M14 84l8-24q3-8 12-10l40-6q14-22 40-24h38q22 2 36 24l36 8q14 3 14 18v14z" opacity=".95" />
      <circle cx="68" cy="86" r="17" fill="#0a1a38" />
      <circle cx="68" cy="86" r="8" />
      <circle cx="178" cy="86" r="17" fill="#0a1a38" />
      <circle cx="178" cy="86" r="8" />
      <path d="M96 30h36v20H84q4-14 12-20z" fill="#0a1a38" opacity=".55" />
      <path d="M138 30h14q14 4 22 20h-36z" fill="#0a1a38" opacity=".55" />
    </svg>
  </div>
);
