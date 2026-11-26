//go:build wasm

package sdk

import "unsafe"

// LogLevel matches the host ws_log severity codes.
type LogLevel int32

const (
	LogDebug LogLevel = 0
	LogInfo  LogLevel = 1
	LogWarn  LogLevel = 2
	LogError LogLevel = 3
)

//go:wasmimport whysignage ws_log
func hostLog(level int32, ptr uint32, length uint32)

//go:wasmimport whysignage ws_kv_get
func hostKVGet(keyPtr, keyLen, outPtr, outCap uint32) int32

//go:wasmimport whysignage ws_kv_set
func hostKVSet(keyPtr, keyLen, valPtr, valLen uint32) int32

//go:wasmimport whysignage ws_emit_event
func hostEmitEvent(namePtr, nameLen, payloadPtr, payloadLen uint32) int32

// Log sends a log message to the WhySignage WASM host.
func Log(level LogLevel, msg string) {
	if len(msg) == 0 {
		return
	}
	b := []byte(msg)
	hostLog(int32(level), uint32(uintptr(unsafe.Pointer(&b[0]))), uint32(len(b)))
}

// KVSet stores a value in the plugin's isolated key-value namespace.
func KVSet(key, val string) int32 {
	kb := []byte(key)
	vb := []byte(val)
	var kPtr, vPtr uint32
	if len(kb) > 0 {
		kPtr = uint32(uintptr(unsafe.Pointer(&kb[0])))
	}
	if len(vb) > 0 {
		vPtr = uint32(uintptr(unsafe.Pointer(&vb[0])))
	}
	return hostKVSet(kPtr, uint32(len(kb)), vPtr, uint32(len(vb)))
}

// KVGet retrieves a value from the plugin's isolated key-value namespace.
func KVGet(key string) (string, bool) {
	kb := []byte(key)
	if len(kb) == 0 {
		return "", false
	}
	buf := make([]byte, 4096)
	n := hostKVGet(
		uint32(uintptr(unsafe.Pointer(&kb[0]))),
		uint32(len(kb)),
		uint32(uintptr(unsafe.Pointer(&buf[0]))),
		uint32(len(buf)),
	)
	if n < 0 {
		return "", false
	}
	return string(buf[:n]), true
}

// EmitEvent dispatches a named event payload to the WhySignage host.
func EmitEvent(name, payloadJSON string) int32 {
	nb := []byte(name)
	pb := []byte(payloadJSON)
	var nPtr, pPtr uint32
	if len(nb) > 0 {
		nPtr = uint32(uintptr(unsafe.Pointer(&nb[0])))
	}
	if len(pb) > 0 {
		pPtr = uint32(uintptr(unsafe.Pointer(&pb[0])))
	}
	return hostEmitEvent(nPtr, uint32(len(nb)), pPtr, uint32(len(pb)))
}
