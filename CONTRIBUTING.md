# Contributing to StockEval

Thank you for considering contributing to StockEval! This document provides guidelines and instructions for contributing.

## Development Setup

### Prerequisites

- Go 1.23+
- Node.js 20+
- Docker & Docker Compose (optional, for database)

### Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/stockeval-web.git
   cd stockeval-web
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys
   ```

3. **Install dependencies**
   ```bash
   # Backend
   go mod download
   
   # Frontend
   cd frontend && npm install
   ```

4. **Run the application**
   ```bash
   make run
   ```

## Code Style

### Go

- Follow the [Effective Go](https://golang.org/doc/effective_go) guidelines
- Use `gofmt` for formatting
- Run `golangci-lint run` before committing
- Write tests for new functionality

### TypeScript/React

- Use TypeScript for all new code
- Follow the existing code style
- Use functional components with hooks
- Run `npm run build` to check for type errors

## Making Changes

1. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**
   - Write clear, concise commit messages
   - Include tests for new functionality
   - Update documentation as needed

3. **Run tests**
   ```bash
   # Backend
   go test ./... -v
   
   # Frontend
   cd frontend && npm run build
   ```

4. **Submit a pull request**
   - Provide a clear description of the changes
   - Reference any related issues
   - Ensure CI passes

## Project Structure

```
stockeval-web/
├── cmd/api/           # Application entrypoint
├── internal/
│   ├── clients/       # External API clients
│   ├── config/        # Configuration management
│   ├── database/      # Database layer
│   ├── logic/         # Business logic
│   └── server/        # HTTP server and routes
├── frontend/
│   ├── src/
│   │   ├── api/       # API client functions
│   │   └── components/ # React components
│   └── ...
└── ...
```

## Reporting Issues

When reporting issues, please include:
- A clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, Go version, etc.)

## Questions?

Feel free to open an issue for any questions or concerns.
