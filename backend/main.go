package main

import (
	"database/sql"
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	_ "github.com/lib/pq"
)

var db *sql.DB

func helloHandler(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintln(w, "Hello World - API")
}

func healthHandler(w http.ResponseWriter, r *http.Request) {
	if err := db.Ping(); err != nil {
		http.Error(w, "DB unreachable: "+err.Error(), http.StatusInternalServerError)
		return
	}
}

func initDB() error {
	schema := `
	CREATE TABLE IF NOT EXISTS data (
		id SERIAL PRIMARY KEY,
		title VARCHAR(255) NOT NULL,
		body TEXT NOT NULL,
		tags TEXT[] NOT NULL DEFAULT '{}',
		series VARCHAR(255) NOT NULL DEFAULT '',
		created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	);
	ALTER TABLE data ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT '{}';
	ALTER TABLE data ADD COLUMN IF NOT EXISTS series VARCHAR(255) NOT NULL DEFAULT '';
	`
	_, err := db.Exec(schema)
	return err
}

func waitForDB(maxRetries int, retryDelay time.Duration) error {
	for i := 0; i < maxRetries; i++ {
		err := db.Ping()
		if err == nil {
			log.Println("Database connection successful")
			return nil
		}
		log.Printf("Database not ready, attempt %d/%d: %v\n", i+1, maxRetries, err)
		time.Sleep(retryDelay)
	}
	return fmt.Errorf("failed to connect to database after %d attempts", maxRetries)
}

func main() {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		log.Fatal("DATABASE_URL is not set")
	}
	var err error
	db, err = sql.Open("postgres", dsn)
	if err != nil {
		log.Fatal("failed to open DB: ", err)
	}
	defer db.Close()

	if err := waitForDB(30, 2*time.Second); err != nil {
		log.Fatal(err)
	}

	if err := initDB(); err != nil {
		log.Fatal("failed to initialize schema: ", err)
	}

	// No CORS headers: browsers reach the API through the frontends' same-origin proxies.
	http.HandleFunc("GET /hello", helloHandler)
	http.HandleFunc("GET /health", healthHandler)
	http.HandleFunc("GET /blog", getBlogs)
	http.HandleFunc("POST /blog", createBlog)
	// The admin UI creates with PUT /blog.
	http.HandleFunc("PUT /blog", createBlog)
	http.HandleFunc("PUT /blog/{id}", updateBlog)
	http.HandleFunc("DELETE /blog/{id}", deleteBlog)
	log.Println("Listening on :8000...")
	http.ListenAndServe(":8000", nil)
}
