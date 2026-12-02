import { ArrowRight, ExternalLink } from 'lucide-react';
import { useI18n } from '../i18n';

interface GridProduct {
  id: string;
  title: string;
  logoUrl?: string;
  liveUrl?: string;
  domainLabel?: string;
}

interface Props {
  products: GridProduct[];
  onOpenProduct: (id: string) => void;
}

// Optional product screenshots: src/assets/products/<product-id>.(jpg|jpeg|png|webp)
const COVERS = import.meta.glob('../assets/products/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

function coverFor(id: string): string | undefined {
  const key = Object.keys(COVERS).find((k) => {
    const name = k.split('/').pop() ?? '';
    return name.replace(/\.[^.]+$/, '') === id;
  });
  return key ? COVERS[key] : undefined;
}

// Soft brand tint behind the picture area when no screenshot exists yet
const TINTS: Record<string, string> = {
  'jamjoom-online': 'from-[#e8f0fb] to-[#e6f4ea]',
  'eotra-menu': 'from-[#fff1e8] to-[#ffe3d1]',
  neoshe: 'from-[#e9e9ec] to-[#e9e9ec]',
  ibosh: 'from-[#ececec] to-[#d9d9d9]',
  lidya: 'from-[#e9e9ec] to-[#e9e9ec]',
  tradespilot: 'from-[#e3f5ef] to-[#cdeee3]',
};

// Square-ish logo marks need more height than wide wordmarks
const LOGO_SIZE: Record<string, string> = {
  lidya: 'h-[68px] sm:h-[84px]',
  tradespilot: 'h-[56px] sm:h-[68px]',
};

// Products whose picture is dark: show their logo in white
const DARK = new Set(['tradespilot']);

// Products whose picture is a photo: add a soft white fade behind the logo
// Photos with a plain white backdrop: multiply onto a soft grey card
const WHITE_BG = new Set(['neoshe', 'lidya']);
const PHOTO = new Set(['eotra-menu', 'ibosh', 'jamjoom-online']);
// These cover pictures already contain their logo, so the card must not add a second one on top
const LOGO_IN_IMAGE = new Set(['neoshe']);

export function ProductCover({
  product,
  className = 'aspect-[4/5]',
  hoverZoom = false,
  children,
}: {
  product: GridProduct;
  className?: string;
  hoverZoom?: boolean;
  children?: React.ReactNode;
}) {
  const cover = coverFor(product.id);
  const zoom = hoverZoom ? 'transition-transform duration-700 ease-out group-hover:scale-[1.04]' : '';
  return (
    <div
      className={`relative rounded-3xl overflow-hidden bg-gradient-to-br ${
        TINTS[product.id] ?? 'from-gray-100 to-gray-200'
      } ${className}`}
    >
      {cover ? (
        <img
          src={cover}
          alt={`${product.title} preview`}
          className={`absolute inset-0 w-full h-full object-cover object-top ${WHITE_BG.has(product.id) ? 'mix-blend-multiply ' : ''}${zoom}`}
        />
      ) : (
        <div
          className="absolute inset-0 opacity-70"
          aria-hidden="true"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.12) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />
      )}

      {cover && PHOTO.has(product.id) && (
        <div
          className="absolute inset-x-0 top-0 h-[34%] bg-gradient-to-b from-white/90 via-white/55 to-transparent pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Logo, top-center inside the image (no card behind it) */}
      {!LOGO_IN_IMAGE.has(product.id) && (
      <div className="absolute inset-x-0 top-0 flex items-start justify-center p-5 pointer-events-none">
        <div
          className={`flex items-center pt-2 ${
            hoverZoom ? 'transition-transform duration-500 ease-out group-hover:scale-[1.04]' : ''
          }`}
        >
          {product.logoUrl ? (
            <img
              src={product.logoUrl}
              alt={`${product.title} logo`}
              className={`${LOGO_SIZE[product.id] ?? 'h-9 sm:h-10'} w-auto max-w-[260px] object-contain ${DARK.has(product.id) ? 'brightness-0 invert' : ''}`}
            />
          ) : (
            <span className="text-[17px] font-semibold text-gray-900">{product.title}</span>
          )}
        </div>
      </div>
      )}

      {children}
    </div>
  );
}

// Real screenshots of each live site: src/assets/products/screens/<id>-1..3.jpg (desktop) and <id>-m.jpg (phone)
const SCREENS = import.meta.glob('../assets/products/screens/*.jpg', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

export function screensFor(id: string): { desktop: string[]; mobile: string[] } {
  const get = (suffix: string) => {
    const key = Object.keys(SCREENS).find((k) => (k.split('/').pop() ?? '') === `${id}-${suffix}.jpg`);
    return key ? SCREENS[key] : undefined;
  };
  return {
    desktop: ['1', '2', '3'].map(get).filter((x): x is string => !!x),
    // phone shots: <id>-m.jpg, then any language variant such as <id>-m-ar.jpg
    mobile: [get('m'), get('m-ar')].filter((x): x is string => !!x),
  };
}

export function ProductCard({
  product,
  onOpenProduct,
}: {
  product: GridProduct;
  onOpenProduct: (id: string) => void;
}) {
  const { t } = useI18n();
  return (
      <article
        key={product.id}
        onClick={() => onOpenProduct(product.id)}
        className="group cursor-pointer"
      >
        {/* Picture of the product, logo sits inside it */}
        <ProductCover product={product} className="aspect-[4/5]" hoverZoom>
          {/* Same expanding pill button */}
          <div className="absolute bottom-5 left-5 h-9 w-9 group-hover:w-[158px] bg-gray-900 text-white rounded-full flex items-center pl-4 pr-[11px] overflow-hidden transition-all duration-300 ease-in-out shadow-sm">
            <span className="text-[13px] font-medium text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 group-hover:delay-100">
              {t('Open page')}
            </span>
            <span className="absolute right-[11px] top-1/2 -translate-y-1/2 flex items-center justify-center">
              <ArrowRight
                size={14}
                className="shrink-0 text-white -rotate-45 group-hover:rotate-0 transition-transform duration-300"
              />
            </span>
          </div>
        </ProductCover>

        {/* Title + domain */}
        <div className="mt-4 flex items-baseline justify-between gap-3">
          <h3 className="text-[16px] sm:text-[18px] font-semibold text-gray-900 group-hover:text-[#0400F5] transition-colors">
            {product.title}
          </h3>
          {product.liveUrl && (
            <a
              href={product.liveUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-gray-500 hover:text-[#0400F5] shrink-0"
            >
              <span>{product.domainLabel}</span>
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      </article>
  );
}

export function ProductsGrid({ products, onOpenProduct }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 lg:gap-8">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onOpenProduct={onOpenProduct} />
      ))}
    </div>
  );
}
