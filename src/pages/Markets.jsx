
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  TrendingUp,
  TrendingDown,
  BarChart3,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const assets = [
  { name: "Bitcoin", symbol: "BTC", id: "bitcoin" },
  { name: "Ethereum", symbol: "ETH", id: "ethereum" },
  { name: "Solana", symbol: "SOL", id: "solana" },
  { name: "BNB", symbol: "BNB", id: "binancecoin" },
  { name: "XRP", symbol: "XRP", id: "ripple" },
  { name: "Cardano", symbol: "ADA", id: "cardano" },
];

const periods = {
  "1D": 1,
  "1W": 7,
  "1M": 30,
  "1Y": 365,
};

function formatPrice(price) {
  if (price == null) return "Loading...";

  return price.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: price < 1 ? 6 : 2,
  });
}

export default function Markets() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("BTC");
  const [period, setPeriod] = useState("1D");

  const [marketAssets, setMarketAssets] = useState(
    assets.map((asset) => ({
      ...asset,
      price: null,
      change: null,
    }))
  );

  const [chartData, setChartData] = useState([]);
  const [loadingPrices, setLoadingPrices] = useState(true);
  const [loadingChart, setLoadingChart] = useState(true);
  const [marketError, setMarketError] = useState("");
  const [chartError, setChartError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const filteredAssets = useMemo(
    () =>
      marketAssets.filter(
        (asset) =>
          asset.name.toLowerCase().includes(search.toLowerCase()) ||
          asset.symbol.toLowerCase().includes(search.toLowerCase())
      ),
    [marketAssets, search]
  );

  const selectedAsset =
    marketAssets.find((asset) => asset.symbol === selected) ||
    marketAssets[0];

  // Fetch current prices and 24-hour changes.
  useEffect(() => {
    let active = true;

    async function fetchPrices() {
      try {
        const ids = assets.map((asset) => asset.id).join(",");

        const response = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
        );

        if (!response.ok) {
          throw new Error("Unable to fetch market prices.");
        }

        const data = await response.json();

        if (!active) return;

        setMarketAssets(
          assets.map((asset) => ({
            ...asset,
            price: data[asset.id]?.usd ?? null,
            change: data[asset.id]?.usd_24h_change ?? null,
          }))
        );

        setMarketError("");
        setLastUpdated(new Date());
      } catch (error) {
        if (active) {
          setMarketError(error.message);
        }
      } finally {
        if (active) setLoadingPrices(false);
      }
    }

    fetchPrices();

    const interval = setInterval(fetchPrices, 60000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Fetch historical chart data for the selected asset and period.
  useEffect(() => {
    let active = true;

    async function fetchChart() {
      setLoadingChart(true);
      setChartError("");
      setChartData([]);

      try {
        const asset = assets.find(
          (item) => item.symbol === selected
        );

        if (!asset) throw new Error("Asset not found.");

        const days = periods[period];

        const response = await fetch(
          `https://api.coingecko.com/api/v3/coins/${asset.id}/market_chart?vs_currency=usd&days=${days}`
        );

        if (!response.ok) {
          throw new Error(
            "Unable to load chart. Please try again shortly."
          );
        }

        const data = await response.json();

        if (!active) return;

        const formatted = (data.prices || []).map(
          ([timestamp, price]) => ({
            time: new Date(timestamp).toLocaleString(
              "en-US",
              period === "1D"
                ? { hour: "2-digit", minute: "2-digit" }
                : { month: "short", day: "numeric" }
            ),
            price,
          })
        );

        setChartData(formatted);

        if (formatted.length === 0) {
          setChartError("No chart data is currently available.");
        }
      } catch (error) {
        if (active) setChartError(error.message);
      } finally {
        if (active) setLoadingChart(false);
      }
    }

    fetchChart();

    return () => {
      active = false;
    };
  }, [selected, period]);

  return (
    <main className="markets-page">
      <header className="markets-header">
        <div>
          <span className="section-label">SPACEX FINANCE MARKETS</span>
          <h1>Market Overview</h1>
          <p>Explore cryptocurrency prices and market charts.</p>
        </div>

        <span className="market-demo-label">LIVE MARKET DATA</span>
      </header>

      <div className="market-disclaimer">
        Market prices and historical charts are supplied by
        CoinGecko and refreshed periodically. Data may be delayed.
        This is an independent market information page, not an
        exchange or investment recommendation.
      </div>

      {marketError && (
        <p className="investment-error">{marketError}</p>
      )}

      <section className="market-chart-panel">
        <div className="chart-heading">
          <div>
            <span className="chart-symbol">
              {selectedAsset.symbol}
            </span>

            <h2>{selectedAsset.name}</h2>

            <p>
              ${formatPrice(selectedAsset.price)} USD
            </p>

            {selectedAsset.change != null && (
              <span
                className={
                  selectedAsset.change >= 0
                    ? "market-up"
                    : "market-down"
                }
              >
                {selectedAsset.change >= 0 ? "+" : ""}
                {selectedAsset.change.toFixed(2)}% (24H)
              </span>
            )}
          </div>

          <span className="chart-demo">COINGECKO CHART</span>
        </div>

        <div className="chart-periods">
          {Object.keys(periods).map((item) => (
            <button
              key={item}
              className={
                period === item ? "period-active" : ""
              }
              onClick={() => setPeriod(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="market-chart">
          {loadingChart ? (
            <p>Loading market chart...</p>
          ) : chartError ? (
            <p className="investment-error">{chartError}</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient
                    id="marketGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#08B9F0"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="100%"
                      stopColor="#08B9F0"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#26364c"
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="time"
                  stroke="#8291a7"
                  tick={{ fontSize: 11 }}
                  minTickGap={30}
                />

                <YAxis
                  stroke="#8291a7"
                  tick={{ fontSize: 11 }}
                  domain={["auto", "auto"]}
                  tickFormatter={(value) =>
                    "$" + Number(value).toLocaleString()
                  }
                />

                <Tooltip
                  formatter={(value) => [
                    "$" + Number(value).toLocaleString(
                      "en-US",
                      { maximumFractionDigits: 4 }
                    ),
                    "Price",
                  ]}
                  contentStyle={{
                    background: "#101c2d",
                    border: "1px solid #26364c",
                    borderRadius: "10px",
                    color: "#ffffff",
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="price"
                  stroke="#08B9F0"
                  strokeWidth={2}
                  fill="url(#marketGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <p className="chart-footnote">
          Historical market data from CoinGecko.
          Chart updates when you change the asset or period.
        </p>
      </section>

      <section className="market-assets-section">
        <div className="market-assets-heading">
          <div>
            <h2>Digital assets</h2>
            <p>
              {loadingPrices
                ? "Loading market prices..."
                : "Current available market prices."}
            </p>
          </div>

          <div className="market-search">
            <Search size={18} />

            <input
              placeholder="Search assets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="market-table">
          <div className="market-table-head">
            <span>Asset</span>
            <span>Price</span>
            <span>24H Change</span>
            <span>Chart</span>
          </div>

          {filteredAssets.map((asset) => (
            <button
              className={`market-row ${
                selected === asset.symbol ? "selected" : ""
              }`}
              key={asset.symbol}
              onClick={() => setSelected(asset.symbol)}
            >
              <span className="market-asset-name">
                <span className="market-coin">
                  {asset.symbol.slice(0, 1)}
                </span>

                <span>
                  <strong>{asset.name}</strong>
                  <small>{asset.symbol}</small>
                </span>
              </span>

              <strong>
                {asset.price == null
                  ? "Loading..."
                  : "$" + formatPrice(asset.price)}
              </strong>

              <span
                className={
                  asset.change == null
                    ? ""
                    : asset.change >= 0
                    ? "market-up"
                    : "market-down"
                }
              >
                {asset.change != null &&
                  (asset.change >= 0 ? (
                    <TrendingUp size={15} />
                  ) : (
                    <TrendingDown size={15} />
                  ))}

                {asset.change == null
                  ? "--"
                  : `${asset.change >= 0 ? "+" : ""}${asset.change.toFixed(2)}%`}
              </span>

              <BarChart3 size={19} />
            </button>
          ))}

          {filteredAssets.length === 0 && (
            <p className="market-empty">No assets found.</p>
          )}
        </div>

        {lastUpdated && (
          <p className="chart-footnote">
            Last price update: {lastUpdated.toLocaleTimeString()}
            {" · "}Automatic refresh every 60 seconds.
          </p>
        )}
      </section>
    </main>
  );
}

