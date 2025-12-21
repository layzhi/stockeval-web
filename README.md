# Project stockeval-web

This project is a web application that provides Discounted Cash Flow (DCF) calculation capabilities and allows for fetching placeholder stock data. The backend is built with Go using the Gin web framework, and it connects to a MySQL database. The frontend (located in the `./frontend` directory) interacts with these backend services.

## Getting Started

These instructions will get you a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

*   Go (version 1.25.5 or later)
*   Node.js (for frontend)
*   Docker and Docker Compose (for database)

### Environment Variables

The backend uses environment variables for configuration, particularly for database connection. Create a `.env` file in the root directory based on the following example:

```dotenv
BLUEPRINT_DB_DATABASE=mydatabase
BLUEPRINT_DB_PASSWORD=mypassword
BLUEPRINT_DB_USERNAME=myuser
BLUEPRINT_DB_PORT=3306
BLUEPRINT_DB_HOST=localhost
PORT=8080
ALLOWED_ORIGINS=http://localhost:5173,https://myapp.com
```
Note: `godotenv/autoload` is used, so ensure your `.env` file is present at the root.

### Frontend Configuration

The frontend uses `VITE_API_BASE_URL` to connect to the backend. You can create a `.env` file in the `frontend` directory:

```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

## MakeFile Commands

Here are the available `make` commands to manage the project:

*   **`make all`**: Builds the backend application and runs all tests.
    ```bash
    make all
    ```

*   **`make build`**: Builds the backend application executable (`main`).
    ```bash
    make build
    ```

*   **`make run`**: Starts the backend application and the frontend development server. Access the frontend at `http://localhost:5173`. The backend API will be available at `http://localhost:8080` (or your configured PORT).
    ```bash
    make run
    ```
    *Note: This command runs indefinitely. Use `Ctrl+C` to stop both backend and frontend.*

*   **`make docker-run`**: Starts the MySQL database container using Docker Compose.
    ```bash
    make docker-run
    ```

*   **`make docker-down`**: Shuts down and removes the MySQL database container.
    ```bash
    make docker-down
    ```

*   **`make test`**: Runs all unit tests for the Go backend.
    ```bash
    make test
    ```

*   **`make itest`**: Runs integration tests specifically for the database layer.
    ```bash
    make itest
    ```

*   **`make watch`**: Uses `air` for live reloading of the backend application during development. It will prompt for installation if `air` is not found.
    ```bash
    make watch
    ```

*   **`make clean`**: Removes the compiled backend executable (`main`).
    ```bash
    make clean
    ```

## API Endpoints

The backend provides the following API endpoints:

### Health Check

*   **`GET /health`**
    *   Checks the health of the database connection.
    *   **Response:** `200 OK` with database status information.

### Hello World

*   **`GET /`**
    *   Returns a simple "Hello World" message.
    *   **Response:** `200 OK` with `{"message": "Hello World"}`.

### Discounted Cash Flow (DCF) Calculation

*   **`POST /api/logic/dcf`**
    *   Calculates the Discounted Cash Flow based on provided financial inputs.
    *   **Request Body (JSON):**
        ```json
        {
            "initialInvestment": 100000,
            "cashFlows": [20000, 25000, 30000, 35000, 40000],
            "discountRate": 0.10,
            "growthRate": 0.03,
            "terminalGrowthRate": 0.02,
            "years": 5
        }
        ```
    *   **Response (JSON):** `200 OK` with the DCF calculation results.
        ```json
        {
            "npv": -12345.67,
            "discountedCashFlows": [18181.81, ...],
            "terminalValue": 50000.00,
            "totalValue": 87654.32
        }
        ```
    *   **Error Responses:** `400 Bad Request` for invalid input, `500 Internal Server Error` for calculation errors.

### Stock Data Fetching

*   **`GET /api/logic/stock/:symbol`**
    *   Fetches placeholder stock data for a given stock symbol.
    *   **Path Parameter:** `:symbol` (e.g., `AAPL`, `GOOG`)
    *   **Response (JSON):** `200 OK` with placeholder stock data.
        ```json
        {
            "symbol": "AAPL",
            "price": 123.45,
            "company": "Placeholder Company",
            "currency": "USD"
        }
        ```
    *   **Error Responses:** `400 Bad Request` if the symbol is missing, `500 Internal Server Error` for data fetching errors (currently a placeholder).
