# StockEval Web

![CI](https://github.com/yourusername/stockeval-web/workflows/CI/badge.svg)

A financial analysis web application providing DCF calculations, real-time stock data, and market indicators powered by Alpha Vantage and FMP APIs.

## Features

- **DCF Calculator**: Discounted Cash Flow analysis with customizable parameters
- **Real-time Stock Quotes**: Current prices, changes, and volume
- **Company Fundamentals**: Overview, income statements, balance sheets
- **Commodities Data**: Oil, natural gas, precious metals, agriculture
- **Economic Indicators**: GDP, CPI, unemployment, treasury yields
- **Technical Analysis**: SMA, EMA, RSI, MACD, Bollinger Bands
- **Cryptocurrency**: Exchange rates and historical data

## Getting Started

### Prerequisites

- Go 1.23+
- Node.js 20+
- Docker & Docker Compose (optional, for database)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/stockeval-web.git
   cd stockeval-web
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

3. **Run the application**
   ```bash
   make run
   ```

4. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8080

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `8080` | Backend server port |
| `ALLOWED_ORIGINS` | No | `http://localhost:5173` | CORS allowed origins (comma-separated) |
| `FMP_API_KEY` | Yes* | - | Financial Modeling Prep API key |
| `ALPHAVANTAGE_API_KEY` | Yes* | - | Alpha Vantage API key |
| `ALPHAVANTAGE_RATE_LIMIT` | No | `5` | Requests per minute (free tier: 5) |
| `BLUEPRINT_DB_HOST` | No | - | MySQL database host |
| `BLUEPRINT_DB_PORT` | No | `3306` | MySQL database port |
| `BLUEPRINT_DB_USERNAME` | No | - | MySQL username |
| `BLUEPRINT_DB_PASSWORD` | No | - | MySQL password |
| `BLUEPRINT_DB_DATABASE` | No | - | MySQL database name |

*Required for respective API endpoints to work.

### Getting API Keys

- **Alpha Vantage**: Free key at https://www.alphavantage.co/support/#api-key
- **FMP**: Free key at https://financialmodelingprep.com/developer/docs/

### Example `.env` file

```dotenv
PORT=8080
ALLOWED_ORIGINS=http://localhost:5173

# API Keys
FMP_API_KEY=your_fmp_key_here
ALPHAVANTAGE_API_KEY=your_alphavantage_key_here
ALPHAVANTAGE_RATE_LIMIT=5

# Database (optional)
BLUEPRINT_DB_HOST=localhost
BLUEPRINT_DB_PORT=3306
BLUEPRINT_DB_USERNAME=myuser
BLUEPRINT_DB_PASSWORD=mypassword
BLUEPRINT_DB_DATABASE=stockeval
```

### Frontend Environment

Create `frontend/.env`:
```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

## Makefile Commands

| Command | Description |
|---------|-------------|
| `make run` | Start backend and frontend development servers |
| `make build` | Build the backend executable |
| `make test` | Run all unit tests |
| `make docker-run` | Start MySQL container |
| `make docker-down` | Stop MySQL container |
| `make watch` | Live reload with `air` |
| `make clean` | Remove build artifacts |

## API Endpoints

### Core Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/api/logic/dcf` | Calculate DCF |
| GET | `/api/logic/stock/:symbol` | Get stock data |

### Alpha Vantage Endpoints

```
/api/alphavantage/stocks/quote/:symbol
/api/alphavantage/stocks/daily/:symbol
/api/alphavantage/stocks/search?keywords=...

/api/alphavantage/fundamentals/overview/:symbol
/api/alphavantage/fundamentals/income/:symbol
/api/alphavantage/fundamentals/balance/:symbol

/api/alphavantage/commodities/:commodity
/api/alphavantage/economic/:indicator
/api/alphavantage/technical/:indicator/:symbol

/api/alphavantage/crypto/rate?from=BTC&to=USD
/api/alphavantage/crypto/daily/:symbol
```

### FMP Endpoints

```
/api/fmp/profile/:symbol
/api/fmp/search?q=...
/api/fmp/13f/:cik
```

## Project Structure

```
stockeval-web/
├── cmd/api/              # Application entrypoint
├── internal/
│   ├── clients/          # External API clients
│   │   ├── alphavantage/ # Alpha Vantage client
│   │   └── fmp/          # FMP client
│   ├── config/           # Configuration management
│   ├── database/         # Database layer
│   ├── logic/            # Business logic (DCF)
│   └── server/           # HTTP server and routes
├── frontend/
│   ├── src/
│   │   ├── api/          # API client functions
│   │   └── components/   # React components
│   └── ...
└── ...
```

## Development

### Running Tests

```bash
# Backend tests
go test ./... -v

# Frontend build (type checking)
cd frontend && npm run build
```

### Linting

```bash
# Install golangci-lint
go install github.com/golangci/golangci-lint/cmd/golangci-lint@latest

# Run linter
golangci-lint run
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

This project is licensed under the MIT License.
