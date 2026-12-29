package main

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/lib/pq"
)

type BlogDTO struct {
	Title  string   `json:"blogTitle"`
	Body   string   `json:"blogBody"`
	Tags   []string `json:"blogTags"`
	Series string   `json:"blogSeries"`
}

// decodeBlog reads the blog from the request body. When it is unusable, it
// replies with 400 and returns false.
func decodeBlog(w http.ResponseWriter, r *http.Request) (BlogDTO, bool) {
	var dto BlogDTO
	if err := json.NewDecoder(r.Body).Decode(&dto); err != nil {
		http.Error(w, "Failed to decode blog data: "+err.Error(), http.StatusBadRequest)
		return dto, false
	}
	if dto.Title == "" || dto.Body == "" {
		http.Error(w, "Title and Body are required", http.StatusBadRequest)
		return dto, false
	}
	dto.Tags = cleanTags(dto.Tags)
	return dto, true
}

// blogID parses the {id} path value. When it is invalid, it replies with 400
// and returns false.
func blogID(w http.ResponseWriter, r *http.Request) (int64, bool) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || id <= 0 {
		http.Error(w, "Invalid blog id", http.StatusBadRequest)
		return 0, false
	}
	return id, true
}

func getBlogs(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	rows, err := db.Query("SELECT id, title, body, created_at, tags, series FROM data ORDER BY id")
	if err != nil {
		http.Error(w, "Failed to query data: "+err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	// Ensure we always return an array, not null
	blogs := []map[string]interface{}{}
	for rows.Next() {
		var id int64
		var title, body, series string
		var createdAt time.Time
		var tags []string
		if err := rows.Scan(&id, &title, &body, &createdAt, pq.Array(&tags), &series); err != nil {
			http.Error(w, "Failed to scan blog: "+err.Error(), http.StatusInternalServerError)
			return
		}
		blogs = append(blogs, map[string]interface{}{
			"id":         id,
			"title":      title,
			"body":       body,
			"created_at": createdAt,
			"tags":       tags,
			"series":     series,
		})
	}
	json.NewEncoder(w).Encode(blogs)
}

// cleanTags trims whitespace around tags, drops empty ones, and dedupes
// (preserving order).
func cleanTags(tags []string) []string {
	cleaned := make([]string, 0, len(tags))
	seen := make(map[string]struct{}, len(tags))
	for _, tag := range tags {
		tag = strings.TrimSpace(tag)
		if tag == "" {
			continue
		}
		if _, dup := seen[tag]; dup {
			continue
		}
		seen[tag] = struct{}{}
		cleaned = append(cleaned, tag)
	}
	return cleaned
}

func createBlog(w http.ResponseWriter, r *http.Request) {
	dto, ok := decodeBlog(w, r)
	if !ok {
		return
	}
	_, err := db.Exec(
		"INSERT INTO data (title, body, tags, series) VALUES ($1, $2, $3, $4)",
		dto.Title, dto.Body, pq.Array(dto.Tags), dto.Series)
	if err != nil {
		http.Error(w, "Failed to save blog: "+err.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusCreated)
}

func updateBlog(w http.ResponseWriter, r *http.Request) {
	id, ok := blogID(w, r)
	if !ok {
		return
	}
	dto, ok := decodeBlog(w, r)
	if !ok {
		return
	}
	execOnBlog(w, "update",
		"UPDATE data SET title = $1, body = $2, tags = $3, series = $4 WHERE id = $5",
		dto.Title, dto.Body, pq.Array(dto.Tags), dto.Series, id)
}

func deleteBlog(w http.ResponseWriter, r *http.Request) {
	if id, ok := blogID(w, r); ok {
		execOnBlog(w, "delete", "DELETE FROM data WHERE id = $1", id)
	}
}

// execOnBlog runs a statement that targets a single blog, replying with 404
// when no row matches.
func execOnBlog(w http.ResponseWriter, action, query string, args ...any) {
	var affected int64
	res, err := db.Exec(query, args...)
	if err == nil {
		affected, err = res.RowsAffected()
	}
	if err != nil {
		http.Error(w, "Failed to "+action+" blog: "+err.Error(), http.StatusInternalServerError)
		return
	}
	if affected == 0 {
		http.Error(w, "Blog not found", http.StatusNotFound)
	}
}
