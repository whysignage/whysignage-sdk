//go:build !wasm

package sdk

import "sync"

// LogLevel matches the host ws_log severity codes.
type LogLevel int32

const (
	LogDebug LogLevel = 0
	LogInfo  LogLevel = 1
	LogWarn  LogLevel = 2
	LogError LogLevel = 3
)

var (
	stubMu     sync.Mutex
	stubKV     = map[string]string{}
	stubLogs   []string
	stubEvents []string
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

// EmitEvent records an event in non-wasm host tests.
func EmitEvent(name, payloadJSON string) int32 {
	stubMu.Lock()
	defer stubMu.Unlock()
	stubEvents = append(stubEvents, name+":"+payloadJSON)
	return 0
}
