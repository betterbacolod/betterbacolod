import fuelData from '../../../data/transparency/fuel-prices.json';

const reportDate = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function weekLabel(date: string) {
  const start = new Date(`${date}T00:00:00Z`);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 6);
  return reportDate.formatRange(start, end);
}

function priceRange({
  priceMin,
  priceMax,
}: {
  priceMin: number;
  priceMax: number;
}) {
  const peso = (amount: number) => `₱${amount.toFixed(2)}`;
  return priceMin === priceMax
    ? peso(priceMin)
    : `${peso(priceMin)}–${peso(priceMax)}`;
}

export default function FuelReportSummary() {
  const latestWeek = fuelData.lastUpdated;
  return (
    <section className="my-8 rounded-xl border border-gray-200 bg-white p-5">
      <h2 className="mb-2 text-lg font-semibold">
        Bacolod pump prices: {weekLabel(latestWeek)}
      </h2>
      <p className="mb-3 text-sm text-gray-600">
        Pesos per liter from brands listed in the Department of Energy (DOE)
        report. These are weekly observations, not live station prices.
      </p>
      <table className="w-full text-left text-sm">
        <thead>
          <tr>
            <th className="py-2 pr-3" scope="col">
              Fuel
            </th>
            <th className="py-2" scope="col">
              Reported price (₱/L)
            </th>
          </tr>
        </thead>
        <tbody>
          {fuelData.filters.fuelTypes.map((grade) => {
            const latest = fuelData.snapshots.find(
              (row) => row.fuelType === grade && row.stale !== true,
            );
            const current = latest?.date === latestWeek;
            return (
              <tr className="border-t border-gray-100 align-top" key={grade}>
                <th className="py-2 pr-3 font-medium" scope="row">
                  {grade}
                </th>
                <td className="py-2">
                  {current ? priceRange(latest) : 'Not reported'}
                  {!current && latest && (
                    <span className="block text-xs text-gray-600">
                      Last reported {weekLabel(latest.date)}:{' '}
                      {priceRange(latest)}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <a
        className="mt-3 inline-block text-sm text-primary-700 underline"
        href={fuelData.sourceUrl}
      >
        Source: DOE Visayas retail pump price reports
      </a>
    </section>
  );
}
