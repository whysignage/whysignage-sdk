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

// KVBufferSizes defines progressive buffer capacities tried by KVGet on truncated reads (-2).
var KVBufferSizes = []int{4096, 16384, 65536, 262144}

// EventHandler processes incoming host events dispatched to the WASM guest.
type EventHandler func(payload string) int32

var (
	eventMu       sync.RWMutex
	eventHandlers = make(map[string]EventHandler)
)

// RegisterEventHandler registers a named callback (or "*" wildcard) for plugin_on_event.
func RegisterEventHandler(eventName string, fn EventHandler) {
	eventMu.Lock()
	defer eventMu.Unlock()
	if fn == nil {
		delete(eventHandlers, eventName)
		return
	}
	eventHandlers[eventName] = fn
}

// DispatchEvent invokes an exact event handler or falls back to "*" wildcard if registered.
func DispatchEvent(name, payload string) int32 {
	eventMu.RLock()
	fn, ok := eventHandlers[name]
	if !ok {
		fn, ok = eventHandlers["*"]
	}
	eventMu.RUnlock()
	if !ok || fn == nil {
		return -1
	}
	return fn(payload)
}

// ResetEventHandlers clears all registered event handlers.
func ResetEventHandlers() {
	eventMu.Lock()
	defer eventMu.Unlock()
	eventHandlers = make(map[string]EventHandler)
}
