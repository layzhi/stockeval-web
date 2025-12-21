package main

import (
	"stockeval-web/internal/server"
)

func main() {
	server := server.NewServer()

	if err := server.ListenAndServe(); err != nil {
		panic(err)
	}
}