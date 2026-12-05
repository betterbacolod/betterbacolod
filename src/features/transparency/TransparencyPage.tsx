import {
  Building2,
  ChartNoAxesCombined,
  ChevronRight,
  Droplets,
  ExternalLink,
  FileSearch,
  FileText,
  FolderOpen,
  Fuel,
  Landmark,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../../components/SEO';
import { Card, CardContent } from '../../components/ui/Card';
import { Heading } from '../../components/ui/Heading';
import Section from '../../components/ui/Section';
import { Text } from '../../components/ui/Text';
import { pageStructuredData } from '../../data/siteMetadata';
import budgetData from '../../data/transparency/budget-region6.json';
import { cn } from '../../lib/utils';
import CityBudgetSection from './components/CityBudgetSection';
import FloodControlSection from './components/FloodControlSection';
import FuelPricesSection from './components/FuelPricesSection';

const CityFinancesSection = lazy(
  () => import('./city-finances/CityFinancesSection'),
);

const categories: {
  slug: string;
  name: string;
  icon: typeof Building2;
  description: string;
  href?: string;
}[] = [
  {
    slug: 'flood-control',
    name: 'Flood Control Projects',
    icon: Droplets,
    description: '39 DPWH flood control projects in Bacolod City',
  },
  {
    slug: 'fuel-prices',
    name: 'Fuel Price Watch',
    icon: Fuel,
    description: 'Weekly DOE retail fuel prices in Bacolod City',
  },
  {
    slug: 'reports',
    name: 'Budget & Procurement',
    icon: FileText,
    description: 'Regional budget allocation and government contracts',
  },
  {
    slug: 'infrastructure',
    name: 'Infrastructure (DIME)',
    icon: Building2,
    description: 'Major infrastructure projects tracking',
  },
  {
    slug: 'city-budget',
    name: 'City Budget',
    icon: Landmark,
    description: 'Bacolod’s proposed annual budgets and funding trends',
  },
  {
    slug: 'city-finances',
    name: 'City Finances & COA Audits',
    icon: ChartNoAxesCombined,
    description: 'Reported city finances and Commission on Audit findings',
  },
  {
    slug: 'national-projects',
    name: '2027 National Projects',
    icon: FileSearch,
    description: 'Compare proposed DPWH projects across Bacolod and NIR',
    href: '/transparency/national-projects',
  },
  {
    slug: 'department-budgets',
    name: '2027 Department Budgets',
    icon: FolderOpen,
    description: 'DepEd, DOH, and DSWD proposals with Bacolod and NIR entries',
    href: '/transparency/department-budgets',
  },
];

const tileFocus =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600';
const mobileTile = `flex min-h-20 w-full items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 text-left hover:bg-primary-50 ${tileFocus}`;
const desktopTile = `h-full rounded-lg border border-gray-200 border-t-4 border-t-primary-500 bg-white p-5 text-left shadow-sm transition-shadow hover:shadow-md ${tileFocus}`;

function TileBody({
  category,
  active = false,
  mobile = false,
}: {
  category: (typeof categories)[number];
  active?: boolean;
  mobile?: boolean;
}) {
  const Icon = category.icon;
  return (
    <>
      <span
        className={`shrink-0 rounded-md ${mobile ? 'p-2' : 'p-3'} ${active ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-700'}`}
      >
        <Icon className={mobile ? 'h-5 w-5' : 'h-6 w-6'} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`block font-semibold text-gray-900 ${mobile ? 'text-base' : 'text-lg'}`}
        >
          {category.name}
        </span>
        <span className="mt-1 block text-sm leading-5 text-gray-600">
          {category.description}
        </span>
      </span>
      {mobile && (
        <ChevronRight
          aria-hidden="true"
          className={`h-5 w-5 shrink-0 text-gray-500 motion-safe:transition-transform ${active ? 'rotate-90' : ''}`}
        />
      )}
    </>
  );
}

const Transparency: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const expandedContentRef = useRef<HTMLDivElement>(null);
  const shouldScrollToContent = useRef(false);

  const handleSectionClick = (slug: string, scrollAfterOpen = false) => {
    shouldScrollToContent.current = activeSection !== slug && scrollAfterOpen;
    setActiveSection(activeSection === slug ? null : slug);
  };

  useEffect(() => {
    if (!activeSection || !shouldScrollToContent.current) return;
    expandedContentRef.current?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
      block: 'start',
    });
    shouldScrollToContent.current = false;
  }, [activeSection]);

  const renderContent = () => {
    if (activeSection === 'flood-control') return <FloodControlSection />;
    if (activeSection === 'fuel-prices') return <FuelPricesSection />;
    if (activeSection === 'infrastructure') return <InfrastructureSection />;
    if (activeSection === 'reports') return <ReportsSection />;
    if (activeSection === 'city-budget') return <CityBudgetSection />;
    if (activeSection === 'city-finances')
      return (
        <Suspense
          fallback={
            <p role="status" className="py-6 text-slate-600">
              Loading city finances…
            </p>
          }
        >
          <CityFinancesSection />
        </Suspense>
      );
    return null;
  };

  return (
    <>
      <SEO
        title="Bacolod Transparency Data"
        description="Explore Bacolod City budgets, financial reports and COA audits, DOE fuel prices, public projects, and procurement."
        keywords="Bacolod transparency, Bacolod fuel prices, Bacolod gas prices, Bacolod diesel price, Bacolod flood control, DPWH Bacolod"
        url="/transparency"
        structuredData={pageStructuredData(
          '/transparency',
          'Bacolod Transparency Data',
          'Explore Bacolod City budgets, financial reports and COA audits, DOE fuel prices, public projects, and procurement.',
        )}
      />
      <Section className="min-h-[60vh]">
        <div className="text-center mb-6 md:mb-10">
          <Heading level={1} className="text-2xl md:text-3xl lg:text-4xl">
            Transparency
          </Heading>
          <Text className="text-gray-600 max-w-2xl mx-auto text-sm md:text-base">
            Explore Bacolod City’s proposed budgets, reported finances,
            government projects, and procurement data.
          </Text>
          <Link
            to="/bacolod-fuel-prices"
            className="inline-flex mt-3 text-sm text-primary-600 hover:underline"
          >
            View the Bacolod fuel prices guide
          </Link>
        </div>

        {/* Mobile: List Tiles */}
        <div className="lg:hidden space-y-2">
          {categories.map((cat) => {
            const isActive = activeSection === cat.slug;
            if (cat.href)
              return (
                <Link key={cat.slug} to={cat.href} className={mobileTile}>
                  <TileBody category={cat} mobile />
                </Link>
              );
            return (
              <div key={cat.slug}>
                <button
                  type="button"
                  className={cn(
                    mobileTile,
                    isActive &&
                      'border-primary-500 bg-primary-50 rounded-b-none',
                  )}
                  onClick={() => handleSectionClick(cat.slug)}
                  aria-expanded={isActive}
                >
                  <TileBody category={cat} mobile active={isActive} />
                </button>
                {isActive && (
                  <Card className="rounded-t-none border-t-0 border-primary-500">
                    <CardContent className="p-4">{renderContent()}</CardContent>
                  </Card>
                )}
              </div>
            );
          })}
        </div>

        {/* Desktop: Card Grid + Content Below */}
        <div className="hidden lg:block">
          <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
            {categories.map((cat) => {
              const isActive = activeSection === cat.slug;
              if (cat.href)
                return (
                  <Link
                    key={cat.slug}
                    to={cat.href}
                    className={`${desktopTile} flex items-start gap-3`}
                  >
                    <TileBody category={cat} />
                  </Link>
                );
              return (
                <button
                  key={cat.slug}
                  type="button"
                  className={cn(
                    desktopTile,
                    'flex items-start gap-3',
                    isActive && 'border-primary-600 ring-2 ring-primary-200',
                  )}
                  onClick={() => handleSectionClick(cat.slug, true)}
                  aria-expanded={isActive}
                >
                  <TileBody category={cat} active={isActive} />
                </button>
              );
            })}
          </div>

          {activeSection && (
            <div ref={expandedContentRef} className="mt-8 scroll-mt-24">
              <Card>
                <CardContent className="p-6">{renderContent()}</CardContent>
              </Card>
            </div>
          )}
        </div>
      </Section>
    </>
  );
};

// Infrastructure Section - Links to BetterGov DIME
const InfrastructureSection = () => (
  <div className="space-y-4">
    <p className="text-gray-600 text-sm">
      Track major infrastructure projects through the DPWH Digital Information
      for Monitoring and Evaluation (DIME) system. Data is loaded live from the
      DPWH database.
    </p>

    <div className="flex flex-wrap gap-2">
      <a
        href="https://visualizations.bettergov.ph/dime?city=BACOLOD+CITY"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-600 text-white rounded text-sm hover:bg-primary-700"
      >
        Bacolod City Projects <ExternalLink className="h-3 w-3" />
      </a>
      <a
        href="https://visualizations.bettergov.ph/dime?province=NEGROS+OCCIDENTAL"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 px-3 py-1.5 border border-primary-600 text-primary-600 rounded text-sm hover:bg-primary-50"
      >
        Negros Occidental <ExternalLink className="h-3 w-3" />
      </a>
    </div>

    <p className="text-xs text-gray-500">
      Source:{' '}
      <a
        href="https://dime.dpwh.gov.ph"
        target="_blank"
        rel="noopener noreferrer"
        className="underline"
      >
        DPWH DIME
      </a>{' '}
      via{' '}
      <a
        href="https://bettergov.ph"
        target="_blank"
        rel="noopener noreferrer"
        className="underline"
      >
        BetterGov.ph
      </a>{' '}
      • Report issues:{' '}
      <a
        href="https://sumbongsapangulo.ph/"
        target="_blank"
        rel="noopener noreferrer"
        className="underline"
      >
        sumbongsapangulo.ph
      </a>
    </p>
  </div>
);

const ReportsSection = () => {
  // Determine max value dynamically + 10% buffer
  const maxBudget = Math.max(...budgetData.data.map((d) => d.gaa));
  const chartCeiling = maxBudget * 1.1;

  return (
    <div className="space-y-6">
      {/* Procurement */}
      <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <ShoppingCart className="h-4 w-4 text-primary-600" />
          <h3 className="text-sm font-semibold text-primary-800 uppercase tracking-wide">
            Government Procurement
          </h3>
        </div>
        <p className="text-sm text-primary-700 mb-3">
          View all government bids, awards, and contracts in Negros Occidental.
          Track how public funds are spent.
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href="https://transparency.bettergov.ph/locations/Negros%20Occidental"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-600 text-white rounded text-sm hover:bg-primary-700"
          >
            View Negros Occidental Procurement{' '}
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://www.philgeps.gov.ph"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-primary-600 text-primary-700 rounded text-sm hover:bg-primary-100"
          >
            PhilGEPS Portal <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Budget Chart */}
      <div>
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-300">
          <TrendingUp className="h-4 w-4 text-gray-600" />
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
            Region VI Budget (GAA)
          </h3>
        </div>
        <p className="text-xs text-gray-500 mb-3">
          General Appropriations Act allocation for Western Visayas (includes
          Bacolod City)
        </p>
        <div className="space-y-2">
          {budgetData.data.slice(-4).map((item) => (
            <div key={item.year} className="flex items-center gap-3">
              <span className="text-sm text-gray-600 w-12">{item.year}</span>
              <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                <div
                  className="bg-primary-500 h-full rounded-full flex items-center justify-end pr-2"
                  style={{ width: `${(item.gaa / chartCeiling) * 100}%` }}
                >
                  <span className="text-xs text-white font-medium">
                    ₱{(item.gaa / 1e9).toFixed(0)}B
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <a
          href="https://transparency.bettergov.ph/budget/regional"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-primary-600 hover:underline mt-2"
        >
          View full budget data <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {/* Audit & Accountability */}
      <div>
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-300">
          <FileSearch className="h-4 w-4 text-gray-600" />
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
            Audit & Accountability
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            href="https://www.coa.gov.ph"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors"
          >
            <div className="p-2 bg-primary-100 rounded-lg text-primary-600">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <p className="font-medium text-gray-900 text-sm">
                COA Audit Reports
              </p>
              <p className="text-xs text-gray-500">
                Commission on Audit findings
              </p>
            </div>
          </a>
          <a
            href="https://www.foi.gov.ph"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors"
          >
            <div className="p-2 bg-primary-100 rounded-lg text-primary-600">
              <FolderOpen className="h-4 w-4" />
            </div>
            <div>
              <p className="font-medium text-gray-900 text-sm">
                Freedom of Information
              </p>
              <p className="text-xs text-gray-500">
                Request government documents
              </p>
            </div>
          </a>
        </div>
      </div>

      <p className="text-xs text-gray-500 pt-2">
        Source:{' '}
        <a
          href="https://dbm.gov.ph"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          DBM
        </a>{' '}
        via{' '}
        <a
          href="https://bettergov.ph"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          BetterGov.ph
        </a>{' '}
        • Report issues:{' '}
        <a
          href="https://sumbongsapangulo.ph/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          sumbongsapangulo.ph
        </a>
      </p>
    </div>
  );
};

export default Transparency;
