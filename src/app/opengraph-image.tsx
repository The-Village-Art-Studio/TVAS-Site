import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const alt = 'The Village Art Studio — Toronto Creative Platform for Local Artists';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function OpenGraphImage() {
  let logoSrc: string | null = null;
  try {
    const logoBuffer = await readFile(join(process.cwd(), 'public', 'logo.png'));
    logoSrc = `data:image/png;base64,${logoBuffer.toString('base64')}`;
  } catch {
    logoSrc = null;
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #07131a 0%, #0b2533 55%, #062130 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
          }}
        >
          {logoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoSrc}
              alt="TVAS"
              width={68}
              height={68}
              style={{ borderRadius: '9999px' }}
            />
          ) : null}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: '0.2em',
                color: '#38bdf8',
                textTransform: 'uppercase',
              }}
            >
              Toronto, Ontario
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#e2e8f0' }}>
              tvas.ca
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            maxWidth: '980px',
          }}
        >
          <div
            style={{
              fontSize: 72,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
              color: '#ffffff',
            }}
          >
            The Village Art Studio
          </div>
          <div
            style={{
              fontSize: 30,
              fontWeight: 500,
              lineHeight: 1.35,
              color: '#bae6fd',
            }}
          >
            Amplifying local Toronto artists through Muse &amp; Medium podcast, monthly showcases, and intimate creative experiences.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '28px',
            fontSize: 20,
            fontWeight: 600,
            color: '#94a3b8',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          <span>Podcast</span>
          <span style={{ color: '#0cbcf5' }}>•</span>
          <span>Monthly Showcases</span>
          <span style={{ color: '#0cbcf5' }}>•</span>
          <span>Workshops</span>
          <span style={{ color: '#0cbcf5' }}>•</span>
          <span>Artist Community</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
