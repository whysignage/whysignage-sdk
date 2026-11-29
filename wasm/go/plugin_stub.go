//go:build !wasm

package sdk

import (
	"errors"
	"sync"
)

var (
	stubMu            sync.Mutex
	stubKV            = map[string]string{}
	stubLogs          []string
	stubEvents        []string
	stubHTTPHandler   func(method, targetURL, body string) (string, error)
	stubHTTPExHandler func(method, targetURL string, headers map[string]string, body string) (string, error)
)

// Log records a log entry in non-wasm host tests.
func Log(_ LogLevel, msg string) {
	stubMu.Lock()
	defer stubMu.Unlock()
	stubLogs = append(stubLogs, msg)
}

// KVSet stores a value in the in-memory test stub KV store.
func KVSet(key, val string) int32 {
	stubMu.Lock()
	defer stubMu.Unlock()
	stubKV[key] = val
	return 0
}

// KVGet reads a value from the in-memory test stub KV store.
func KVGet(key string) (string, bool) {
	stubMu.Lock()
	defer stubMu.Unlock()
	v, ok := stubKV[key]
	return v, ok
}

// KVGetWithCap reads a value from the in-memory test stub KV store, truncating to capacity if exceeded.
func KVGetWithCap(key string, capacity int) (string, bool) {
	if capacity <= 0 {
		return "", false
	}
	v, ok := KVGet(key)
	if !ok || len(v) > capacity {
		return "", false
	}
	return v, true
}

// EmitEvent records an event in non-wasm host tests.
func EmitEvent(name, payloadJSON string) int32 {
	stubMu.Lock()
	defer stubMu.Unlock()
	stubEvents = append(stubEvents, name+":"+payloadJSON)
	return 0
}

// SetStubHTTPHandler configures a mock handler used by HTTPFetch in non-wasm host tests.
func SetStubHTTPHandler(fn func(method, targetURL, body string) (string, error)) {
	stubMu.Lock()
	defer stubMu.Unlock()
	stubHTTPHandler = fn
}

// HTTPFetch delegates to the registered non-wasm test stub handler.
func HTTPFetch(method, targetURL, body string) (string, error) {
	stubMu.Lock()
	fn := stubHTTPHandler
	stubMu.Unlock()
	if fn == nil {
		return "", errors.New("no stub HTTP handler configured")
	}
	if method == "" {
		method = "GET"
	}
	return fn(method, targetURL, body)
}

// SetStubHTTPExHandler configures a mock handler for HTTPFetchWithHeaders in non-wasm host tests.
func SetStubHTTPExHandler(fn func(method, targetURL string, headers map[string]string, body string) (string, error)) {
	stubMu.Lock()
	defer stubMu.Unlock()
	stubHTTPExHandler = fn
}

// HTTPFetchWithHeaders delegates to the extended test stub handler (or stubHTTPHandler fallback).
func HTTPFetchWithHeaders(method, targetURL string, headers map[string]string, body string) (string, error) {
	stubMu.Lock()
	exFn := stubHTTPExHandler
	baseFn := stubHTTPHandler
	stubMu.Unlock()
	if method == "" {
		method = "GET"
	}
	if exFn != nil {
		return exFn(method, targetURL, headers, body)
	}
	if baseFn != nil {
		return baseFn(method, targetURL, body)
	}
	return "", errors.New("no stub HTTP handler configured")
}
